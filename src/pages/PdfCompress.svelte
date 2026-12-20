<script lang="ts">
  import { onMount } from 'svelte';
  import { formatBytes } from '../lib/format';
  import { createPagesForSource, type PdfMetadata } from '../lib/pdf/model';
  import {
    COMPRESSION_PRESETS,
    COMPRESSION_PRESET_ORDER,
    DEFAULT_COMPRESSOR_PRESET,
    type CompressionPreset,
  } from '../lib/pdf/presets';
  import { PdfError } from '../lib/pdf/protocol';
  import { PdfWorkerClient } from '../lib/pdf/worker-client';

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

<section class="tool">
  <header class="intro">
    <h1>Comprimir PDF</h1>
    <p>Reduza o tamanho de um PDF direto no navegador, sem enviar o arquivo.</p>
  </header>

  <div
    class="dropzone card"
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
    <p class="error" role="alert">{error}</p>
  {/if}

  {#if loaded}
    <section class="panel card">
      <div class="file-info">
        <strong>{loaded.name}</strong>
        <span class="num">{formatBytes(loaded.size)}</span>
      </div>

      <fieldset class="presets">
        <legend>Compressão</legend>
        {#each COMPRESSION_PRESET_ORDER as id (id)}
          {@const config = COMPRESSION_PRESETS[id]}
          <label>
            <input
              type="radio"
              name="compress-preset"
              value={id}
              checked={preset === id}
              onchange={() => selectPreset(id)}
            />
            <span class="preset-name">{config.label}</span>
            <span class="preset-hint">
              {config.flatten
                ? 'Recomprime imagens e pode aplainar as páginas; o texto pode deixar de ser selecionável'
                : 'Mantém o texto selecionável'}
            </span>
          </label>
        {/each}
      </fieldset>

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
        <div class="result" role="status">
          <p>
            <strong>Tamanho original:</strong> {formatBytes(result.originalSize)} ·
            <strong>Tamanho final:</strong> {formatBytes(result.finalSize)}
          </p>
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
  {:else if !loading}
    <div class="empty card">
      Nenhum PDF adicionado ainda. Escolha ou arraste um arquivo para começar.
    </div>
  {/if}

  {#if showFlattenConfirm}
    <div class="modal-backdrop" role="presentation">
      <div class="modal card" role="dialog" aria-modal="true" aria-labelledby="flatten-title">
        <h2 id="flatten-title">Aplanar páginas em imagens?</h2>
        <p>
          As páginas podem ser convertidas em imagens e o texto pode deixar de ser selecionável.
          Deseja continuar?
        </p>
        <div class="actions">
          <button class="btn" type="button" onclick={() => (showFlattenConfirm = false)}>
            Cancelar
          </button>
          <button class="btn primary" type="button" onclick={confirmFlatten}>Continuar</button>
        </div>
      </div>
    </div>
  {/if}
</section>

<style>
  .tool {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .intro p {
    margin: 6px 0 0;
    color: var(--text-2);
  }

  .btn {
    min-height: 44px;
  }

  .dropzone {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px;
    border-style: dashed;
    text-align: center;
  }

  .dropzone.drag-over {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }

  .dropzone p {
    margin: 0;
    color: var(--text-2);
  }

  .dropzone p strong {
    color: var(--text);
  }

  .error {
    margin: 0;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    background: var(--error-soft);
    color: var(--error);
    font-size: 14px;
  }

  .empty {
    padding: 32px 20px;
    color: var(--text-2);
    text-align: center;
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px;
  }

  .file-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 14px;
  }

  .file-info strong {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .file-info span {
    color: var(--text-2);
  }

  .presets {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 14px;
  }

  .presets legend {
    margin-bottom: 4px;
    padding: 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  .presets label {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 2px 6px;
    min-height: 44px;
    padding: 6px 4px;
    cursor: pointer;
  }

  .preset-name {
    font-weight: 500;
  }

  .preset-hint {
    flex-basis: 100%;
    padding-left: 22px;
    font-size: 12px;
    color: var(--text-3);
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 14px;
    color: var(--text-2);
  }

  .result {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
    font-size: 14px;
  }

  .result p {
    margin: 0;
  }

  .result .hint {
    font-size: 13px;
    color: var(--text-2);
  }

  .download {
    text-decoration: none;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgb(0 0 0 / 0.45);
  }

  .modal {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    max-width: 420px;
    padding: 20px;
  }

  .modal h2 {
    font-size: 18px;
  }

  .modal p {
    margin: 0;
    color: var(--text-2);
  }
</style>
