<script lang="ts">
  import { onDestroy } from 'svelte';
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
  let cancelled = $state(false);
  let result = $state<ResponseView | null>(null);
  let responseTab = $state<'body' | 'headers'>('body');
  let jsonMode = $state<'pretty' | 'raw'>('pretty');
  let htmlMode = $state<'preview' | 'source'>('preview');
  let previewFrame = $state<HTMLIFrameElement | null>(null);
  let copyStatus = $state('');
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | null = null;

  const hasBody = $derived(method === 'POST' || method === 'PUT' || method === 'PATCH');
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
    if (!result) return '';
    const hundred = Math.floor(result.status / 100);
    if (hundred === 2) return 'ok';
    if (hundred === 3) return 'info';
    if (hundred === 4) return 'warn';
    if (hundred === 5) return 'err';
    return '';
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

  async function send() {
    if (sending) return;
    urlError = '';
    proxyError = '';
    failure = false;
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
    copyStatus = ok ? 'Copiado!' : 'Não foi possível copiar';
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copyStatus = ''), 2000);
  }

  onDestroy(() => {
    controller?.abort();
    revokeBlob();
  });
</script>

<section class="tool">
  <header class="page-intro">
    <h1>Requisição HTTP</h1>
    <p>Envie um pedido HTTP direto do navegador e leia a resposta.</p>
  </header>

  <div class="notice result-panel warn">
    <p>
      Por padrão, a requisição vai direto do seu navegador para a URL digitada, sem armazenamento.
      Alguns sites e APIs não permitem que o navegador leia a resposta (CORS); nesses casos esta
      página mostra um aviso em vez da resposta. O programa local opcional abaixo (companion)
      roda no seu computador e encaminha o pedido ao site digitado: ative apenas depois de ler o
      aviso dele.
    </p>
  </div>

  <form
    class="card form-card"
    onsubmit={(event) => {
      event.preventDefault();
      void send();
    }}
  >
    <div class="request-line">
      <label class="field method-field">
        <span>Método</span>
        <select bind:value={method} disabled={sending} aria-label="Método HTTP">
          {#each METHODS as option (option)}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>
      <label class="field grow">
        <span>URL</span>
        <input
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
      <p class="warning-text" role="note">
        Atenção: este endereço usa http:// em uma página https://. O navegador tende a bloquear
        esse pedido (conteúdo misto).
      </p>
    {/if}
    {#if urlError}
      <p class="error" role="alert">{urlError}</p>
    {/if}

    <div class="field">
      <span id="headers-label">Cabeçalhos</span>
      <div class="header-rows" role="group" aria-labelledby="headers-label">
        {#each headers as row, i (i)}
          <div class="header-row">
            <input
              type="text"
              placeholder="Chave"
              bind:value={row.key}
              disabled={sending}
              spellcheck="false"
              autocomplete="off"
              aria-label={`Chave do cabeçalho ${i + 1}`}
            />
            <input
              type="text"
              placeholder="Valor"
              bind:value={row.value}
              disabled={sending}
              spellcheck="false"
              autocomplete="off"
              aria-label={`Valor do cabeçalho ${i + 1}`}
            />
            <button
              class="btn ghost sm remove-btn"
              type="button"
              onclick={() => removeHeader(i)}
              disabled={sending}
              aria-label={`Remover cabeçalho ${i + 1}`}
              title="Remover cabeçalho"
            >
              ×
            </button>
          </div>
        {/each}
        <button class="btn sm add-btn" type="button" onclick={addHeader} disabled={sending}>
          + Adicionar cabeçalho
        </button>
      </div>
    </div>

    {#if hasBody}
      <label class="field">
        <span>Corpo</span>
        <textarea
          rows="7"
          bind:value={body}
          disabled={sending}
          spellcheck="false"
          placeholder="Texto enviado como corpo da requisição"
        ></textarea>
      </label>
    {/if}

    <div class="proxy-area">
      <label class="check">
        <input type="checkbox" bind:checked={proxyOn} disabled={sending} />
        Usar programa local (companion)
      </label>
      {#if proxyOn}
        <div class="result-panel warn proxy-warning" role="note">
          <p>
            <strong>Programa local ativado.</strong> Seu pedido passa por um programa rodando
            neste computador, que vê o pedido completo (método, cabeçalhos e corpo) e a resposta
            inteira antes desta página. Execute somente o companion obtido do código-fonte
            deste projeto, mantendo o terminal dele aberto enquanto usa a ferramenta.
          </p>
        </div>
        <label class="field">
          <span>Endpoint do companion</span>
          <input
            type="text"
            bind:value={proxyTemplate}
            disabled={sending}
            spellcheck="false"
            autocomplete="off"
            placeholder="https://proxy.exemplo/?url={url}"
            aria-invalid={proxyError ? 'true' : undefined}
          />
          {#if proxyError}
            <span class="error" role="alert">{proxyError}</span>
          {/if}
        </label>
        <p class="hint">
          O marcador {'{url}'} é substituído pelo endereço digitado, codificado. Rode o
          companion com npx -y --allow-git=all github:moesio-f/tools (sem clonar o
          repositório) ou, a
          partir de uma cópia dele, com npm run companion. Nada disto é
          salvo: recarregar a página apaga o endpoint.
        </p>
      {/if}
    </div>

    <div class="actions">
      {#if sending}
        <button class="btn danger" type="button" onclick={cancel}>Cancelar</button>
        <span class="hint" aria-live="polite">Enviando requisição…</span>
      {:else}
        <button class="btn primary" type="submit" disabled={!url.trim()}>Enviar</button>
      {/if}
    </div>
  </form>

  {#if failure}
    <div class="error-box panel" role="alert">
      <p><strong>Não foi possível ler a resposta.</strong></p>
      <p>
        O navegador não entregou a resposta. Motivos possíveis: o servidor não permite leitura
        cross-origin (CORS), o endereço http:// foi bloqueado em página https:// (conteúdo misto)
        ou a conexão caiu.
      </p>
      <p>
        Atenção: a requisição pode ter chegado ao servidor mesmo sem resposta legível. Confira o
        endereço e tente um serviço que libere CORS, como uma API pública de testes.
      </p>
    </div>
  {:else if cancelled && !result}
    <p class="hint" role="status">Requisição cancelada.</p>
  {/if}

  {#if result}
    <section class="card response-card" aria-label="Resposta">
      <div class="meta-row">
        <span class="status-pill {statusClass}">
          {result.status}{result.statusText ? ` ${result.statusText}` : ''}
        </span>
        <span class="num">{formatElapsed(result.elapsedMs)}</span>
        <span class="num">{formatBytes(result.size)}</span>
      </div>
      <p class="final-url">{result.finalUrl}</p>

      <div class="response-head">
        <div class="segmented" role="group" aria-label="Visão da resposta">
          <button
            class="segment"
            type="button"
            aria-pressed={responseTab === 'body'}
            onclick={() => (responseTab = 'body')}
          >
            Corpo
          </button>
          <button
            class="segment"
            type="button"
            aria-pressed={responseTab === 'headers'}
            onclick={() => (responseTab = 'headers')}
          >
            Cabeçalhos
          </button>
        </div>

        {#if responseTab === 'body' && result.kind === 'json'}
          <div class="segmented" role="group" aria-label="Formato do JSON">
            <button
              class="segment"
              type="button"
              aria-pressed={jsonMode === 'pretty'}
              onclick={() => (jsonMode = 'pretty')}
            >
              Formatado
            </button>
            <button
              class="segment"
              type="button"
              aria-pressed={jsonMode === 'raw'}
              onclick={() => (jsonMode = 'raw')}
            >
              Original
            </button>
          </div>
        {:else if responseTab === 'body' && result.kind === 'html'}
          <div class="segmented" role="group" aria-label="Modo do HTML">
            <button
              class="segment"
              type="button"
              aria-pressed={htmlMode === 'preview'}
              onclick={() => (htmlMode = 'preview')}
            >
              Pré-visualização
            </button>
            <button
              class="segment"
              type="button"
              aria-pressed={htmlMode === 'source'}
              onclick={() => (htmlMode = 'source')}
            >
              Código-fonte
            </button>
          </div>
        {/if}

        {#if responseTab === 'body' && result.kind === 'html' && htmlMode === 'preview'}
          <button class="btn sm" type="button" onclick={goFullscreen}>Tela cheia</button>
        {/if}

        {#if responseTab === 'body' && result.text !== null}
          <button class="btn sm" type="button" onclick={copyBodyText} disabled={!result.text}>
            {copyStatus || 'Copiar'}
          </button>
        {/if}
      </div>

      {#if responseTab === 'headers'}
        {#if result.headers.length > 0}
          <dl class="header-list">
            {#each result.headers as [name, value] (name)}
              <div class="header-entry">
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            {/each}
          </dl>
        {:else}
          <p class="hint">Nenhum cabeçalho exposto pelo navegador.</p>
        {/if}
        <p class="hint">
          O navegador expõe apenas alguns cabeçalhos da resposta; os demais não são visíveis para
          esta página.
        </p>
      {:else if result.kind === 'json'}
        <pre class="output">{jsonMode === 'pretty' ? result.pretty : result.text}</pre>
      {:else if result.kind === 'html'}
        {#if htmlMode === 'preview'}
          <iframe
            class="html-preview"
            bind:this={previewFrame}
            title="Pré-visualização da resposta HTML"
            sandbox=""
            allowfullscreen
            srcdoc={htmlSrcdoc}
          ></iframe>
          <p class="hint">
            Pré-visualização isolada: scripts da página remota não são executados.
          </p>
        {:else}
          <pre class="output">{result.text}</pre>
        {/if}
      {:else if result.kind === 'image' && result.blobUrl}
        <img class="image-output" src={result.blobUrl} alt="Imagem da resposta" />
      {:else if result.kind === 'text'}
        {#if result.text}
          <pre class="output">{result.text}</pre>
        {:else}
          <p class="hint">(resposta vazia)</p>
        {/if}
      {:else}
        <p class="hint">
          Conteúdo {result.contentType ? `${result.contentType} · ` : ''}{formatBytes(result.size)}.
          Este conteúdo não é texto.
        </p>
        {#if result.blobUrl}
          <a class="btn" href={result.blobUrl} download={downloadName}>Baixar arquivo</a>
        {/if}
      {/if}
    </section>
  {/if}
</section>

<style>
  .notice p {
    margin: 0;
  }

  .form-card,
  .response-card {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
  }

  .request-line {
    display: flex;
    gap: 12px;
    align-items: flex-end;
  }

  .method-field {
    flex: none;
    width: 150px;
  }

  .grow {
    flex: 1;
  }

  .header-rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .header-row {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .header-row input {
    flex: 1;
    min-width: 0;
    min-height: 40px;
    padding: 8px 12px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    background: var(--surface);
  }

  .header-row input:focus {
    border-color: var(--accent);
    outline: none;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
  }

  .remove-btn {
    flex: none;
    font-size: 18px;
    line-height: 1;
  }

  .add-btn {
    align-self: flex-start;
  }

  .form-card textarea {
    font-family: var(--font-mono);
    font-size: 13px;
    line-height: 1.6;
  }

  .warning-text {
    margin: 0;
    padding: 10px 14px;
    border: 1px solid color-mix(in srgb, var(--warning) 45%, var(--border));
    border-left: 3px solid var(--warning);
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    color: var(--text-2);
    font-size: 13px;
    line-height: 1.4;
  }

  .form-card .error {
    margin: 0;
    font-size: 13px;
    color: var(--error);
  }

  .proxy-area {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .proxy-warning {
    align-self: stretch;
  }

  .proxy-warning p {
    margin: 0;
  }

  .check {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 8px 16px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface);
    font-size: 14px;
    font-weight: 550;
    color: var(--text-2);
    cursor: pointer;
    transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
  }

  .check:hover {
    border-color: var(--border-strong);
    color: var(--text);
  }

  .check:has(input:checked) {
    border-color: var(--warning);
    background: var(--warning-soft);
    color: var(--warning);
  }

  .check:has(input:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .check input {
    accent-color: var(--warning);
  }

  .proxy-area .field {
    align-self: stretch;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .panel p {
    margin: 0;
  }

  .meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    font-size: 14px;
    color: var(--text-2);
  }

  .status-pill {
    padding: 2px 12px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--text-2);
    font-weight: 650;
    font-size: 13px;
  }

  .status-pill.ok {
    background: var(--success-soft);
    color: var(--success);
  }

  .status-pill.info {
    background: var(--accent-soft);
    color: var(--accent);
  }

  .status-pill.warn {
    background: var(--warning-soft);
    color: var(--warning);
  }

  .status-pill.err {
    background: var(--error-soft);
    color: var(--error);
  }

  .final-url {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-3);
    overflow-wrap: anywhere;
  }

  .response-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }

  .response-head .btn {
    margin-left: auto;
  }

  .output {
    margin: 0;
    padding: 16px;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    font-family: var(--font-mono);
    font-size: 13px;
    line-height: 1.6;
    max-height: 480px;
    overflow: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .html-preview {
    width: 100%;
    height: 480px;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: #fff;
  }

  .html-preview:fullscreen {
    height: 100%;
    border: 0;
    border-radius: 0;
  }

  .image-output {
    max-width: 100%;
    height: auto;
    border-radius: var(--radius-sm);
  }

  .header-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
  }

  .header-entry {
    display: grid;
    grid-template-columns: minmax(140px, 1fr) 2fr;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 13px;
  }

  .header-entry dt {
    color: var(--accent);
    overflow-wrap: anywhere;
  }

  .header-entry dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    .request-line {
      flex-direction: column;
      align-items: stretch;
    }

    .method-field {
      width: 100%;
    }

    .header-row {
      flex-wrap: wrap;
    }

    .header-entry {
      grid-template-columns: 1fr;
      gap: 2px;
    }
  }
</style>
