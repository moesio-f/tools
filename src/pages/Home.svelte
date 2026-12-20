<script lang="ts">
  import { href } from '../lib/state/router.svelte';
  import { TOOLS } from '../lib/tools';
  import ToolIcon from '../lib/ui/ToolIcon.svelte';
</script>

<section class="home">
  <header class="home-head">
    <h1 class="home-heading">O que você quer fazer?</h1>
    <p>Tudo roda no seu navegador.</p>
  </header>

  <div class="grid">
    {#each TOOLS as tool (tool.route)}
      <a class="card tool-card" href={href(tool.route)}>
        <span class="icon"><ToolIcon icon={tool.icon} size={24} /></span>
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
    gap: 24px;
  }

  .home-head {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .home-head p {
    margin: 0;
    font-size: 14px;
    color: var(--text-2);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
  }

  .tool-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 20px;
    color: var(--text);
    text-decoration: none;
    transition: border-color 0.15s ease;
  }

  .tool-card:hover,
  .tool-card:focus-visible {
    border-color: var(--accent);
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    color: var(--accent);
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .tool-card:hover .icon,
  .tool-card:focus-visible .icon {
    background: var(--accent);
    color: var(--accent-text);
  }

  .label {
    margin-top: 4px;
    font-size: 1.0625rem;
    font-weight: 600;
  }

  .blurb {
    font-size: 14px;
    color: var(--text-2);
  }

  @media (prefers-reduced-motion: reduce) {
    .tool-card,
    .icon {
      transition: none;
    }
  }
</style>
