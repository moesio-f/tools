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
  import { toastSuccess } from '../lib/state/toast.svelte';
  import Eraser from '@lucide/svelte/icons/eraser';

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

  function clearAll() {
    if (loading || busy) return;
    if (loaded) client?.removeSource(loaded.sourceId);
    clearResult();
    loaded = null;
    preset = DEFAULT_COMPRESSOR_PRESET;
    error = '';
    showFlattenConfirm = false;
    dragOver = false;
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
      toastSuccess('PDF comprimido!');
    } catch (reason) {
      error = compressError(reason);
    } finally {
      busy = false;
      progress = '';
    }
  }
</script>

<section class="mx-auto flex w-full max-w-[920px] flex-col gap-5 max-md:pb-[var(--mobile-action-reserve)]">
  <header class="flex flex-wrap items-start justify-between gap-3">
    <div class="flex flex-col gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">Comprimir PDF</h1>
      <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
        Reduza o tamanho de um PDF.
      </p>
    </div>
    {#if loaded || error}
      <button
        class="btn btn-sm preset-tonal border border-surface-300-700 disabled:opacity-45"
        type="button"
        onclick={clearAll}
        disabled={loading || busy}
        title="Limpar PDF carregado"
      >
        <Eraser size={14} aria-hidden="true" />
        Limpar
      </button>
    {/if}
  </header>

  <GroupSwitcher current="pdf-compress" />
  <StepFlow
    steps={['Adicionar', 'Comprimir', 'Baixar']}
    current={!loaded ? 0 : result ? 2 : 1}
  />

  <div
    class="card preset-filled-surface-50-950 flex items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-surface-400-600 p-7 text-center shadow-none transition-colors hover:border-primary-500 {!!loaded
      ? 'flex-row flex-wrap px-4 py-3'
      : 'flex-col'} {dragOver ? 'border-primary-500 bg-primary-500/10 ring-[3px] ring-primary-500/25' : ''}"
    style="background-image: radial-gradient(color-mix(in srgb, var(--color-surface-400) 45%, transparent) 1px, transparent 1.3px); background-size: 18px 18px"
    role="region"
    aria-label="Adicionar PDF"
    ondragover={(event) => {
      event.preventDefault();
      dragOver = true;
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={onDrop}
  >
    <p class="m-0 text-surface-600-400"><strong class="text-surface-950-50">Arraste um PDF aqui</strong> ou</p>
    <button
      class="btn preset-tonal border border-surface-300-700"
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
      <p class="m-0" role="status">Carregando PDF…</p>
    {/if}
  </div>

  {#if error}
    <p class="m-0 rounded-[10px] border border-error-500/40 border-l-[3px] border-l-error-500 bg-error-500/10 px-3.5 py-2.5 text-[13px] leading-snug text-error-700-300" role="alert">{error}</p>
  {/if}

  {#if loaded}
    <section class="card preset-filled-surface-50-950 flex flex-col gap-[18px] rounded-xl border border-surface-300-700 p-5 shadow-sm">
      <div class="flex min-w-0 items-center gap-3.5">
        <span class="inline-flex size-14 flex-none items-center justify-center rounded-xl" style="background: color-mix(in srgb, #cf4b2a 15%, transparent); color: color-mix(in srgb, #cf4b2a 78%, var(--color-surface-950))">
          <ToolIcon icon="pdf" size={26} />
        </span>
        <span class="flex min-w-0 flex-col">
          <strong class="break-words">{loaded.name}</strong>
          <span class="text-[13px] text-surface-600-400 tabular-nums">{loaded.pageCount} páginas · {formatBytes(loaded.size)}</span>
        </span>
      </div>
      <PresetOptions name="compress-preset" wide bind:value={preset} onSelect={selectPreset} />

      <div class="flex flex-wrap items-center gap-2.5 text-sm text-surface-600-400 max-md:fixed max-md:right-4 max-md:bottom-[var(--mobile-action-bottom)] max-md:left-4 max-md:z-30 max-md:rounded-xl max-md:border max-md:border-surface-300-700 max-md:bg-surface-50-950/95 max-md:p-2.5 max-md:shadow-sm max-md:backdrop-blur">
        <button
          class="btn preset-filled-surface-950-50 min-h-12 px-5 max-md:min-h-[52px] max-md:flex-1 {result ? 'max-md:hidden' : ''}"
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
        <div class="flex flex-col items-start gap-3 rounded-xl border p-4 {result.usedOriginal || result.usedFallback
          ? 'border-warning-500/45 bg-warning-500/10'
          : 'border-success-500/40 bg-success-500/10'}" role="status">
          <div class="flex flex-wrap gap-x-7 gap-y-3">
            <span class="flex flex-col gap-px">
              <span class="text-[11px] font-semibold tracking-[0.08em] text-surface-600-400 uppercase">Original</span>
              <span class="text-[19px] font-semibold tracking-tight tabular-nums">{formatBytes(result.originalSize)}</span>
            </span>
            <span class="flex flex-col gap-px">
              <span class="text-[11px] font-semibold tracking-[0.08em] text-surface-600-400 uppercase">Final</span>
              <span class="text-[19px] font-semibold tracking-tight tabular-nums">{formatBytes(result.finalSize)}</span>
            </span>
            <span class="flex flex-col gap-px">
              <span class="text-[11px] font-semibold tracking-[0.08em] text-surface-600-400 uppercase">Economia</span>
              <span class="text-[19px] font-semibold tracking-tight tabular-nums">{result.usedOriginal || result.originalSize === 0 ? '0%' : `-${Math.round((1 - result.finalSize / result.originalSize) * 100)}%`}</span>
            </span>
          </div>
          {#if result.usedOriginal}
            <p class="m-0 text-[13px] text-surface-600-400">
              Este PDF já está otimizado. Mantivemos e oferecemos o arquivo original sem alterações.
            </p>
          {:else if result.usedFallback}
            <p class="m-0 text-[13px] text-surface-600-400">
              A compressão não ficou menor que a versão sem perda; mantivemos a menor versão.
            </p>
          {/if}
          <a class="btn preset-filled-surface-950-50 min-h-12 px-5 max-md:fixed max-md:right-4 max-md:bottom-[var(--mobile-action-bottom)] max-md:left-4 max-md:z-30 max-md:min-h-[54px] max-md:shadow-sm" href={result.url} download={result.name} onclick={() => toastSuccess('Download iniciado!')}>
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
