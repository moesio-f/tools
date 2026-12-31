<script lang="ts">
  import { href } from '../lib/state/router.svelte';
  import { favorites } from '../lib/state/favorites.svelte';
  import { GROUPS, TOOLS, filterTools, type Tool } from '../lib/tools';
  import ToolIcon from '../lib/ui/ToolIcon.svelte';
  import Search from '@lucide/svelte/icons/search';
  import Star from '@lucide/svelte/icons/star';
  import X from '@lucide/svelte/icons/x';

  let query = $state('');

  const searching = $derived(query.trim() !== '');
  const results = $derived(searching ? filterTools(TOOLS, query) : []);
  const resultCount = $derived(
    results.length === 1 ? '1 ferramenta' : `${results.length} ferramentas`,
  );
  const favoriteTools = $derived(
    TOOLS.filter((tool) => favorites.favorites.includes(tool.route)),
  );
  const recentTools = $derived(
    favorites.recents.flatMap((route) => {
      const tool = TOOLS.find((item) => item.route === route);
      return tool && !favorites.favorites.includes(tool.route) ? [tool] : [];
    }),
  );
  const groupedVisible = $derived(
    GROUPS.map((group) => ({
      group,
      tools: TOOLS.filter((tool) => tool.group === group.id),
    })).filter((entry) => entry.tools.length > 0),
  );
</script>

{#snippet toolCard(tool: Tool, featured: boolean)}
  {@const isFavorite = favorites.favorites.includes(tool.route)}
  <div class="relative {featured ? 'lg:col-span-full' : ''}">
    <a
      class="card preset-filled-surface-50-950 flex h-full flex-col gap-3.5 rounded-xl border border-surface-300-700 p-[22px] pr-14 text-surface-950-50 no-underline shadow-sm transition-colors hover:border-surface-400-600 hover:bg-surface-100-900 max-sm:flex-row max-sm:items-center max-sm:gap-3 max-sm:p-3.5 max-sm:pr-14 {featured
        ? 'lg:flex-row lg:items-center lg:p-6 lg:pr-14'
        : ''}"
      href={href(tool.route)}
    >
      <span
        class="inline-flex flex-none items-center justify-center rounded-[10px] max-sm:size-11 {featured
          ? 'size-14'
          : 'size-10'}"
        style="background: color-mix(in srgb, {tool.tint} 15%, transparent); color: color-mix(in srgb, {tool.tint} 78%, var(--color-surface-950))"
      >
        <ToolIcon icon={tool.icon} size={featured ? 28 : 24} />
      </span>
      <span class="flex min-w-0 flex-col gap-1 {featured ? 'lg:flex-1' : ''}">
        <span class="text-base font-medium tracking-tight">
          {tool.label}
        </span>
        <span class="text-sm text-surface-600-400">{tool.blurb}</span>
      </span>
    </a>
    <button
      class="btn btn-icon btn-sm absolute top-2 right-2 text-surface-600-400 transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 max-sm:top-1/2 max-sm:-translate-y-1/2 {isFavorite
        ? 'text-amber-500 hover:text-amber-500'
        : ''}"
      type="button"
      onclick={() => favorites.toggle(tool.route)}
      aria-label={`${isFavorite ? 'Desfavoritar' : 'Favoritar'} ${tool.label}`}
      aria-pressed={isFavorite}
      title={isFavorite ? 'Desfavoritar' : 'Favoritar'}
    >
      <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  </div>
{/snippet}

