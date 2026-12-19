<script lang="ts">
  import { onDestroy } from 'svelte';
  import { renderThumbnail } from './pdfjs';

  let {
    sourceId,
    bytes,
    pageIndex,
    rotation,
    label,
  }: {
    sourceId: string;
    bytes: Uint8Array;
    pageIndex: number;
    rotation: number;
    label: string;
  } = $props();

  let root = $state<HTMLDivElement | null>(null);
  let visible = $state(false);
  let url = $state('');
  let failed = $state(false);
  let token = 0;
  let objectUrl = '';

  $effect(() => {
    if (!root || visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          visible = true;
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(root);
    return () => observer.disconnect();
  });

  $effect(() => {
    if (!visible) return;
    const current = ++token;
    const source = sourceId;
    const index = pageIndex;
    const angle = rotation;
    failed = false;
    renderThumbnail(source, bytes, index, angle)
      .then((nextUrl) => {
        if (current !== token) {
          URL.revokeObjectURL(nextUrl);
          return;
        }
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = nextUrl;
        url = nextUrl;
      })
      .catch(() => {
        if (current === token) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          objectUrl = '';
          url = '';
          failed = true;
        }
      });
    return () => {
      token++;
    };
  });

  onDestroy(() => {
    token++;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  });
</script>

<div class="thumb" bind:this={root}>
  {#if url}
    <img src={url} alt={label} draggable="false" />
  {:else if failed}
    <span class="placeholder" role="img" aria-label={`${label} — prévia indisponível`}>
      Prévia indisponível
    </span>
  {:else}
    <span class="placeholder" aria-hidden="true">Carregando…</span>
  {/if}
</div>

<style>
  .thumb {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    aspect-ratio: 3 / 4;
    padding: 8px;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    overflow: hidden;
  }

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.18);
    user-select: none;
  }

  .placeholder {
    padding: 8px;
    color: var(--text-3);
    font-size: 12px;
    text-align: center;
  }
</style>
