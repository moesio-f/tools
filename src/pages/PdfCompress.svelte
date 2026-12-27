<script lang="ts">
  import { onMount } from 'svelte';
  import { formatBytes } from '../lib/format';
  import { createPagesForSource, type PdfMetadata } from '../lib/pdf/model';
  import {
    COMPRESSION_PRESETS,
    DEFAULT_COMPRESSOR_PRESET,
    type CompressionPreset,
  } from '../lib/pdf/presets';
  import { PdfError } from '../lib/pdf/protocol';
  import { PdfWorkerClient } from '../lib/pdf/worker-client';
  import ConfirmDialog from '../lib/ui/ConfirmDialog.svelte';
  import GroupSwitcher from '../lib/ui/GroupSwitcher.svelte';
  import PresetOptions from '../lib/ui/PresetOptions.svelte';
  import StepFlow from '../lib/ui/StepFlow.svelte';
  import ToolIcon from '../lib/ui/ToolIcon.svelte';

  interface LoadedFile {
    sourceId: string;
    name: string;
    size: number;
    pageCount: number;
    metadata: PdfMetadata;
  }

  interface CompressResult {
    originalSize: number;
    finalSize: number;
    usedFallback: boolean;
    usedOriginal: boolean;
    preset: CompressionPreset;
    url: string;
    name: string;
  }

  let client: PdfWorkerClient | null = null;
  let loaded = $state.raw<LoadedFile | null>(null);
  let preset = $state<CompressionPreset>(DEFAULT_COMPRESSOR_PRESET);
  let loading = $state(false);
  let busy = $state(false);
  let progress = $state('');
  let error = $state('');
  let result = $state<CompressResult | null>(null);
  let showFlattenConfirm = $state(false);
  let dragOver = $state(false);
  let fileInput = $state<HTMLInputElement | null>(null);

  const canCompress = $derived(Boolean(loaded) && !loading && !busy);

  onMount(() => {
    client = new PdfWorkerClient();
    return () => {
      clearResult();
      client?.dispose();
      client = null;
    };
  });

  function clearResult() {
    if (result) URL.revokeObjectURL(result.url);
    result = null;
  }

  function fileError(fileName: string, reason: unknown): string {
    if (reason instanceof PdfError) {
      if (reason.code === 'encrypted') {
        return `PDF protegido por senha não é suportado: ${fileName}.`;
      }
      if (reason.code === 'memory') return `Memória insuficiente para abrir ${fileName}.`;
      return `Arquivo inválido ou corrompido: ${fileName}.`;
    }
    return `Não foi possível abrir ${fileName}.`;
  }

  function compressError(reason: unknown): string {
    if (reason instanceof PdfError && reason.code === 'memory') {
      return 'Memória insuficiente para comprimir este PDF. Tente outro preset ou um arquivo menor.';
    }
    return 'Não foi possível comprimir o PDF.';
  }

  async function addFiles(fileList: FileList | File[] | null | undefined) {
    const file = Array.from(fileList ?? [])[0];
    if (!file || !client || loading || busy) return;
    loading = true;
    error = '';
    const sourceId = crypto.randomUUID();
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = await client.loadSource(sourceId, bytes);
      if (loaded) client.removeSource(loaded.sourceId);
      clearResult();
      loaded = {
        sourceId,
        name: file.name,
        size: file.size,
        pageCount: info.pageCount,
        metadata: info.metadata,
      };
    } catch (reason) {
      client.removeSource(sourceId);
      error = fileError(file.name, reason);
    } finally {
      loading = false;
    }
  }

  function onFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    void addFiles(input.files);
    input.value = '';
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;
    void addFiles(event.dataTransfer?.files);
  }

  function selectPreset(next: CompressionPreset) {
    preset = next;
    clearResult();
  }

  function requestCompress() {
    if (!canCompress) return;
    if (COMPRESSION_PRESETS[preset].flatten) {
      showFlattenConfirm = true;
      return;
    }
    void runCompress();
  }

  function confirmFlatten() {
    showFlattenConfirm = false;
    void runCompress();
  }

  async function runCompress() {
    if (!client || !loaded || busy) return;
    const source = loaded;
    const chosenPreset = preset;
    busy = true;
    error = '';
    clearResult();
    progress = 'Preparando compressão…';
    try {
      const pages = createPagesForSource(source.sourceId, source.pageCount);
      const exported = await client.exportPages(
        pages,
        { preset: chosenPreset, baseline: 'original', metadata: source.metadata },
        (event) => {
          if (event.stage === 'images') {
            progress =
              event.current > 0
                ? `Comprimindo imagem ${event.current} de ${event.total}…`
                : 'Analisando imagens…';
          } else {
            progress =
              event.total > 0
                ? `Comprimindo página ${event.current} de ${event.total}…`
                : 'Comprimindo…';
          }
        },
      );
      const blob = new Blob([exported.bytes.slice().buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      result = {
        originalSize: source.size,
        finalSize: exported.finalSize,
        usedFallback: exported.usedFallback,
        usedOriginal: exported.usedOriginal,
        preset: chosenPreset,
        url,
        name: exported.usedOriginal
          ? source.name
          : source.name.replace(/\.pdf$/i, '') + '-comprimido.pdf',
      };
    } catch (reason) {
      error = compressError(reason);
    } finally {
      busy = false;
      progress = '';
    }
  }
</script>

<section class="tool narrow">
  <header class="page-intro">
    <h1>Comprimir PDF</h1>
    <p>Reduza o tamanho de um PDF.</p>
  </header>

  <GroupSwitcher current="pdf-compress" />
  <StepFlow
    steps={['Adicionar', 'Comprimir', 'Baixar']}
    current={!loaded ? 0 : result ? 2 : 1}
  />

  <div
    class="dropzone card"
    class:compact={!!loaded}
    class:drag-over={dragOver}
    role="region"
    aria-label="Adicionar PDF"
    ondragover={(event) => {
      event.preventDefault();
      dragOver = true;
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={onDrop}
  >
    <p><strong>Arraste um PDF aqui</strong> ou</p>
    <button
      class="btn"
      type="button"
      onclick={() => fileInput?.click()}
      disabled={loading || busy}
    >
      Escolher PDF
    </button>
    <input
      bind:this={fileInput}
      class="sr-only"
      type="file"
      accept="application/pdf,.pdf"
      onchange={onFileChange}
    />
    {#if loading}
      <p role="status">Carregando PDF…</p>
    {/if}
  </div>

  {#if error}
    <p class="error-box" role="alert">{error}</p>
  {/if}

  {#if loaded}
    <section class="panel card">
      <div class="doc-plate">
        <span class="icon-plate lg" style="--tool-tint:#cf4b2a">
          <ToolIcon icon="pdf" size={26} />
        </span>
        <span class="doc-plate-text">
          <strong>{loaded.name}</strong>
          <span class="doc-plate-size num">{loaded.pageCount} páginas · {formatBytes(loaded.size)}</span>
        </span>
      </div>
      <PresetOptions name="compress-preset" wide bind:value={preset} onSelect={selectPreset} />

      <div class="actions">
        <button
          class="btn primary"
          type="button"
          onclick={requestCompress}
          disabled={!canCompress}
        >
          Comprimir PDF
        </button>
        {#if busy}
          <span role="status">{progress || 'Comprimindo…'}</span>
        {/if}
      </div>

      {#if result}
        <div class="result-panel" class:warn={result.usedOriginal || result.usedFallback} role="status">
          <div class="stats">
            <span class="stat">
              <span class="stat-label">Original</span>
              <span class="stat-value num">{formatBytes(result.originalSize)}</span>
            </span>
            <span class="stat">
              <span class="stat-label">Final</span>
              <span class="stat-value num">{formatBytes(result.finalSize)}</span>
            </span>
            <span class="stat">
              <span class="stat-label">Economia</span>
              <span class="stat-value num">{result.usedOriginal || result.originalSize === 0 ? '0%' : `-${Math.round((1 - result.finalSize / result.originalSize) * 100)}%`}</span>
            </span>
          </div>
          {#if result.usedOriginal}
            <p class="hint">
              Este PDF já está otimizado. Mantivemos e oferecemos o arquivo original sem alterações.
            </p>
          {:else if result.usedFallback}
            <p class="hint">
              A compressão não ficou menor que a versão sem perda; mantivemos a menor versão.
            </p>
          {/if}
          <a class="btn primary download" href={result.url} download={result.name}>
            {result.usedOriginal ? 'Baixar original' : 'Baixar PDF comprimido'}
          </a>
        </div>
      {/if}
    </section>
  {/if}

  {#if showFlattenConfirm}
    <ConfirmDialog
      title="Aplanar páginas em imagens?"
      message="As páginas podem ser convertidas em imagens e o texto pode deixar de ser selecionável. Deseja continuar?"
      confirmLabel="Continuar"
      onconfirm={confirmFlatten}
      oncancel={() => (showFlattenConfirm = false)}
    />
  {/if}
</section>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 20px;
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 14px;
    color: var(--text-2);
  }

  .actions .btn {
    min-height: 48px;
    padding-inline: 22px;
  }

  .result-panel .btn {
    min-height: 48px;
    padding-inline: 22px;
  }

  @media (max-width: 767px) {
    .tool {
      padding-bottom: 84px;
    }

    .panel .actions {
      position: fixed;
      right: 16px;
      bottom: calc(var(--nav-h) + env(safe-area-inset-bottom) + 10px);
      left: 16px;
      z-index: var(--z-bar);
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: color-mix(in srgb, var(--surface) 94%, transparent);
      backdrop-filter: blur(12px);
      box-shadow: var(--shadow-md);
    }

    .panel .actions .btn {
      flex: 1;
      min-height: 52px;
    }

    .panel:has(.result-panel) .actions .btn {
      display: none;
    }

    .result-panel .btn {
      position: fixed;
      right: 16px;
      bottom: calc(var(--nav-h) + env(safe-area-inset-bottom) + 10px);
      left: 16px;
      z-index: var(--z-bar);
      min-height: 54px;
      box-shadow: var(--shadow-md);
    }
  }
</style>
