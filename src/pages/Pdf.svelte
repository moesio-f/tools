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
  import { toastSuccess } from '../lib/state/toast.svelte';
  import Copy from '@lucide/svelte/icons/copy';
  import Eraser from '@lucide/svelte/icons/eraser';
  import RotateCw from '@lucide/svelte/icons/rotate-cw';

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

  function clearAll() {
    if (loading || busy) return;
    for (const source of sources) {
      bytesBySource.delete(source.id);
      client?.removeSource(source.id);
      void closePdf(source.id);
    }
    sources = [];
    pages = [];
    selected = new Set();
    preset = DEFAULT_EDITOR_PRESET;
    rangeInput = '';
    error = '';
    result = null;
    showFlattenConfirm = false;
    dragIndex = null;
    dragOver = null;
    fileDragOver = false;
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
      toastSuccess('PDF exportado!');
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

<section class="mx-auto flex w-full max-w-[1180px] flex-col gap-5 max-md:pb-[var(--mobile-action-reserve)]">
  <header class="flex flex-wrap items-start justify-between gap-3">
    <div class="flex flex-col gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">PDF</h1>
      <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
        Junte, reorganize, extraia e comprima PDFs.
      </p>
    </div>
    {#if pages.length > 0 || error}
      <button
        class="btn btn-sm preset-tonal border border-surface-300-700 disabled:opacity-45"
        type="button"
        onclick={clearAll}
        disabled={loading || busy}
        title="Limpar PDFs e páginas"
      >
        <Eraser size={14} aria-hidden="true" />
        Limpar
      </button>
    {/if}
  </header>

  <GroupSwitcher current="pdf" />
  <StepFlow
    steps={['Adicionar', 'Organizar', 'Exportar']}
    current={pages.length === 0 ? 0 : result ? 2 : 1}
  />

  <div
    class="card preset-filled-surface-50-950 flex items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-surface-400-600 p-7 text-center shadow-none transition-colors hover:border-primary-500 {pages.length >
    0
      ? 'flex-row flex-wrap px-4 py-3'
      : 'flex-col'} {fileDragOver
      ? 'border-primary-500 bg-primary-500/10 ring-[3px] ring-primary-500/25'
      : ''}"
    style="background-image: radial-gradient(color-mix(in srgb, var(--color-surface-400) 45%, transparent) 1px, transparent 1.3px); background-size: 18px 18px"
    role="region"
    aria-label="Adicionar PDFs"
    ondragover={(event) => {
      event.preventDefault();
      fileDragOver = true;
    }}
    ondragleave={() => (fileDragOver = false)}
    ondrop={onDrop}
  >
    <p class="m-0 text-surface-600-400"><strong class="text-surface-950-50">Arraste PDFs aqui</strong> ou</p>
    <button
      class="btn preset-tonal border border-surface-300-700"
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
      <p class="m-0" role="status">Carregando PDFs…</p>
    {/if}
  </div>

  {#if error}
    <p class="m-0 rounded-[10px] border border-error-500/40 border-l-[3px] border-l-error-500 bg-error-500/10 px-3.5 py-2.5 text-[13px] leading-snug text-error-700-300" role="alert">{error}</p>
  {/if}

  {#if pages.length > 0}
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_312px]">
      <div class="flex min-w-0 flex-col gap-4">
        <div class="rounded-[10px] border border-warning-500/45 border-l-[3px] border-l-warning-500 bg-warning-500/10 px-3.5 py-2.5 text-[13.5px] text-warning-700-300" role="note">
          Aviso: ao combinar ou reorganizar páginas, marcadores, formulários e links podem ser
          removidos.
        </div>

        <div class="grid gap-3.5 [grid-template-columns:repeat(auto-fill,minmax(165px,1fr))] max-md:grid-cols-2 max-md:gap-2.5">
      {#each pages as page, index (page.id)}
        {@const bytes = bytesBySource.get(page.sourceId)}
        <article
          class="card preset-filled-surface-50-950 flex cursor-grab flex-col gap-2 rounded-xl border p-2.5 transition active:cursor-grabbing {selected.has(page.id)
            ? 'border-primary-500 bg-primary-500/10 ring-1 ring-primary-500'
            : 'border-surface-300-700'} {dragIndex === index ? 'opacity-45 shadow-sm' : ''} {dragOver ===
          index
            ? 'shadow-[inset_4px_0_0_var(--color-primary-500)]'
            : ''}"
          draggable="true"
          ondragstart={(event) => onDragStart(event, index)}
          ondragover={(event) => onDragOver(event, index)}
          ondragleave={() => {
            if (dragOver === index) dragOver = null;
          }}
          ondrop={(event) => onDropCard(event, index)}
          ondragend={onDragEnd}
        >
          <div class="flex items-center justify-between gap-1.5 text-[13px]">
            <label class="inline-flex cursor-pointer items-center gap-1.5 font-medium">
              <input
                class="accent-primary-500"
                type="checkbox"
                checked={selected.has(page.id)}
                onchange={() => togglePageSelection(page.id)}
                aria-label={`Selecionar página ${index + 1}`}
              />
              <span>Página {index + 1}</span>
            </label>
            <span class="max-w-[45%] truncate text-xs text-surface-600-400" title={sourceName(page.sourceId)}>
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
            <div class="flex aspect-[3/4] items-center justify-center rounded-[10px] bg-surface-100-900 text-xs text-surface-600-400">Prévia indisponível</div>
          {/if}

          <div class="flex flex-wrap gap-1 border-t border-surface-300-700 pt-2">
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
              class="btn btn-sm preset-tonal border border-surface-300-700 min-h-11 sm:min-h-8 [@media(pointer:coarse)]:min-h-11"
              type="button"
              onclick={() => rotate(page.id)}
              aria-label={`Girar página ${index + 1} 90 graus`}
              title="Girar página 90 graus"
            >
              <RotateCw size={14} aria-hidden="true" />
              <span class="max-md:hidden [@media(pointer:coarse)]:hidden">Girar</span>
            </button>
            <button
              class="btn btn-sm preset-tonal border border-surface-300-700 min-h-11 sm:min-h-8 [@media(pointer:coarse)]:min-h-11"
              type="button"
              onclick={() => duplicate(page.id)}
              aria-label={`Duplicar página ${index + 1}`}
              title="Duplicar página"
            >
              <Copy size={14} aria-hidden="true" />
              <span class="max-md:hidden [@media(pointer:coarse)]:hidden">Duplicar</span>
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

      <aside class="flex flex-col gap-4 lg:sticky lg:top-6">
        <section class="card preset-filled-surface-50-950 flex flex-col gap-3 rounded-xl border border-surface-300-700 p-4 shadow-sm">
          <h2 class="text-[11px] font-semibold tracking-[0.1em] text-surface-600-400 uppercase">Seleção</h2>
          <div class="flex flex-col items-start gap-2.5">
            <div class="flex flex-wrap gap-2">
              <button class="btn preset-tonal border border-surface-300-700" type="button" onclick={selectAllPages}>Selecionar todas</button>
              <button class="btn preset-tonal border border-surface-300-700" type="button" onclick={clearSelection}>Limpar seleção</button>
            </div>
            <label class="flex flex-wrap items-center gap-1.5 text-sm text-surface-600-400">
              Intervalo
              <input
                class="input min-h-10 min-w-[120px] flex-1 bg-surface-100-900 font-mono"
                type="text"
                bind:value={rangeInput}
                placeholder="ex.: 2-4, 7"
                aria-label="Intervalo de páginas"
                onkeydown={(event) => {
                  if (event.key === 'Enter') applyRange();
                }}
              />
            </label>
            <button class="btn preset-tonal border border-surface-300-700" type="button" onclick={applyRange}>Aplicar intervalo</button>
            <span class="text-[13px] text-surface-600-400 tabular-nums">{selectedCount} de {pages.length} selecionadas</span>
          </div>
        </section>

        <section class="card preset-filled-surface-50-950 flex flex-col gap-3.5 rounded-xl border border-surface-300-700 p-4 shadow-sm">
          <h2 class="text-[17px] font-semibold">Exportar</h2>
          <PresetOptions name="compression" bind:value={preset} />
      <div class="flex flex-wrap items-center gap-2.5 text-sm text-surface-600-400 max-md:fixed max-md:right-4 max-md:bottom-[var(--mobile-action-bottom)] max-md:left-4 max-md:z-30 max-md:rounded-xl max-md:border max-md:border-surface-300-700 max-md:bg-surface-50-950/95 max-md:p-2.5 max-md:shadow-sm max-md:backdrop-blur">
        <button class="btn preset-filled-surface-950-50 min-h-12 w-full px-5 max-md:min-h-[52px] max-md:flex-1" type="button" onclick={requestExport} disabled={!exportEnabled}>
          Exportar PDF
        </button>
        {#if busy}
          <span role="status">{progress || 'Exportando…'}</span>
        {/if}
      </div>
          {#if result}
            <div class="flex flex-col items-start gap-3 rounded-xl border p-4 {result.usedFallback
              ? 'border-warning-500/45 bg-warning-500/10'
              : 'border-success-500/40 bg-success-500/10'}" role="status">
              <div class="flex flex-wrap gap-x-7 gap-y-3">
                <span class="flex flex-col gap-px">
                  <span class="text-[11px] font-semibold tracking-[0.08em] text-surface-600-400 uppercase">Original</span>
                  <span class="text-[19px] font-semibold tracking-tight tabular-nums">{formatBytes(result.originalSize)}</span>
                </span>
                <span class="flex flex-col gap-px">
                  <span class="text-[11px] font-semibold tracking-[0.08em] text-surface-600-400 uppercase">Exportado</span>
                  <span class="text-[19px] font-semibold tracking-tight tabular-nums">{formatBytes(result.exportedSize)}</span>
                </span>
                <span class="flex flex-col gap-px">
                  <span class="text-[11px] font-semibold tracking-[0.08em] text-surface-600-400 uppercase">Compressão</span>
                  <span class="text-[19px] font-semibold tracking-tight">{COMPRESSION_PRESETS[result.preset].label}</span>
                </span>
              </div>
              {#if result.usedFallback}
                <p class="m-0 text-[13px] text-surface-600-400">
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
