<script lang="ts">
  import { href, type Route } from '../state/router.svelte';
  import { TOOLS } from '../tools';
  import ToolIcon from './ToolIcon.svelte';

  let { current }: { current: Route } = $props();
  const documentos = TOOLS.filter((tool) => tool.group === 'documentos');
</script>

<nav
  class="inline-flex flex-wrap gap-1 self-start rounded-lg bg-surface-200-800 p-1"
  aria-label="Documentos"
>
  {#each documentos as tool (tool.route)}
    {@const active = current === tool.route}
    <a
      class="inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-surface-600-400 transition-colors hover:bg-surface-100-900 hover:text-surface-950-50 max-sm:min-h-11 {active
        ? 'bg-surface-50-950 font-semibold text-surface-950-50 shadow-sm ring-1 ring-surface-300-700'
        : ''}"
      href={href(tool.route)}
      aria-current={active ? 'page' : undefined}
    >
      <ToolIcon icon={tool.icon} size={16} />
      {tool.label}
    </a>
  {/each}
</nav>
