<script lang="ts">
  let { steps, current }: { steps: readonly string[]; current: number } = $props();
</script>

<ol class="steps" aria-label="Etapas">
  {#each steps as label, i (label)}
    <li class:current={i === current} class:done={i < current} aria-current={i === current ? 'step' : undefined}>
      <span class="dot" aria-hidden="true">
        {#if i < current}
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        {:else}
          {i + 1}
        {/if}
      </span>
      <span class="step-label">{label}</span>
      {#if i < steps.length - 1}<span class="line" aria-hidden="true"></span>{/if}
    </li>
  {/each}
</ol>

<style>
  .steps {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .steps li {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-3);
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
  }

  .steps li:last-child .line {
    display: none;
  }

  .dot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 26px;
    height: 26px;
    border: 1px solid var(--border-strong);
    border-radius: 999px;
    background: var(--surface);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  .line {
    flex: 1;
    min-width: 18px;
    height: 1px;
    background: var(--border-strong);
  }

  .steps li.current {
    color: var(--text);
  }

  .steps li.current .dot {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--primary-text);
  }

  .steps li.done {
    color: var(--success);
  }

  .steps li.done .dot {
    border-color: color-mix(in srgb, var(--success) 45%, var(--border));
    background: var(--success-soft);
  }

  @media (max-width: 640px) {
    .steps li:not(.current) .step-label {
      display: none;
    }

    .steps {
      gap: 6px;
    }
  }
</style>
