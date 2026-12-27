<script lang="ts">
  import { href } from '../lib/state/router.svelte';
  import { GROUPS, TOOLS } from '../lib/tools';
  import ToolIcon from '../lib/ui/ToolIcon.svelte';
</script>

<section class="home">
  <header class="home-head">
    <h1 class="home-heading">O que você quer fazer?</h1>
    <p>Tudo roda no seu navegador.</p>
  </header>

  {#each GROUPS as group (group.id)}
    <section class="home-group" aria-label={group.label}>
      <h2 class="group-label group-heading">{group.label}</h2>
      <div class="grid" class:pair={group.id === 'texto'}>
        {#each TOOLS.filter((tool) => tool.group === group.id) as tool, i (tool.route)}
          <a
            class="card tool-card"
            class:featured={group.id === 'documentos' && i === 0}
            style="--tool-tint:{tool.tint}"
            href={href(tool.route)}
          >
            <span class="icon-plate" class:lg={group.id === 'documentos' && i === 0}>
              <ToolIcon icon={tool.icon} size={24} />
            </span>
            <span class="card-text">
              <span class="label">{tool.label}</span>
              <span class="blurb">{tool.blurb}</span>
            </span>
            <span class="arrow" aria-hidden="true">›</span>
          </a>
        {/each}
      </div>
    </section>
  {/each}
</section>

<style>
  .home {
    display: flex;
    flex-direction: column;
    gap: 32px;
    max-width: 1180px;
    margin: 0 auto;
  }

  .home-head {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 36px 32px;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background:
      radial-gradient(420px 220px at 85% -10%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 70%),
      var(--surface);
    box-shadow: var(--shadow-sm);
  }

  .home-head p {
    margin: 0;
    font-size: 15px;
    color: var(--text-2);
  }

  .home-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .group-heading {
    font-size: 12px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .grid.pair {
    grid-template-columns: repeat(2, 1fr);
  }

  .tool-card {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 22px;
    color: var(--text);
    text-decoration: none;
    transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  }

  .tool-card:hover,
  .tool-card:focus-visible {
    transform: translateY(-3px);
    border-color: color-mix(in srgb, var(--tool-tint) 55%, var(--border));
    box-shadow: var(--shadow-md);
  }

  .tool-card.featured {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    padding: 26px 28px;
  }

  .card-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .tool-card.featured .card-text {
    flex: 1;
  }

  .label {
    font-size: 1.0625rem;
    font-weight: 650;
    letter-spacing: -0.01em;
  }

  .tool-card.featured .label {
    font-size: 1.25rem;
  }

  .blurb {
    font-size: 14px;
    color: var(--text-2);
  }

  .arrow {
    margin-left: auto;
    align-self: center;
    font-size: 22px;
    line-height: 1;
    color: var(--text-3);
    transition: transform 0.18s ease, color 0.18s ease;
  }

  .tool-card:not(.featured) .arrow {
    display: none;
  }

  .tool-card:hover .arrow,
  .tool-card:focus-visible .arrow {
    transform: translateX(4px);
    color: color-mix(in srgb, var(--tool-tint) 75%, var(--text));
  }

  @media (max-width: 900px) {
    .grid,
    .grid.pair {
      grid-template-columns: 1fr 1fr;
    }

    .tool-card.featured {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 640px) {
    .home {
      gap: 24px;
    }

    .home-head {
      padding: 24px 20px;
    }

    .grid,
    .grid.pair {
      grid-template-columns: 1fr;
    }

    .tool-card,
    .tool-card.featured {
      flex-direction: row;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
    }

    .tool-card .icon-plate {
      width: 44px;
      height: 44px;
    }

    .tool-card .label {
      font-size: 1rem;
    }

    .tool-card.featured .label {
      font-size: 1rem;
    }

    .tool-card .arrow {
      display: block;
    }

    .tool-card:hover,
    .tool-card:focus-visible {
      transform: none;
    }
  }
</style>
