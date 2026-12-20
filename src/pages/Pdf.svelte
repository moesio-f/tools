<script lang="ts">
  import { onMount } from 'svelte';
  import { formatBytes } from '../lib/format';
  import PdfThumbnail from '../lib/pdf/PdfThumbnail.svelte';
  import {
    applyRangeSelection,
    canExport,
    createPagesForSource,
    duplicatePage,
    exportPages,
    movePage,
    referencedSourceIds,
    removePage,
    rotatePage,
    selectAll,
    toggleSelection,
    type PageRef,
    type SourceFile,
  } from '../lib/pdf/model';
  import { chooseMetadata } from '../lib/pdf/plan';
  import {
    COMPRESSION_PRESETS,
    COMPRESSION_PRESET_ORDER,
    DEFAULT_EDITOR_PRESET,
    type CompressionPreset,
  } from '../lib/pdf/presets';
  import { PdfError } from '../lib/pdf/protocol';
  import { closeAllPdf, closePdf } from '../lib/pdf/pdfjs';
  import { PdfWorkerClient } from '../lib/pdf/worker-client';

  interface ExportSummary {
    originalSize: number;
    exportedSize: number;
    usedFallback: boolean;
    preset: CompressionPreset;
  }

  let client: PdfWorkerClient | null = null;
  let sources = $state<SourceFile[]>([]);
  let pages = $state<PageRef[]>([]);
  let selected = $state<Set<string>>(new Set());
  let preset = $state<CompressionPreset>(DEFAULT_EDITOR_PRESET);
  let rangeInput = $state('');
  let busy = $state(false);
  let loading = $state(false);
  let progress = $state('');
  let error = $state('');
  let result = $state<ExportSummary | null>(null);
  let showFlattenConfirm = $state(false);
  let dragIndex = $state<number | null>(null);
  let dragOver = $state<number | null>(null);
  let fileInput = $state<HTMLInputElement | null>(null);

  const bytesBySource = new Map<string, Uint8Array>();

  const selectedCount = $derived(pages.filter((page) => selected.has(page.id)).length);
  const exportEnabled = $derived(canExport(pages, selected) && !busy);

  onMount(() => {
    client = new PdfWorkerClient();
    return () => {
      client?.dispose();
      client = null;
      bytesBySource.clear();
      void closeAllPdf();
    };
  });

  function sourceName(sourceId: string): string {
    return sources.find((source) => source.id === sourceId)?.name ?? 'PDF';
  }

  function fileError(fileName: string, reason: unknown): string {
    if (reason instanceof PdfError) {
      if (reason.code === 'encrypted') return `PDF protegido por senha não é suportado: ${fileName}.`;
      if (reason.code === 'memory') return `Memória insuficiente para abrir ${fileName}.`;
      return `Arquivo inválido ou corrompido: ${fileName}.`;
    }
    return `Não foi possível abrir ${fileName}.`;
  }

  function exportError(reason: unknown): string {
    if (reason instanceof PdfError && reason.code === 'memory') {
      return 'Memória insuficiente para exportar este PDF. Tente selecionar menos páginas.';
    }
    return 'Não foi possível exportar o PDF.';
  }

  async function addFiles(fileList: FileList | File[] | null | undefined) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || !client) return;
    loading = true;
    error = '';
    result = null;
    const errors: string[] = [];
    try {
      for (const file of files) {
        if (!client) break;
        const sourceId = crypto.randomUUID();
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const info = await client.loadSource(sourceId, bytes);
          const source: SourceFile = {
            id: sourceId,
            name: file.name,
            size: file.size,
            pageCount: info.pageCount,
            metadata: info.metadata,
          };
          const newPages = createPagesForSource(sourceId, info.pageCount);
          sources = [...sources, source];
          bytesBySource.set(sourceId, bytes);
          pages = [...pages, ...newPages];
          selected = new Set([...selected, ...newPages.map((page) => page.id)]);
        } catch (reason) {
          errors.push(fileError(file.name, reason));
        }
      }
    } finally {
      loading = false;
    }
    if (errors.length > 0) error = errors.join(' ');
  }

  function onFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    void addFiles(input.files);
    input.value = '';
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    void addFiles(event.dataTransfer?.files);
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= pages.length || from === to) return;
    pages = movePage(pages, from, to);
  }

  function rotate(id: string) {
    pages = rotatePage(pages, id, 90);
  }

  function duplicate(id: string) {
    pages = duplicatePage(pages, id);
  }

  function releaseSource(sourceId: string) {
    sources = sources.filter((source) => source.id !== sourceId);
    bytesBySource.delete(sourceId);
    client?.removeSource(sourceId);
    void closePdf(sourceId);
  }

  function remove(id: string) {
    const page = pages.find((item) => item.id === id);
    pages = removePage(pages, id);
    const nextSelected = new Set(selected);
    nextSelected.delete(id);
    selected = nextSelected;
    result = null;
    if (page && !referencedSourceIds(pages).has(page.sourceId)) {
      releaseSource(page.sourceId);
    }
  }

  function togglePageSelection(id: string) {
    selected = toggleSelection(selected, id);
  }

  function selectAllPages() {
    selected = selectAll(pages);
  }

  function clearSelection() {
    selected = new Set();
  }

  function applyRange() {
    if (rangeInput.trim() === '') return;
    selected = applyRangeSelection(pages, rangeInput);
  }

  function onDragStart(event: DragEvent, index: number) {
    dragIndex = index;
    event.dataTransfer?.setData('text/plain', String(index));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(event: DragEvent, index: number) {
    event.preventDefault();
    dragOver = index;
  }

  function onDropCard(event: DragEvent, index: number) {
    event.preventDefault();
    const from = dragIndex ?? Number(event.dataTransfer?.getData('text/plain'));
    dragIndex = null;
    dragOver = null;
    if (Number.isInteger(from) && from >= 0 && from < pages.length) move(from, index);
  }

  function onDragEnd() {
    dragIndex = null;
    dragOver = null;
  }

  function requestExport() {
    if (!exportEnabled) return;
    if (COMPRESSION_PRESETS[preset].flatten) {
      showFlattenConfirm = true;
      return;
    }
    void runExport();
  }

  function confirmFlatten() {
    showFlattenConfirm = false;
    void runExport();
  }

  async function runExport() {
    if (!client || busy) return;
    const chosen = exportPages(pages, selected);
    if (chosen.length === 0) return;
    busy = true;
    error = '';
    result = null;
    progress = 'Preparando exportação…';
    try {
      const metadata = chooseMetadata(sources);
      const exported = await client.exportPages(
        chosen,
        { preset, baseline: 'edited', metadata },
        (event) => {
          if (event.stage === 'images') {
            progress =
              event.current > 0
                ? `Comprimindo imagem ${event.current} de ${event.total}…`
                : 'Analisando imagens…';
          } else {
            progress =
              event.total > 0
                ? `Processando página ${event.current} de ${event.total}…`
                : 'Processando…';
          }
        },
      );
      const usedSourceIds = new Set(chosen.map((page) => page.sourceId));
      const originalSize = sources
        .filter((source) => usedSourceIds.has(source.id))
        .reduce((sum, source) => sum + source.size, 0);
      const blob = new Blob([exported.bytes.slice().buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'pdf-editado.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      result = {
        originalSize,
        exportedSize: exported.finalSize,
        usedFallback: exported.usedFallback,
        preset,
      };
    } catch (reason) {
      error = exportError(reason);
    } finally {
      busy = false;
      progress = '';
    }
  }
</script>

<section class="tool">
  <header class="intro">
    <h1>PDF</h1>
    <p>Junte, reorganize, extraia e comprima PDFs direto no navegador, sem enviar arquivos.</p>
  </header>

  <div
    class="dropzone card"
    role="region"
    aria-label="Adicionar PDFs"
    ondragover={(event) => event.preventDefault()}
    ondrop={onDrop}
  >
    <p><strong>Arraste PDFs aqui</strong> ou</p>
    <button
      class="btn"
      type="button"
      onclick={() => fileInput?.click()}
      disabled={loading || busy}
    >
      Escolher arquivos
    </button>
    <input
      bind:this={fileInput}
      class="sr-only"
      type="file"
      accept="application/pdf,.pdf"
      multiple
      onchange={onFileChange}
    />
    {#if loading}
      <p role="status">Carregando PDFs…</p>
    {/if}
  </div>

  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}

  {#if pages.length === 0}
    <div class="empty card">
      Nenhum PDF adicionado ainda. Adicione um ou mais arquivos para começar.
    </div>
  {:else}
    <div class="notice" role="note">
      Aviso: ao combinar ou reorganizar páginas, marcadores, formulários e links podem ser
      removidos.
    </div>

    <div class="toolbar card">
      <button class="btn" type="button" onclick={selectAllPages}>Selecionar todas</button>
      <button class="btn" type="button" onclick={clearSelection}>Limpar seleção</button>
      <label class="range">
        Intervalo
        <input
          type="text"
          bind:value={rangeInput}
          placeholder="ex.: 2-4, 7"
          aria-label="Intervalo de páginas"
          onkeydown={(event) => {
            if (event.key === 'Enter') applyRange();
          }}
        />
      </label>
      <button class="btn" type="button" onclick={applyRange}>Aplicar intervalo</button>
      <span class="count">{selectedCount} de {pages.length} selecionadas</span>
    </div>

    <div class="grid">
      {#each pages as page, index (page.id)}
        {@const bytes = bytesBySource.get(page.sourceId)}
        <article
          class="page card"
          class:dragging={dragIndex === index}
          class:dragover={dragOver === index}
          draggable="true"
          ondragstart={(event) => onDragStart(event, index)}
          ondragover={(event) => onDragOver(event, index)}
          ondragleave={() => {
            if (dragOver === index) dragOver = null;
          }}
          ondrop={(event) => onDropCard(event, index)}
          ondragend={onDragEnd}
        >
          <div class="page-head">
            <label class="check">
              <input
                type="checkbox"
                checked={selected.has(page.id)}
                onchange={() => togglePageSelection(page.id)}
                aria-label={`Selecionar página ${index + 1}`}
              />
              <span>Página {index + 1}</span>
            </label>
            <span class="page-source" title={sourceName(page.sourceId)}>
              {sourceName(page.sourceId)}
            </span>
          </div>

          {#if bytes}
            <PdfThumbnail
              sourceId={page.sourceId}
              {bytes}
              pageIndex={page.pageIndex}
              rotation={page.rotation}
              label={`Página ${index + 1} de ${sourceName(page.sourceId)}`}
            />
          {:else}
            <div class="thumb-missing">Prévia indisponível</div>
          {/if}

          <div class="page-actions">
            <button
              class="btn ghost small"
              type="button"
              onclick={() => move(index, index - 1)}
              disabled={index === 0}
              aria-label={`Mover página ${index + 1} para a esquerda`}
              title="Mover para a esquerda"
            >
              ←
            </button>
            <button
              class="btn ghost small"
              type="button"
              onclick={() => move(index, index + 1)}
              disabled={index === pages.length - 1}
              aria-label={`Mover página ${index + 1} para a direita`}
              title="Mover para a direita"
            >
              →
            </button>
            <button
              class="btn ghost small"
              type="button"
              onclick={() => rotate(page.id)}
              aria-label={`Girar página ${index + 1} 90 graus`}
            >
              Girar
            </button>
            <button
              class="btn ghost small"
              type="button"
              onclick={() => duplicate(page.id)}
              aria-label={`Duplicar página ${index + 1}`}
            >
              Duplicar
            </button>
            <button
              class="btn ghost small danger"
              type="button"
              onclick={() => remove(page.id)}
              aria-label={`Excluir página ${index + 1}`}
            >
              Excluir
            </button>
          </div>
        </article>
      {/each}
    </div>

    <section class="export card">
      <h2>Exportar</h2>
      <fieldset class="compress">
        <legend>Compressão</legend>
        {#each COMPRESSION_PRESET_ORDER as id (id)}
          {@const config = COMPRESSION_PRESETS[id]}
          <label>
            <input type="radio" name="compression" value={id} bind:group={preset} />
            <span class="preset-name">{config.label}</span>
            {#if config.flatten}
              <span class="preset-hint">
                Recomprime imagens e pode aplainar as páginas; o texto pode deixar de ser
                selecionável
              </span>
            {:else}
              <span class="preset-hint">Mantém o texto selecionável</span>
            {/if}
          </label>
        {/each}
      </fieldset>
      <div class="actions">
        <button class="btn primary" type="button" onclick={requestExport} disabled={!exportEnabled}>
          Exportar PDF
        </button>
        {#if busy}
          <span role="status">{progress || 'Exportando…'}</span>
        {/if}
      </div>
      {#if result}
        <div class="result" role="status">
          <p>
            <strong>Tamanho original:</strong> {formatBytes(result.originalSize)} ·
            <strong>Tamanho exportado:</strong> {formatBytes(result.exportedSize)} ·
            <strong>Compressão:</strong> {COMPRESSION_PRESETS[result.preset].label}
          </p>
          {#if result.usedFallback}
            <p class="hint">
              O resultado comprimido não ficou menor; mantivemos o arquivo sem compressão.
            </p>
          {/if}
        </div>
      {/if}
    </section>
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

  .dropzone {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px;
    border-style: dashed;
    text-align: center;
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

  .notice {
    padding: 10px 12px;
    border: 1px solid var(--warning);
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    color: var(--warning);
    font-size: 14px;
  }

  .empty {
    padding: 32px 20px;
    color: var(--text-2);
    text-align: center;
  }

  .toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px;
  }

  .range {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: var(--text-2);
  }

  .range input {
    width: 130px;
    min-height: 36px;
    padding: 6px 8px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    background: var(--surface);
  }

  .count {
    margin-left: auto;
    font-size: 13px;
    color: var(--text-3);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
  }

  .page {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
    min-width: 0;
    cursor: grab;
  }

  .page:active {
    cursor: grabbing;
  }

  .page.dragging {
    opacity: 0.5;
  }

  .page.dragover {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }

  .page-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 13px;
  }

  .check {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: 500;
    cursor: pointer;
  }

  .page-source {
    color: var(--text-3);
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .thumb-missing {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 3 / 4;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    color: var(--text-3);
    font-size: 12px;
  }

  .page-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }

  .btn.small {
    min-height: 28px;
    padding: 3px 6px;
    font-size: 12px;
  }

  .btn.danger {
    color: var(--error);
  }

  .export {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
  }

  .export h2 {
    font-size: 17px;
  }

  .compress {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 14px;
  }

  .compress legend {
    margin-bottom: 6px;
    padding: 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  .compress label {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 2px 6px;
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
    padding-top: 10px;
    border-top: 1px solid var(--border);
    font-size: 14px;
  }

  .result p {
    margin: 0;
  }

  .result .hint {
    margin-top: 4px;
    font-size: 13px;
    color: var(--text-2);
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

  @media (max-width: 640px) {
    .count {
      margin-left: 0;
      flex-basis: 100%;
    }
  }
</style>
