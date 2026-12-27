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
  import { COMPRESSION_PRESETS, DEFAULT_EDITOR_PRESET, type CompressionPreset } from '../lib/pdf/presets';
  import { PdfError } from '../lib/pdf/protocol';
  import { closeAllPdf, closePdf } from '../lib/pdf/pdfjs';
  import { PdfWorkerClient } from '../lib/pdf/worker-client';
  import ConfirmDialog from '../lib/ui/ConfirmDialog.svelte';
  import DocActionButton from '../lib/ui/DocActionButton.svelte';
  import GroupSwitcher from '../lib/ui/GroupSwitcher.svelte';
  import PresetOptions from '../lib/ui/PresetOptions.svelte';
  import StepFlow from '../lib/ui/StepFlow.svelte';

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
  let fileDragOver = $state(false);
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
    fileDragOver = false;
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
  <header class="page-intro">
    <h1>PDF</h1>
    <p>Junte, reorganize, extraia e comprima PDFs.</p>
  </header>

  <GroupSwitcher current="pdf" />
  <StepFlow
    steps={['Adicionar', 'Organizar', 'Exportar']}
    current={pages.length === 0 ? 0 : result ? 2 : 1}
  />

  <div
    class="dropzone card"
    class:compact={pages.length > 0}
    class:drag-over={fileDragOver}
    role="region"
    aria-label="Adicionar PDFs"
    ondragover={(event) => {
      event.preventDefault();
      fileDragOver = true;
    }}
    ondragleave={() => (fileDragOver = false)}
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
    <p class="error-box" role="alert">{error}</p>
  {/if}

  {#if pages.length > 0}
    <div class="workspace">
      <div class="ws-main">
        <div class="notice" role="note">
          Aviso: ao combinar ou reorganizar páginas, marcadores, formulários e links podem ser
          removidos.
        </div>

        <div class="grid">
      {#each pages as page, index (page.id)}
        {@const bytes = bytesBySource.get(page.sourceId)}
        <article
          class="doc-item card"
          class:selected={selected.has(page.id)}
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
          <div class="doc-head">
            <label class="doc-check">
              <input
                type="checkbox"
                checked={selected.has(page.id)}
                onchange={() => togglePageSelection(page.id)}
                aria-label={`Selecionar página ${index + 1}`}
              />
              <span>Página {index + 1}</span>
            </label>
            <span class="doc-source" title={sourceName(page.sourceId)}>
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

          <div class="doc-actions">
            <DocActionButton
              kind="before"
              disabled={index === 0}
              onclick={() => move(index, index - 1)}
              ariaLabel={`Mover página ${index + 1} para antes`}
            />
            <DocActionButton
              kind="after"
              disabled={index === pages.length - 1}
              onclick={() => move(index, index + 1)}
              ariaLabel={`Mover página ${index + 1} para depois`}
            />
            <button
              class="btn ghost sm"
              type="button"
              onclick={() => rotate(page.id)}
              aria-label={`Girar página ${index + 1} 90 graus`}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
              </svg>
              <span class="act-label">Girar</span>
            </button>
            <button
              class="btn ghost sm"
              type="button"
              onclick={() => duplicate(page.id)}
              aria-label={`Duplicar página ${index + 1}`}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span class="act-label">Duplicar</span>
            </button>
            <DocActionButton
              kind="remove"
              onclick={() => remove(page.id)}
              ariaLabel={`Remover página ${index + 1}`}
            />
          </div>
        </article>
        {/each}
        </div>
      </div>

      <aside class="inspector">
        <section class="card inspector-panel">
          <h2 class="section-label">Seleção</h2>
          <div class="toolbar">
            <div class="toolbar-row">
              <button class="btn" type="button" onclick={selectAllPages}>Selecionar todas</button>
              <button class="btn" type="button" onclick={clearSelection}>Limpar seleção</button>
            </div>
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
            <span class="count num">{selectedCount} de {pages.length} selecionadas</span>
          </div>
        </section>

        <section class="export card">
          <h2>Exportar</h2>
          <PresetOptions name="compression" bind:value={preset} />
      <div class="actions">
        <button class="btn primary" type="button" onclick={requestExport} disabled={!exportEnabled}>
          Exportar PDF
        </button>
        {#if busy}
          <span role="status">{progress || 'Exportando…'}</span>
        {/if}
      </div>
          {#if result}
            <div class="result-panel" class:warn={result.usedFallback} role="status">
              <div class="stats">
                <span class="stat">
                  <span class="stat-label">Original</span>
                  <span class="stat-value num">{formatBytes(result.originalSize)}</span>
                </span>
                <span class="stat">
                  <span class="stat-label">Exportado</span>
                  <span class="stat-value num">{formatBytes(result.exportedSize)}</span>
                </span>
                <span class="stat">
                  <span class="stat-label">Compressão</span>
                  <span class="stat-value">{COMPRESSION_PRESETS[result.preset].label}</span>
                </span>
              </div>
              {#if result.usedFallback}
                <p class="hint">
                  O resultado comprimido não ficou menor; mantivemos o arquivo sem compressão.
                </p>
              {/if}
            </div>
          {/if}
        </section>
      </aside>
    </div>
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
  .notice {
    padding: 10px 14px;
    border: 1px solid color-mix(in srgb, var(--warning) 45%, var(--border));
    border-left: 3px solid var(--warning);
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    color: var(--warning);
    font-size: 13.5px;
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 312px;
    gap: 20px;
    align-items: start;
  }

  .ws-main {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .inspector {
    position: sticky;
    top: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .inspector-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
  }

  .toolbar {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .toolbar-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .range {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 14px;
    color: var(--text-2);
  }

  .range input {
    flex: 1;
    min-width: 120px;
    min-height: 40px;
    padding: 6px 10px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    font-family: var(--font-mono);
    font-size: 13px;
  }

  .range input:focus {
    border-color: var(--accent);
    outline: none;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
    background: var(--surface);
  }

  .count {
    font-size: 13px;
    color: var(--text-2);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
    gap: 14px;
  }

  .doc-item {
    cursor: grab;
  }

  .doc-item:active {
    cursor: grabbing;
  }

  .doc-item.dragging {
    opacity: 0.45;
    box-shadow: var(--shadow-md);
  }

  .doc-item.dragover {
    border-color: var(--accent);
    box-shadow: inset 4px 0 0 var(--accent), var(--shadow-sm);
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

  .export {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px;
  }

  .export h2 {
    font-size: 17px;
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
    width: 100%;
    min-height: 48px;
    padding-inline: 22px;
  }

  @media (max-width: 1023px) {
    .workspace {
      grid-template-columns: 1fr;
    }

    .inspector {
      position: static;
    }
  }

  @media (max-width: 767px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .tool {
      padding-bottom: 84px;
    }

    .export .actions {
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

    .export .actions .btn {
      flex: 1;
      min-height: 52px;
    }
  }
</style>
