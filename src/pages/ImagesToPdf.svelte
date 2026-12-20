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
  <header class="intro">
    <h1>Imagens para PDF</h1>
    <p>Transforme fotos em um PDF com uma página A4 por imagem, sem enviar nada para a internet.</p>
  </header>

  <div
    class="add card"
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
        class="btn primary"
        type="button"
        onclick={() => cameraInput?.click()}
        disabled={loading || busy}
      >
        Tirar foto
      </button>
      <button
        class="btn"
        type="button"
        onclick={() => fileInput?.click()}
        disabled={loading || busy}
      >
        Adicionar fotos
      </button>
    </div>
    <p class="drop-hint">No computador, você também pode arrastar imagens para cá.</p>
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
    <p class="error" role="alert">{error}</p>
  {/if}

  {#if items.length === 0}
    <div class="empty card">
      Nenhuma imagem adicionada ainda. Tire uma foto ou escolha arquivos para começar.
    </div>
  {:else}
    <ol class="images">
      {#each items as item, index (item.id)}
        <li class="item card">
          <img class="thumb" src={item.previewUrl} alt={`Imagem ${index + 1}: ${item.name}`} />
          <div class="meta">
            <strong title={item.name}>{index + 1}. {item.name}</strong>
            <span class="num">{formatBytes(item.size)}</span>
          </div>
          <div class="item-actions">
            <button
              class="btn ghost"
              type="button"
              onclick={() => moveEarlier(item.id)}
              disabled={index === 0}
              aria-label={`Mover ${item.name} para antes`}
            >
              ← Antes
            </button>
            <button
              class="btn ghost"
              type="button"
              onclick={() => moveLater(item.id)}
              disabled={index === items.length - 1}
              aria-label={`Mover ${item.name} para depois`}
            >
              Depois →
            </button>
            <button
              class="btn ghost danger"
              type="button"
              onclick={() => remove(item)}
              aria-label={`Remover ${item.name}`}
            >
              Remover
            </button>
          </div>
        </li>
      {/each}
    </ol>
  {/if}

  <section class="generate card">
    <div class="actions">
      <button class="btn primary" type="button" onclick={generate} disabled={!canGenerate}>
        {busy ? 'Gerando…' : 'Gerar PDF'}
      </button>
      {#if busy}
        <span role="status">{progress || 'Gerando PDF…'}</span>
      {/if}
    </div>
    {#if result}
      <div class="result" role="status">
        <p>PDF pronto com {items.length} {items.length === 1 ? 'página' : 'páginas'}.</p>
        <a class="btn primary download" href={result.url} download={result.name}>Baixar PDF</a>
      </div>
    {/if}
  </section>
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

  .add {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 24px;
    border-style: dashed;
    text-align: center;
  }

  .add.drag-over {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }

  .add-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }

  .drop-hint {
    margin: 0;
    font-size: 13px;
    color: var(--text-3);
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

  .images {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    padding: 10px;
  }

  .thumb {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: contain;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
  }

  .meta {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 13px;
  }

  .meta strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .meta span {
    color: var(--text-3);
    font-size: 12px;
  }

  .item-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }

  .btn.danger {
    color: var(--error);
  }

  .generate {
    display: flex;
    flex-direction: column;
    gap: 12px;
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

  .download {
    text-decoration: none;
  }

  @media (max-width: 520px) {
    .images {
      grid-template-columns: 1fr;
    }
  }
</style>