{#snippet shortcutChip(tool: Tool)}
  <a
    class="inline-flex min-h-9 items-center gap-2 rounded-full border border-surface-300-700 bg-surface-50-950 py-1 pr-3 pl-1 text-sm font-medium text-surface-950-50 no-underline shadow-sm transition-colors hover:border-surface-400-600 hover:bg-surface-100-900 max-sm:min-h-11 [@media(pointer:coarse)]:min-h-11"
    href={href(tool.route)}
  >
    <span
      class="inline-flex size-7 flex-none items-center justify-center rounded-full"
      style="background: color-mix(in srgb, {tool.tint} 15%, transparent); color: color-mix(in srgb, {tool.tint} 78%, var(--color-surface-950))"
    >
      <ToolIcon icon={tool.icon} size={16} />
    </span>
    {tool.label}
  </a>
{/snippet}

<section class="mx-auto flex w-full max-w-[1180px] flex-col gap-8 max-sm:gap-6">
  <header class="flex flex-col gap-4">
    <div class="flex flex-col gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">O que você quer fazer?</h1>
      <p class="m-0 text-sm text-surface-600-400">Tudo roda no seu navegador.</p>
    </div>
    <label class="relative block max-w-sm">
      <span class="sr-only">Buscar ferramenta</span>
      <span
        class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-surface-600-400"
        aria-hidden="true"
      >
        <Search size={18} />
      </span>
      <input
        class="input h-10 w-full pr-9 pl-9 shadow-sm"
        type="search"
        bind:value={query}
        placeholder="Buscar ferramenta..."
        autocomplete="off"
        onkeydown={(event) => {
          if (event.key === 'Escape') query = '';
        }}
      />
      {#if searching}
        <button
          class="btn btn-icon btn-sm absolute top-1/2 right-1.5 -translate-y-1/2 text-surface-600-400 transition-colors hover:bg-surface-200-800 hover:text-surface-950-50"
          type="button"
          onclick={() => (query = '')}
          aria-label="Limpar busca"
          title="Limpar busca"
        >
          <X size={15} aria-hidden="true" />
        </button>
      {/if}
    </label>
  </header>

  {#if searching}
    {#if results.length === 0}
      <p class="m-0 text-sm text-surface-600-400" role="status">
        Nenhuma ferramenta encontrada para "{query.trim()}".
      </p>
    {:else}
      <section class="flex flex-col gap-3" aria-label="Resultados">
        <div class="flex items-baseline gap-3">
          <h2 class="text-sm font-medium text-surface-600-400">Resultados</h2>
          <span class="text-sm text-surface-600-400" aria-live="polite">{resultCount}</span>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {#each results as tool (tool.route)}
            {@render toolCard(tool, false)}
          {/each}
        </div>
      </section>
    {/if}
  {:else}
    {#if favoriteTools.length > 0}
      <section
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-4"
        aria-label="Favoritos"
      >
        <h2 class="shrink-0 text-sm font-medium text-surface-600-400">Favoritos</h2>
        <div class="flex flex-wrap gap-2">
          {#each favoriteTools as tool (tool.route)}
            {@render shortcutChip(tool)}
          {/each}
        </div>
      </section>
    {/if}

    {#if recentTools.length > 0}
      <section
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-4"
        aria-label="Usados recentemente"
      >
        <h2 class="shrink-0 text-sm font-medium text-surface-600-400">Usados recentemente</h2>
        <div class="flex flex-wrap gap-2 sm:flex-1">
          {#each recentTools as tool (tool.route)}
            {@render shortcutChip(tool)}
          {/each}
        </div>
        <button
          class="btn btn-sm preset-tonal self-start border border-surface-300-700 transition-colors hover:bg-surface-200-800 sm:self-auto"
          type="button"
          onclick={() => favorites.clearRecents()}
          aria-label="Limpar ferramentas usadas recentemente"
          title="Limpar ferramentas usadas recentemente"
        >
          Limpar
        </button>
      </section>
    {/if}

    {#each groupedVisible as entry (entry.group.id)}
      <section class="flex flex-col gap-3" aria-label={entry.group.label}>
        <h2 class="text-sm font-medium text-surface-600-400">{entry.group.label}</h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {#each entry.tools as tool, i (tool.route)}
            {@render toolCard(tool, entry.group.id === 'documentos' && i === 0)}
          {/each}
        </div>
      </section>
    {/each}
  {/if}
</section>
