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

<div
  class="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[10px] bg-surface-100-900 p-2"
  bind:this={root}
>
  {#if url}
    <img class="max-h-full max-w-full object-contain shadow select-none" src={url} alt={label} draggable="false" />
  {:else if failed}
    <span class="px-2 py-2 text-center text-xs text-surface-600-400" role="img" aria-label={`${label}: prévia indisponível`}>
      Prévia indisponível
    </span>
  {:else}
    <span class="px-2 py-2 text-center text-xs text-surface-600-400" aria-hidden="true">Carregando…</span>
  {/if}
</div>
