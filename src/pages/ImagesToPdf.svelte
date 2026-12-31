<script lang="ts">
  import { onMount } from 'svelte';
  import { formatBytes } from '../lib/format';
  import {
    addImages,
    applyRangeSelection,
    canExport,
    duplicateImage,
    exportImages,
    moveImage,
    moveImageEarlier,
    moveImageLater,
    removeImage,
    rotateImage,
    selectAll,
    toggleSelection,
    type Identified,
    type Rotation,
  } from '../lib/images-pdf/model';
  import { ImagesPdfError } from '../lib/images-pdf/protocol';
  import { ImagesPdfWorkerClient } from '../lib/images-pdf/worker-client';
  import DocActionButton from '../lib/ui/DocActionButton.svelte';
  import GroupSwitcher from '../lib/ui/GroupSwitcher.svelte';
  import StepFlow from '../lib/ui/StepFlow.svelte';
  import { toastSuccess } from '../lib/state/toast.svelte';
  import Camera from '@lucide/svelte/icons/camera';
  import Copy from '@lucide/svelte/icons/copy';
  import Eraser from '@lucide/svelte/icons/eraser';
  import ImagePlus from '@lucide/svelte/icons/image-plus';
  import RotateCw from '@lucide/svelte/icons/rotate-cw';

  interface ImageEntry extends Identified {
    file: File;
    name: string;
    size: number;
    previewUrl: string;
    rotation: Rotation;
  }

  interface GeneratedPdf {
    url: string;
    name: string;
    count: number;
  }

  let client: ImagesPdfWorkerClient | null = null;
  let items = $state.raw<ImageEntry[]>([]);
  let selected = $state<Set<string>>(new Set());
  let rangeInput = $state('');
  let loading = $state(false);
  let busy = $state(false);
  let dragOver = $state(false);
  let dragIndex = $state<number | null>(null);
  let dragCardOver = $state<number | null>(null);
  let error = $state('');
  let progress = $state('');
  let result = $state<GeneratedPdf | null>(null);
  let cameraInput = $state<HTMLInputElement | null>(null);
  let fileInput = $state<HTMLInputElement | null>(null);

  const selectedCount = $derived(items.filter((item) => selected.has(item.id)).length);
  const canGenerate = $derived(canExport(items, selected) && !loading && !busy);

  onMount(() => {
    client = new ImagesPdfWorkerClient();
    return () => {
      clearResult();
      client?.dispose();
      client = null;
      for (const item of items) URL.revokeObjectURL(item.previewUrl);
    };
  });

  function clearResult() {
    if (result) URL.revokeObjectURL(result.url);
    result = null;
  }

  async function validateImage(file: File): Promise<void> {
    if (file.type && !file.type.startsWith('image/')) {
      throw new Error('not-image');
    }
    if (typeof createImageBitmap !== 'function') {
      throw new Error('unsupported');
    }
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    bitmap.close();
  }

  function fileError(fileName: string, reason: unknown): string {
    if (reason instanceof Error && reason.message === 'unsupported') {
      return 'Este navegador não suporta a leitura de imagens necessária.';
    }
    if (reason instanceof RangeError || /allocation|out of memory|memory/i.test(String(reason))) {
      return `Memória insuficiente para adicionar ${fileName}.`;
    }
    return `Não foi possível ler a imagem: ${fileName}.`;
  }

  function generateError(reason: unknown): string {
    if (reason instanceof ImagesPdfError) {
      if (reason.code === 'memory') {
        return 'Memória insuficiente para gerar o PDF. Tente remover algumas imagens.';
      }
      if (reason.code === 'unsupported') {
        return 'Este navegador não suporta o processamento de imagens necessário.';
      }
      if (reason.imageName) {
        return `Não foi possível processar a imagem "${reason.imageName}". Remova-a e tente novamente.`;
      }
      return 'Não foi possível gerar o PDF.';
    }
    return 'Não foi possível gerar o PDF.';
  }

  async function addFiles(fileList: FileList | File[] | null | undefined) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || loading || busy) return;
    loading = true;
    error = '';
    const added: ImageEntry[] = [];
    const errors: string[] = [];
    try {
      for (const file of files) {
        try {
          await validateImage(file);
          added.push({
            id: crypto.randomUUID(),
            file,
            name: file.name,
            size: file.size,
            previewUrl: URL.createObjectURL(file),
            rotation: 0,
          });
        } catch (reason) {
          errors.push(fileError(file.name, reason));
        }
      }
      if (added.length > 0) {
        clearResult();
        items = addImages(items, added);
        selected = new Set([...selected, ...added.map((item) => item.id)]);
      }
    } finally {
      loading = false;
    }
    if (errors.length > 0) error = errors.join(' ');
  }

  function onCameraChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    void addFiles(input.files);
    input.value = '';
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

  function moveEarlier(id: string) {
    items = moveImageEarlier(items, id);
    clearResult();
  }

  function moveLater(id: string) {
    items = moveImageLater(items, id);
    clearResult();
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    items = moveImage(items, from, to);
    clearResult();
  }

  function rotate(id: string) {
    items = rotateImage(items, id, 90);
    clearResult();
  }

  function duplicate(entry: ImageEntry) {
    const newId = crypto.randomUUID();
    items = duplicateImage(items, entry.id, (item) => ({
      ...item,
      id: newId,
      previewUrl: URL.createObjectURL(item.file),
    }));
    selected = new Set([...selected, newId]);
    clearResult();
  }

  function remove(entry: ImageEntry) {
    URL.revokeObjectURL(entry.previewUrl);
    items = removeImage(items, entry.id);
    const nextSelected = new Set(selected);
    nextSelected.delete(entry.id);
    selected = nextSelected;
    clearResult();
    error = '';
  }

  function clearAll() {
    if (loading || busy) return;
    clearResult();
    for (const item of items) URL.revokeObjectURL(item.previewUrl);
    items = [];
    selected = new Set();
    rangeInput = '';
    error = '';
    progress = '';
    dragOver = false;
    dragIndex = null;
    dragCardOver = null;
  }

  function toggleImageSelection(id: string) {
    selected = toggleSelection(selected, id);
  }

  function selectAllImages() {
    selected = selectAll(items);
  }

  function clearSelection() {
    selected = new Set();
  }

  function applyRange() {
    if (rangeInput.trim() === '') return;
    selected = applyRangeSelection(items, rangeInput);
  }

  function onDragStart(event: DragEvent, index: number) {
    dragIndex = index;
    event.dataTransfer?.setData('text/plain', String(index));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  function onDragOverCard(event: DragEvent, index: number) {
    event.preventDefault();
    dragCardOver = index;
  }

  function onDropCard(event: DragEvent, index: number) {
    event.preventDefault();
    const from = dragIndex ?? Number(event.dataTransfer?.getData('text/plain'));
    dragIndex = null;
    dragCardOver = null;
    if (Number.isInteger(from) && from >= 0 && from < items.length) move(from, index);
  }

  function onDragEnd() {
    dragIndex = null;
    dragCardOver = null;
  }

  async function generate() {
    const chosen = exportImages(items, selected);
    if (!client || chosen.length === 0 || busy) return;
    busy = true;
    error = '';
    clearResult();
    progress = 'Preparando PDF…';
    try {
      const bytes = await client.generate(
        chosen.map(({ id, name, file, rotation }) => ({ id, name, file, rotation })),
        (event) => {
          progress = `Gerando PDF: imagem ${event.current} de ${event.total} (${event.name})…`;
        },
      );
      const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' });
      result = { url: URL.createObjectURL(blob), name: 'imagens.pdf', count: chosen.length };
      toastSuccess('PDF gerado!');
    } catch (reason) {
      error = generateError(reason);
    } finally {
      busy = false;
      progress = '';
    }
  }
</script>

<section class="mx-auto flex w-full max-w-[1180px] flex-col gap-5 max-md:pb-[84px]">
  <header class="flex flex-wrap items-start justify-between gap-3">
    <div class="flex flex-col gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">Imagens para PDF</h1>
      <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
        Converta fotos em um PDF com uma página A4 por imagem.
      </p>
    </div>
    {#if items.length > 0 || error}
      <button
        class="btn btn-sm preset-tonal border border-surface-300-700 disabled:opacity-45"
        type="button"
        onclick={clearAll}
        disabled={loading || busy}
        title="Limpar imagens"
      >
        <Eraser size={14} aria-hidden="true" />
        Limpar
      </button>
    {/if}
  </header>

  <GroupSwitcher current="images-to-pdf" />
  <StepFlow
    steps={['Adicionar fotos', 'Ordenar', 'Gerar PDF']}
    current={items.length === 0 ? 0 : result ? 2 : 1}
  />

  <div
    class="card preset-filled-surface-50-950 flex items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-surface-400-600 p-7 text-center shadow-none transition-colors hover:border-primary-500 {items.length >
    0
      ? 'flex-row flex-wrap px-4 py-3'
      : 'flex-col'} {dragOver ? 'border-primary-500 bg-primary-500/10 ring-[3px] ring-primary-500/25' : ''}"
    style="background-image: radial-gradient(color-mix(in srgb, var(--color-surface-400) 45%, transparent) 1px, transparent 1.3px); background-size: 18px 18px"
    role="region"
    aria-label="Adicionar imagens"
    ondragover={(event) => {
      event.preventDefault();
      dragOver = true;
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={onDrop}
  >
    <div class="flex flex-wrap justify-center gap-3">
      <button
        class="btn preset-filled-surface-950-50 min-h-16 min-w-[168px] flex-col gap-2 rounded-xl px-5 py-3.5 text-[15px]"
        type="button"
        onclick={() => cameraInput?.click()}
        disabled={loading || busy}
      >
        <Camera size={22} aria-hidden="true" />
        Tirar foto
      </button>
      <button
        class="btn preset-tonal border border-surface-300-700 min-h-16 min-w-[168px] flex-col gap-2 rounded-xl px-5 py-3.5 text-[15px]"
        type="button"
        onclick={() => fileInput?.click()}
        disabled={loading || busy}
      >
        <ImagePlus size={22} aria-hidden="true" />
        Adicionar fotos
      </button>
    </div>
    <p class="m-0 text-xs text-surface-600-400">No computador, você também pode arrastar imagens para cá.</p>
    <input
      bind:this={cameraInput}
      class="sr-only"
      type="file"
      accept="image/*"
      capture="environment"
      onchange={onCameraChange}
    />
    <input
      bind:this={fileInput}
      class="sr-only"
      type="file"
      accept="image/*"
      multiple
      onchange={onFileChange}
    />
    {#if loading}
      <p class="m-0" role="status">Adicionando imagens…</p>
    {/if}
  </div>

  {#if error}
    <p class="m-0 rounded-[10px] border border-error-500/40 border-l-[3px] border-l-error-500 bg-error-500/10 px-3.5 py-2.5 text-[13px] leading-snug text-error-700-300" role="alert">{error}</p>
  {/if}

  <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_312px]">
    <div class="min-w-0">
  {#if items.length === 0}
    <div
      class="card rounded-xl border-[1.5px] border-dashed border-surface-400-600 bg-surface-50-950 px-5 py-8 text-center text-surface-600-400"
      style="background-image: radial-gradient(color-mix(in srgb, var(--color-surface-400) 45%, transparent) 1px, transparent 1.3px); background-size: 18px 18px"
    >
      Nenhuma imagem adicionada ainda. Tire uma foto ou escolha arquivos para começar.
    </div>
  {:else}
    <ol class="m-0 grid list-none gap-3.5 p-0 [grid-template-columns:repeat(auto-fill,minmax(180px,1fr))] max-md:grid-cols-2 max-md:gap-2.5">
      {#each items as item, index (item.id)}
        <li
          class="card preset-filled-surface-50-950 flex cursor-grab flex-col gap-2 rounded-xl border p-2.5 transition active:cursor-grabbing {selected.has(item.id)
            ? 'border-primary-500 ring-1 ring-primary-500'
            : 'border-surface-300-700'} {dragIndex === index ? 'opacity-45 shadow-sm' : ''} {dragCardOver ===
          index
            ? 'shadow-[inset_4px_0_0_var(--color-primary-500)]'
            : ''}"
          draggable="true"
          ondragstart={(event) => onDragStart(event, index)}
          ondragover={(event) => onDragOverCard(event, index)}
          ondragleave={() => {
            if (dragCardOver === index) dragCardOver = null;
          }}
          ondrop={(event) => onDropCard(event, index)}
          ondragend={onDragEnd}
        >
          <div class="flex items-center justify-between gap-1.5 text-[13px]">
            <label class="inline-flex cursor-pointer items-center gap-1.5 font-medium">
              <input
                class="accent-primary-500"
                type="checkbox"
                checked={selected.has(item.id)}
                onchange={() => toggleImageSelection(item.id)}
                aria-label={`Selecionar imagem ${index + 1}`}
              />
              <span>Imagem {index + 1}</span>
            </label>
          </div>
          <div class="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[10px] bg-surface-100-900">
            <img
              class="max-h-full max-w-full rounded-[10px] object-contain transition-transform"
              style={`transform: rotate(${item.rotation}deg) scale(${item.rotation % 180 === 0 ? 1 : 0.75})`}
              src={item.previewUrl}
              alt={`Imagem ${index + 1}: ${item.name}`}
              draggable="false"
            />
          </div>
          <div class="flex min-w-0 flex-col gap-0.5 text-[13px]">
            <strong class="truncate" title={item.name}>{index + 1}. {item.name}</strong>
            <span class="text-surface-600-400 tabular-nums">{formatBytes(item.size)}</span>
          </div>
          <div class="flex flex-wrap gap-1 border-t border-surface-300-700 pt-2">
            <DocActionButton
              kind="before"
              disabled={index === 0}
              onclick={() => moveEarlier(item.id)}
              ariaLabel={`Mover ${item.name} para antes`}
            />
            <DocActionButton
              kind="after"
              disabled={index === items.length - 1}
              onclick={() => moveLater(item.id)}
              ariaLabel={`Mover ${item.name} para depois`}
            />
            <button
              class="btn btn-sm preset-tonal border border-surface-300-700 min-h-11 sm:min-h-8 [@media(pointer:coarse)]:min-h-11"
              type="button"
              onclick={() => rotate(item.id)}
              aria-label={`Girar imagem ${index + 1} 90 graus`}
              title="Girar imagem 90 graus"
            >
              <RotateCw size={14} aria-hidden="true" />
              <span class="max-md:hidden [@media(pointer:coarse)]:hidden">Girar</span>
            </button>
            <button
              class="btn btn-sm preset-tonal border border-surface-300-700 min-h-11 sm:min-h-8 [@media(pointer:coarse)]:min-h-11"
              type="button"
              onclick={() => duplicate(item)}
              aria-label={`Duplicar imagem ${index + 1}`}
              title="Duplicar imagem"
            >
              <Copy size={14} aria-hidden="true" />
              <span class="max-md:hidden [@media(pointer:coarse)]:hidden">Duplicar</span>
            </button>
            <DocActionButton
              kind="remove"
              onclick={() => remove(item)}
              ariaLabel={`Remover ${item.name}`}
            />
          </div>
        </li>
      {/each}
    </ol>
    {/if}
    </div>

    <aside class="flex flex-col gap-4 lg:sticky lg:top-6">
      {#if items.length > 0}
        <section class="card preset-filled-surface-50-950 flex flex-col gap-3 rounded-xl border border-surface-300-700 p-4 shadow-sm">
          <h2 class="text-[11px] font-semibold tracking-[0.1em] text-surface-600-400 uppercase">Seleção</h2>
          <div class="flex flex-col items-start gap-2.5">
            <div class="flex flex-wrap gap-2">
              <button class="btn preset-tonal border border-surface-300-700" type="button" onclick={selectAllImages}>Selecionar todas</button>
              <button class="btn preset-tonal border border-surface-300-700" type="button" onclick={clearSelection}>Limpar seleção</button>
            </div>
            <label class="flex flex-wrap items-center gap-1.5 text-sm text-surface-600-400">
              Intervalo
              <input
                class="input min-h-10 min-w-[120px] flex-1 bg-surface-100-900 font-mono text-[13px]"
                type="text"
                bind:value={rangeInput}
                placeholder="ex.: 2-4, 7"
                aria-label="Intervalo de imagens"
                onkeydown={(event) => {
                  if (event.key === 'Enter') applyRange();
                }}
              />
            </label>
            <button class="btn preset-tonal border border-surface-300-700" type="button" onclick={applyRange}>Aplicar intervalo</button>
            <span class="text-[13px] text-surface-600-400 tabular-nums">{selectedCount} de {items.length} selecionadas</span>
          </div>
        </section>
      {/if}

      <section class="card preset-filled-surface-50-950 flex flex-col gap-3.5 rounded-xl border border-surface-300-700 p-4 shadow-sm">
        <h2 class="text-[17px] font-semibold">Gerar PDF</h2>
    <div class="flex flex-wrap items-center gap-2.5 text-sm text-surface-600-400 max-md:fixed max-md:right-4 max-md:bottom-[calc(74px+env(safe-area-inset-bottom))] max-md:left-4 max-md:z-30 max-md:rounded-xl max-md:border max-md:border-surface-300-700 max-md:bg-surface-50-950/95 max-md:p-2.5 max-md:shadow-sm max-md:backdrop-blur">
      <button class="btn preset-filled-surface-950-50 min-h-12 w-full px-5 max-md:min-h-[52px] max-md:flex-1 {result ? 'max-md:hidden' : ''}" type="button" onclick={generate} disabled={!canGenerate}>
        {busy ? 'Gerando…' : 'Gerar PDF'}
      </button>
      {#if busy}
        <span role="status">{progress || 'Gerando PDF…'}</span>
      {/if}
    </div>
    {#if result}
      <div class="flex flex-col items-start gap-3 rounded-xl border border-success-500/40 bg-success-500/10 p-4" role="status">
        <p class="m-0 text-sm">PDF pronto com {result.count} {result.count === 1 ? 'página' : 'páginas'}.</p>
        <a class="btn preset-filled-surface-950-50 min-h-12 px-5 max-md:fixed max-md:right-4 max-md:bottom-[calc(74px+env(safe-area-inset-bottom))] max-md:left-4 max-md:z-30 max-md:min-h-[54px] max-md:shadow-sm" href={result.url} download={result.name} onclick={() => toastSuccess('Download iniciado!')}>Baixar PDF</a>
      </div>
    {/if}
      </section>
    </aside>
  </div>
</section>
