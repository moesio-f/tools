<script lang="ts">
  import { onMount } from 'svelte';
  import { formatBytes } from '../lib/format';
  import {
    addImages,
    moveImageEarlier,
    moveImageLater,
    removeImage,
    type Identified,
  } from '../lib/images-pdf/model';
  import { ImagesPdfError } from '../lib/images-pdf/protocol';
  import { ImagesPdfWorkerClient } from '../lib/images-pdf/worker-client';
  import DocActionButton from '../lib/ui/DocActionButton.svelte';
  import GroupSwitcher from '../lib/ui/GroupSwitcher.svelte';
  import StepFlow from '../lib/ui/StepFlow.svelte';

  interface ImageEntry extends Identified {
    file: File;
    name: string;
    size: number;
    previewUrl: string;
  }

  interface GeneratedPdf {
    url: string;
    name: string;
  }

  let client: ImagesPdfWorkerClient | null = null;
  let items = $state.raw<ImageEntry[]>([]);
  let loading = $state(false);
  let busy = $state(false);
  let dragOver = $state(false);
  let error = $state('');
  let progress = $state('');
  let result = $state<GeneratedPdf | null>(null);
  let cameraInput = $state<HTMLInputElement | null>(null);
  let fileInput = $state<HTMLInputElement | null>(null);

  const canGenerate = $derived(items.length > 0 && !loading && !busy);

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
          });
        } catch (reason) {
          errors.push(fileError(file.name, reason));
        }
      }
      if (added.length > 0) {
        clearResult();
        items = addImages(items, added);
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

  function remove(entry: ImageEntry) {
    URL.revokeObjectURL(entry.previewUrl);
    items = removeImage(items, entry.id);
    clearResult();
    error = '';
  }

  async function generate() {
    if (!client || items.length === 0 || busy) return;
    busy = true;
    error = '';
    clearResult();
    progress = 'Preparando PDF…';
    try {
      const bytes = await client.generate(
        items.map(({ id, name, file }) => ({ id, name, file })),
        (event) => {
          progress = `Gerando PDF: imagem ${event.current} de ${event.total} (${event.name})…`;
        },
      );
      const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' });
      result = { url: URL.createObjectURL(blob), name: 'imagens.pdf' };
    } catch (reason) {
      error = generateError(reason);
    } finally {
      busy = false;
      progress = '';
    }
  }
</script>

<section class="tool">
  <header class="page-intro">
    <h1>Imagens para PDF</h1>
    <p>Converta fotos em um PDF com uma página A4 por imagem.</p>
  </header>

  <GroupSwitcher current="images-to-pdf" />
  <StepFlow
    steps={['Adicionar fotos', 'Ordenar', 'Gerar PDF']}
    current={items.length === 0 ? 0 : result ? 2 : 1}
  />

  <div
    class="dropzone card"
    class:compact={items.length > 0}
    class:drag-over={dragOver}
    role="region"
    aria-label="Adicionar imagens"
    ondragover={(event) => {
      event.preventDefault();
      dragOver = true;
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={onDrop}
  >
    <div class="add-actions">
      <button
        class="btn primary add-tile"
        type="button"
        onclick={() => cameraInput?.click()}
        disabled={loading || busy}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        Tirar foto
      </button>
      <button
        class="btn add-tile"
        type="button"
        onclick={() => fileInput?.click()}
        disabled={loading || busy}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
        Adicionar fotos
      </button>
    </div>
    <p class="hint">No computador, você também pode arrastar imagens para cá.</p>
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
      <p role="status">Adicionando imagens…</p>
    {/if}
  </div>

  {#if error}
    <p class="error-box" role="alert">{error}</p>
  {/if}

  <div class="workspace">
    <div class="ws-main">
  {#if items.length === 0}
    <div class="empty card">
      Nenhuma imagem adicionada ainda. Tire uma foto ou escolha arquivos para começar.
    </div>
  {:else}
    <ol class="images">
      {#each items as item, index (item.id)}
        <li class="doc-item card">
          <img class="thumb" src={item.previewUrl} alt={`Imagem ${index + 1}: ${item.name}`} />
          <div class="doc-meta">
            <strong title={item.name}>{index + 1}. {item.name}</strong>
            <span class="num">{formatBytes(item.size)}</span>
          </div>
          <div class="doc-actions">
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

    <aside class="inspector">
      <section class="generate card">
        <h2 class="section-label">Gerar PDF</h2>
    <div class="actions">
      <button class="btn primary" type="button" onclick={generate} disabled={!canGenerate}>
        {busy ? 'Gerando…' : 'Gerar PDF'}
      </button>
      {#if busy}
        <span role="status">{progress || 'Gerando PDF…'}</span>
      {/if}
    </div>
    {#if result}
      <div class="result-panel" role="status">
        <p>PDF pronto com {items.length} {items.length === 1 ? 'página' : 'páginas'}.</p>
        <a class="btn primary download" href={result.url} download={result.name}>Baixar PDF</a>
      </div>
    {/if}
      </section>
    </aside>
  </div>
</section>
  

<style>
  .add-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }

  .add-tile {
    flex-direction: column;
    gap: 8px;
    min-width: 168px;
    min-height: 64px;
    padding: 14px 20px;
    border-radius: var(--radius);
    font-size: 15px;
  }

  .empty {
    padding: 32px 20px;
    border: 1.5px dashed var(--border-strong);
    border-radius: var(--radius-lg);
    background-color: var(--surface);
    background-image: radial-gradient(
      color-mix(in srgb, var(--border-strong) 45%, transparent) 1px,
      transparent 1.3px
    );
    background-size: 18px 18px;
    color: var(--text-2);
    text-align: center;
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 312px;
    gap: 20px;
    align-items: start;
  }

  .ws-main {
    min-width: 0;
  }

  .inspector {
    position: sticky;
    top: 24px;
  }

  .images {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 14px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .thumb {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: contain;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
  }

  .generate {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px;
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

  .result-panel .btn {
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
    .tool {
      padding-bottom: 84px;
    }

    .images {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .generate .actions {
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

    .generate .actions .btn {
      flex: 1;
      min-height: 52px;
    }

    .generate:has(.result-panel) .actions .btn {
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
