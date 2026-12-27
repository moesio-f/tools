<script lang="ts">
  import { href, type Route } from '../state/router.svelte';
  import { TOOLS } from '../tools';
  import ToolIcon from './ToolIcon.svelte';

  let { current }: { current: Route } = $props();
  const documentos = TOOLS.filter((tool) => tool.group === 'documentos');
</script>

<nav class="switcher" aria-label="Documentos">
  {#each documentos as tool (tool.route)}
    <a
      class="switch-pill"
      style="--tool-tint:{tool.tint}"
      href={href(tool.route)}
      aria-current={current === tool.route ? 'page' : undefined}
    >
      <span class="mini-plate"><ToolIcon icon={tool.icon} size={16} /></span>
      {tool.label}
    </a>
  {/each}
</nav>

<style>
  .switcher {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .switch-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 5px 14px 5px 6px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text-2);
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
  }

  .switch-pill:hover {
    color: var(--text);
    border-color: var(--border-strong);
  }

  .switch-pill[aria-current='page'] {
    border-color: color-mix(in srgb, var(--tool-tint) 55%, var(--border));
    background: color-mix(in srgb, var(--tool-tint) 13%, var(--surface));
    color: color-mix(in srgb, var(--tool-tint) 72%, var(--text));
  }

  .mini-plate {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--tool-tint) 16%, var(--surface));
  }

  @media (max-width: 640px), (pointer: coarse) {
    .switch-pill {
      min-height: 44px;
    }
  }
</style>
