<script lang="ts">
  import { href, type Route } from '../state/router.svelte';
  import { GROUPS, TOOLS } from '../tools';
  import ToolIcon from './ToolIcon.svelte';

  let { current }: { current: Route } = $props();
  const tool = $derived(TOOLS.find((item) => item.route === current));
  const group = $derived(GROUPS.find((item) => item.id === tool?.group));
  const groupTools = $derived(tool ? TOOLS.filter((item) => item.group === tool.group) : []);
</script>

{#if group}
  <nav
    class="inline-flex flex-wrap gap-1 self-start rounded-lg bg-surface-200-800 p-1"
    aria-label={group.label}
  >
    {#each groupTools as item (item.route)}
      {@const active = current === item.route}
      <a
        class="inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-surface-600-400 transition-colors hover:bg-surface-100-900 hover:text-surface-950-50 max-sm:min-h-11 [@media(pointer:coarse)]:min-h-11 {active
          ? 'bg-surface-50-950 font-semibold text-surface-950-50 shadow-sm ring-1 ring-surface-300-700'
          : ''}"
        href={href(item.route)}
        aria-current={active ? 'page' : undefined}
      >
        <ToolIcon icon={item.icon} size={16} />
        {item.label}
      </a>
    {/each}
  </nav>
{/if}
