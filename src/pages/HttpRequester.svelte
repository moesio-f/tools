<script lang="ts">
  import { onDestroy } from 'svelte';
  import { Switch } from '@skeletonlabs/skeleton-svelte';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Eraser from '@lucide/svelte/icons/eraser';
  import X from '@lucide/svelte/icons/x';
  import { copy } from '../lib/clipboard';
  import { formatBytes } from '../lib/format';
  import {
    DEFAULT_PROXY_TEMPLATE,
    applyProxyTemplate,
    headerRowsToPairs,
    normalizeUrl,
    type HeaderRow,
  } from '../lib/http-requester/request';
  import {
    classifyResponse,
    decodeText,
    prettyJson,
    withBaseHref,
    type ResponseKind,
  } from '../lib/http-requester/response';
  import Segmented from '../lib/ui/Segmented.svelte';
  import { toastSuccess } from '../lib/state/toast.svelte';

  const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;
  type Method = (typeof METHODS)[number];

  interface ResponseView {
    status: number;
    statusText: string;
    finalUrl: string;
    elapsedMs: number;
    size: number;
    contentType: string;
    kind: ResponseKind;
    text: string | null;
    pretty: string;
    blobUrl: string | null;
    headers: [string, string][];
  }

  let method = $state<Method>('GET');
  let url = $state('');
  let proxyOn = $state(false);
  let proxyTemplate = $state(DEFAULT_PROXY_TEMPLATE);
  let proxyError = $state('');
  let headers = $state<HeaderRow[]>([{ key: '', value: '' }]);
  let body = $state('');
  let sending = $state(false);
  let urlError = $state('');
  let failure = $state(false);
  let failureDetail = $state('');
  let companionPermission = $state('');
  let companionCheck = $state<'' | 'ok' | 'fail'>('');
  let checkingCompanion = $state(false);
  let cancelled = $state(false);
  let result = $state<ResponseView | null>(null);
  let responseTab = $state<'body' | 'headers'>('body');
  let jsonMode = $state<'pretty' | 'raw'>('pretty');
  let htmlMode = $state<'preview' | 'source'>('preview');
  let previewFrame = $state<HTMLIFrameElement | null>(null);
  let copyError = $state('');
  let controller: AbortController | null = null;

  const outputClass =
    'm-0 max-h-[480px] overflow-auto whitespace-pre-wrap break-anywhere rounded-[10px] border border-surface-300-700 bg-surface-100-900 p-4 font-mono text-[13px] leading-relaxed';
  const hasBody = $derived(method === 'POST' || method === 'PUT' || method === 'PATCH');
  const dirty = $derived(
    method !== 'GET' ||
      url !== '' ||
      headers.length > 1 ||
      headers.some((row) => row.key !== '' || row.value !== '') ||
      body !== '' ||
      proxyOn ||
      proxyTemplate !== DEFAULT_PROXY_TEMPLATE ||
      Boolean(result) ||
      Boolean(urlError) ||
      Boolean(proxyError) ||
      failure ||
      cancelled ||
      Boolean(copyError),
  );
  const mixedContentWarning = $derived.by(() => {
    if (proxyOn) return false;
    if (typeof window === 'undefined' || window.location.protocol !== 'https:') return false;
    const normalized = normalizeUrl(url);
    return normalized.ok && normalized.value.startsWith('http://');
  });
  const htmlSrcdoc = $derived(
    result?.kind === 'html' && result.text !== null ? withBaseHref(result.text, result.finalUrl) : '',
  );
  const downloadName = $derived.by(() => {
    if (!result) return 'download';
    try {
      const name = new URL(result.finalUrl).pathname.split('/').filter(Boolean).pop();
      return name ?? 'download';
    } catch {
      return 'download';
    }
  });
  const statusClass = $derived.by(() => {
    if (!result) return 'bg-surface-200-800 text-surface-600-400';
    const hundred = Math.floor(result.status / 100);
    if (hundred === 2) return 'bg-success-500/15 text-success-700-300';
    if (hundred === 3) return 'bg-primary-500/10 text-primary-700-300';
    if (hundred === 4) return 'bg-warning-500/15 text-warning-700-300';
    if (hundred === 5) return 'bg-error-500/15 text-error-700-300';
    return 'bg-surface-200-800 text-surface-600-400';
  });

  function formatElapsed(ms: number): string {
    if (ms < 1000) return `${Math.round(ms)} ms`;
    return `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
  }

  function revokeBlob() {
    if (result?.blobUrl) URL.revokeObjectURL(result.blobUrl);
  }

  function addHeader() {
    headers = [...headers, { key: '', value: '' }];
  }

  function removeHeader(index: number) {
    headers = headers.filter((_, i) => i !== index);
  }

  function cancel() {
    controller?.abort();
  }

  function clearAll() {
    if (sending) return;
    revokeBlob();
    result = null;
    method = 'GET';
    url = '';
    headers = [{ key: '', value: '' }];
    body = '';
    proxyOn = false;
    proxyTemplate = DEFAULT_PROXY_TEMPLATE;
    proxyError = '';
    urlError = '';
    failure = false;
    failureDetail = '';
    companionPermission = '';
    companionCheck = '';
    cancelled = false;
    responseTab = 'body';
    jsonMode = 'pretty';
    htmlMode = 'preview';
    copyError = '';
  }

  async function checkCompanion() {
    checkingCompanion = true;
    companionCheck = '';
    try {
      const origin = new URL(proxyTemplate.replaceAll('{url}', '')).origin;
      const response = await fetch(`${origin}/health`, { credentials: 'omit' });
      companionCheck = response.ok ? 'ok' : 'fail';
    } catch {
      companionCheck = 'fail';
    } finally {
      checkingCompanion = false;
    }
  }

  async function checkCompanionPermission() {
    try {
      const status = await navigator.permissions.query({ name: 'loopback-network' as PermissionName });
      companionPermission = status.state;
    } catch {
      companionPermission = '';
    }
  }

  async function send() {
    if (sending) return;
    urlError = '';
    proxyError = '';
    failure = false;
    failureDetail = '';
    companionPermission = '';
    companionCheck = '';
    cancelled = false;
    const normalized = normalizeUrl(url);
    if (!normalized.ok) {
      urlError = normalized.error;
      return;
    }
    const viaProxy = proxyOn;
    let requestUrl = normalized.value;
    if (viaProxy) {
      const proxied = applyProxyTemplate(proxyTemplate, normalized.value);
      if (!proxied.ok) {
        proxyError = proxied.error;
        return;
      }
      requestUrl = proxied.value;
    }
    revokeBlob();
    result = null;
    responseTab = 'body';
    jsonMode = 'pretty';
    htmlMode = 'preview';
    controller = new AbortController();
    sending = true;
    const started = performance.now();
    try {
      const pairs = headerRowsToPairs(headers);
      const init: RequestInit = {
        method,
        headers: pairs,
        credentials: 'omit',
        signal: controller.signal,
      };
      if (hasBody && body !== '') init.body = body;
      const response = await fetch(requestUrl, init);
      const buffer = await response.arrayBuffer();
      const elapsedMs = performance.now() - started;
      const contentType = response.headers.get('content-type') ?? '';
      const decoded = decodeText(buffer);
      const kind = classifyResponse(contentType, decoded);
      const isTextKind = kind === 'json' || kind === 'html' || kind === 'text';
      const text = isTextKind ? (decoded ?? '') : null;
      let blobUrl: string | null = null;
      if (kind === 'image' || kind === 'binary') {
        const base = contentType.split(';')[0]?.trim() ?? '';
        blobUrl = URL.createObjectURL(new Blob([buffer], { type: base }));
      }
      result = {
        status: response.status,
        statusText: response.statusText,
        finalUrl: viaProxy ? normalized.value : response.url || normalized.value,
        elapsedMs,
        size: buffer.byteLength,
        contentType,
        kind,
        text,
        pretty: kind === 'json' ? prettyJson(text ?? '') : '',
        blobUrl,
        headers: [...response.headers.entries()],
      };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        cancelled = true;
      } else {
        failure = true;
        failureDetail = error instanceof Error ? error.message : String(error);
        if (viaProxy) void checkCompanionPermission();
      }
    } finally {
      sending = false;
      controller = null;
    }
  }

  function goFullscreen() {
    void previewFrame?.requestFullscreen?.().catch(() => {});
  }

  async function copyBodyText() {
    if (!result?.text) return;
    const ok = await copy(result.text);
    if (ok) {
      copyError = '';
      toastSuccess('Copiado!');
    } else {
      copyError = 'Não foi possível copiar';
    }
  }

  onDestroy(() => {
    controller?.abort();
    revokeBlob();
  });
</script>

<section class="mx-auto flex w-full max-w-[1180px] flex-col gap-5">
  <header class="flex flex-wrap items-start justify-between gap-3">
    <div class="flex flex-col gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">Requisição HTTP</h1>
      <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
        Envie um pedido HTTP direto do navegador e leia a resposta.
      </p>
    </div>
    {#if dirty}
      <button
        class="btn btn-sm preset-tonal border border-surface-300-700 disabled:opacity-45"
        type="button"
        onclick={clearAll}
        disabled={sending}
        title="Limpar pedido e resposta"
      >
        <Eraser size={14} aria-hidden="true" />
        Limpar
      </button>
    {/if}
  </header>

  <div
    class="rounded-[10px] border border-warning-500/45 border-l-[3px] border-l-warning-500 bg-warning-500/10 px-3.5 py-2.5 text-sm leading-relaxed text-surface-700-300"
    role="note"
  >
    <p class="m-0">
      Por padrão, a requisição vai direto do seu navegador para a URL digitada, sem armazenamento.
      Alguns sites e APIs não permitem que o navegador leia a resposta (CORS); nesses casos esta
      página mostra um aviso em vez da resposta. O programa local opcional abaixo (companion)
      roda no seu computador e encaminha o pedido ao site digitado: ative apenas depois de ler o
      aviso dele.
    </p>
  </div>

  <form
    class="card preset-filled-surface-50-950 flex flex-col gap-4 rounded-xl border border-surface-300-700 p-5 shadow-sm"
    onsubmit={(event) => {
      event.preventDefault();
      void send();
    }}
  >
    <div class="flex items-end gap-3 max-sm:flex-col max-sm:items-stretch">
      <label class="flex w-[150px] flex-none flex-col gap-1 max-sm:w-full">
        <span class="text-sm font-medium text-surface-950-50">
          Método
        </span>
        <div class="relative">
          <select
            class="input h-10 w-full appearance-none pr-9"
            bind:value={method}
            disabled={sending}
            aria-label="Método HTTP"
          >
            {#each METHODS as option (option)}
              <option value={option}>{option}</option>
            {/each}
          </select>
          <span
            class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-surface-600-400"
            aria-hidden="true"
          >
            <ChevronDown size={16} />
          </span>
        </div>
      </label>
      <label class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="text-sm font-medium text-surface-950-50">
          URL
        </span>
        <input
          class="input w-full {!urlError ? '' : 'border-error-500'}"
          type="url"
          placeholder="https://exemplo.com/caminho"
          bind:value={url}
          disabled={sending}
          spellcheck="false"
          inputmode="url"
          autocomplete="off"
          aria-invalid={urlError ? 'true' : undefined}
        />
      </label>
    </div>

    {#if mixedContentWarning}
      <p
        class="m-0 rounded-[10px] border border-warning-500/45 border-l-[3px] border-l-warning-500 bg-warning-500/10 px-3.5 py-2.5 text-[13px] leading-snug text-surface-700-300"
        role="note"
      >
        Atenção: este endereço usa http:// em uma página https://. O navegador tende a bloquear
        esse pedido (conteúdo misto).
      </p>
    {/if}
    {#if urlError}
      <p class="m-0 text-[13px] text-error-600-400" role="alert">{urlError}</p>
    {/if}

    <div class="flex flex-col gap-1">
      <span class="text-sm font-medium text-surface-950-50" id="headers-label">
        Cabeçalhos
      </span>
      <div class="flex flex-col gap-2" role="group" aria-labelledby="headers-label">
        {#each headers as row, i (i)}
          <div class="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <input
              class="input min-w-0 flex-1"
              type="text"
              placeholder="Chave"
              bind:value={row.key}
              disabled={sending}
              spellcheck="false"
              autocomplete="off"
              aria-label={`Chave do cabeçalho ${i + 1}`}
            />
            <input
              class="input min-w-0 flex-1"
              type="text"
              placeholder="Valor"
              bind:value={row.value}
              disabled={sending}
              spellcheck="false"
              autocomplete="off"
              aria-label={`Valor do cabeçalho ${i + 1}`}
            />
            <button
              class="btn btn-icon btn-sm preset-tonal border border-surface-300-700 flex-none self-end sm:self-auto"
              type="button"
              onclick={() => removeHeader(i)}
              disabled={sending}
              aria-label={`Remover cabeçalho ${i + 1}`}
              title="Remover cabeçalho"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        {/each}
        <button class="btn btn-sm preset-tonal border border-surface-300-700 self-start" type="button" onclick={addHeader} disabled={sending}>
          + Adicionar cabeçalho
        </button>
      </div>
    </div>

    {#if hasBody}
      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-surface-950-50">
          Corpo
        </span>
        <textarea
          class="textarea w-full font-mono leading-relaxed"
          rows="7"
          bind:value={body}
          disabled={sending}
          spellcheck="false"
          placeholder="Texto enviado como corpo da requisição"
        ></textarea>
      </label>
    {/if}

    <div class="flex flex-col items-start gap-3">
      <Switch
        checked={proxyOn}
        onCheckedChange={(details) => (proxyOn = details.checked)}
        disabled={sending}
        class="inline-flex min-h-11 cursor-pointer items-center gap-2.5"
      >
        <Switch.Control
          class="inline-flex h-6 w-10 flex-none items-center rounded-full bg-surface-300-700 px-0.5 transition-colors data-[state=checked]:bg-warning-500"
        >
          <Switch.Thumb class="rounded-full bg-white shadow" />
        </Switch.Control>
        <Switch.Label class="text-sm font-medium">Usar programa local (companion)</Switch.Label>
        <Switch.HiddenInput />
      </Switch>
      {#if proxyOn}
        <div
          class="w-full rounded-[10px] border border-warning-500/45 border-l-[3px] border-l-warning-500 bg-warning-500/10 px-3.5 py-2.5 text-sm leading-relaxed text-surface-700-300"
          role="note"
        >
          <p class="m-0">
            <strong>Programa local ativado.</strong> Seu pedido passa por um programa rodando
            neste computador, que vê o pedido completo (método, cabeçalhos e corpo) e a resposta
            inteira antes desta página. Execute somente o companion obtido do código-fonte
            deste projeto, mantendo o terminal dele aberto enquanto usa a ferramenta.
          </p>
        </div>
        <label class="flex w-full flex-col gap-1">
          <span class="text-sm font-medium text-surface-950-50">
            Endpoint do companion
          </span>
          <input
            class="input w-full {!proxyError ? '' : 'border-error-500'}"
            type="text"
            bind:value={proxyTemplate}
            disabled={sending}
            spellcheck="false"
            autocomplete="off"
            placeholder="https://proxy.exemplo/?url={url}"
            aria-invalid={proxyError ? 'true' : undefined}
          />
          {#if proxyError}
            <span class="text-xs text-error-600-400" role="alert">{proxyError}</span>
          {/if}
        </label>
        <p class="m-0 text-xs text-surface-600-400">
          O marcador {'{url}'} é substituído pelo endereço digitado, codificado. Rode o
          companion com npx -y --allow-git=all github:moesio-f/tools (sem clonar o
          repositório) ou, a partir de uma cópia dele, com npm run companion. Nada disto é
          salvo: recarregar a página apaga o endpoint.
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <button
            class="btn preset-tonal-surface text-xs"
            type="button"
            onclick={() => void checkCompanion()}
            disabled={checkingCompanion || sending}
          >
            Testar companion
          </button>
          {#if checkingCompanion}
            <span class="text-xs text-surface-600-400" role="status">Testando…</span>
          {:else if companionCheck === 'ok'}
            <span class="text-xs text-success-700-300" role="status">Companion alcançável.</span>
          {:else if companionCheck === 'fail'}
            <span class="text-xs text-error-600-400" role="status">
              Companion não alcançado: pode estar parado ou o navegador pode ter bloqueado o
              acesso à rede local.
            </span>
          {/if}
        </div>
      {/if}
    </div>

    <div class="flex items-center gap-3">
      {#if sending}
        <button class="btn preset-tonal-error" type="button" onclick={cancel}>Cancelar</button>
        <span class="text-xs text-surface-600-400" aria-live="polite">Enviando requisição…</span>
      {:else}
        <button class="btn preset-filled-surface-950-50" type="submit" disabled={!url.trim()}>Enviar</button>
      {/if}
    </div>
  </form>

  {#if failure}
    <div
      class="flex flex-col gap-2 rounded-[10px] border border-error-500/40 border-l-[3px] border-l-error-500 bg-error-500/10 px-3.5 py-2.5 text-[13px] leading-snug text-error-700-300"
      role="alert"
    >
      <p class="m-0"><strong>Não foi possível ler a resposta.</strong></p>
      {#if failureDetail}
        <p class="m-0"><strong>Erro:</strong> {failureDetail}</p>
      {/if}
      {#if companionPermission === 'denied'}
        <p class="m-0">
          A permissão de rede local/loopback para este site está negada no navegador. Reative-a
          nas configurações do site (Rede local / Local network) e tente novamente.
        </p>
      {:else if companionPermission === 'prompt'}
        <p class="m-0">
          O navegador ainda pede permissão para acessar a rede local; permita quando solicitado.
        </p>
      {/if}
      <p class="m-0">
        O navegador não entregou a resposta. Motivos possíveis: o servidor não permite leitura
        cross-origin (CORS), o endereço http:// foi bloqueado em página https:// (conteúdo misto)
        ou a conexão caiu.
      </p>
      <p class="m-0">
        Atenção: a requisição pode ter chegado ao servidor mesmo sem resposta legível. Confira o
        endereço e tente um serviço que libere CORS, como uma API pública de testes.
      </p>
      {#if proxyOn}
        <p class="m-0">
          Se o companion estiver ativo, use "Testar companion" acima: se ele não for alcançado, o
          navegador bloqueou o acesso antes de chegar ao companion (permissão de rede local ou
          Origin).
        </p>
      {/if}
    </div>
  {:else if cancelled && !result}
    <p class="m-0 text-xs text-surface-600-400" role="status">Requisição cancelada.</p>
  {/if}

  {#if result}
    <section class="card preset-filled-surface-50-950 flex flex-col gap-4 rounded-xl border border-surface-300-700 p-5 shadow-sm" aria-label="Resposta">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-surface-600-400">
        <span class="rounded-full px-3 py-0.5 text-[13px] font-semibold {statusClass}">
          {result.status}{result.statusText ? ` ${result.statusText}` : ''}
        </span>
        <span class="tabular-nums">{formatElapsed(result.elapsedMs)}</span>
        <span class="tabular-nums">{formatBytes(result.size)}</span>
      </div>
      <p class="m-0 font-mono text-xs break-anywhere text-surface-600-400">{result.finalUrl}</p>

      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Segmented
          options={[
            { value: 'body', label: 'Corpo' },
            { value: 'headers', label: 'Cabeçalhos' },
          ]}
          value={responseTab}
          ariaLabel="Visão da resposta"
          onchange={(next) => (responseTab = next as 'body' | 'headers')}
        />

        {#if responseTab === 'body' && result.kind === 'json'}
          <Segmented
            options={[
              { value: 'pretty', label: 'Formatado' },
              { value: 'raw', label: 'Original' },
            ]}
            value={jsonMode}
            ariaLabel="Formato do JSON"
            onchange={(next) => (jsonMode = next as 'pretty' | 'raw')}
          />
        {:else if responseTab === 'body' && result.kind === 'html'}
          <Segmented
            options={[
              { value: 'preview', label: 'Pré-visualização' },
              { value: 'source', label: 'Código-fonte' },
            ]}
            value={htmlMode}
            ariaLabel="Modo do HTML"
            onchange={(next) => (htmlMode = next as 'preview' | 'source')}
          />
        {/if}

        <span class="flex-1"></span>

        {#if responseTab === 'body' && result.kind === 'html' && htmlMode === 'preview'}
          <button class="btn btn-sm preset-tonal border border-surface-300-700" type="button" onclick={goFullscreen}>Tela cheia</button>
        {/if}

        {#if responseTab === 'body' && result.text !== null}
          <button class="btn btn-sm preset-tonal border border-surface-300-700" type="button" onclick={copyBodyText} disabled={!result.text}>
            Copiar
          </button>
        {/if}
      </div>
      {#if copyError}
        <p class="m-0 text-xs text-error-600-400" role="alert">{copyError}</p>
      {/if}

      {#if responseTab === 'headers'}
        {#if result.headers.length > 0}
          <dl class="m-0 flex flex-col gap-1.5">
            {#each result.headers as [name, value] (name)}
              <div class="grid grid-cols-[minmax(140px,1fr)_2fr] gap-3 font-mono text-[13px] max-sm:grid-cols-1 max-sm:gap-0.5">
                <dt class="break-anywhere text-primary-600-400">{name}</dt>
                <dd class="m-0 break-anywhere">{value}</dd>
              </div>
            {/each}
          </dl>
        {:else}
          <p class="m-0 text-xs text-surface-600-400">Nenhum cabeçalho exposto pelo navegador.</p>
        {/if}
        <p class="m-0 text-xs text-surface-600-400">
          O navegador expõe apenas alguns cabeçalhos da resposta; os demais não são visíveis para
          esta página.
        </p>
      {:else if result.kind === 'json'}
        <pre class={outputClass}>{jsonMode === 'pretty' ? result.pretty : result.text}</pre>
      {:else if result.kind === 'html'}
        {#if htmlMode === 'preview'}
          <iframe
            class="h-[480px] w-full rounded-[10px] border border-surface-300-700 bg-white [:fullscreen]:h-full [:fullscreen]:rounded-none [:fullscreen]:border-0"
            bind:this={previewFrame}
            title="Pré-visualização da resposta HTML"
            sandbox=""
            allowfullscreen
            srcdoc={htmlSrcdoc}
          ></iframe>
          <p class="m-0 text-xs text-surface-600-400">
            Pré-visualização isolada: scripts da página remota não são executados.
          </p>
        {:else}
          <pre class={outputClass}>{result.text}</pre>
        {/if}
      {:else if result.kind === 'image' && result.blobUrl}
        <img class="h-auto max-w-full rounded-[10px]" src={result.blobUrl} alt="Imagem da resposta" />
      {:else if result.kind === 'text'}
        {#if result.text}
          <pre class={outputClass}>{result.text}</pre>
        {:else}
          <p class="m-0 text-xs text-surface-600-400">(resposta vazia)</p>
        {/if}
      {:else}
        <p class="m-0 text-xs text-surface-600-400">
          Conteúdo {result.contentType ? `${result.contentType} · ` : ''}{formatBytes(result.size)}.
          Este conteúdo não é texto.
        </p>
        {#if result.blobUrl}
          <a class="btn preset-tonal border border-surface-300-700 self-start" href={result.blobUrl} download={downloadName} onclick={() => toastSuccess('Download iniciado!')}>Baixar arquivo</a>
        {/if}
      {/if}
    </section>
  {/if}
</section>

