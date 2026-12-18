<script lang="ts">
  import { href } from '../lib/state/router.svelte';
  import { TOOLS } from '../lib/tools';
  import ToolIcon from '../lib/ui/ToolIcon.svelte';
</script>

<section class="home">
  <h1>O que você quer fazer hoje?</h1>
  <div class="grid">
    {#each TOOLS as tool (tool.route)}
      <a class="card tool" href={href(tool.route)}>
        <span class="icon"><ToolIcon icon={tool.icon} size={28} /></span>
        <span class="label">{tool.label}</span>
        <span class="blurb">{tool.blurb}</span>
      </a>
    {/each}
  </div>
</section>

<style>
  .home {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 16px;
  }

  .tool {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 20px;
    color: var(--text);
    text-decoration: none;
    transition: border-color 0.15s ease, background 0.15s ease;
  }

  .tool:hover {
    border-color: var(--accent);
    background: var(--surface-2);
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .label {
    margin-top: 4px;
    font-size: 17px;
    font-weight: 600;
  }

  .blurb {
    font-size: 14px;
    color: var(--text-2);
  }
</style>
