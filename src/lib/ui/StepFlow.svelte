<script lang="ts">
  import Check from '@lucide/svelte/icons/check';

  let { steps, current }: { steps: readonly string[]; current: number } = $props();
</script>

<ol class="flex items-center gap-2" aria-label="Etapas">
  {#each steps as label, i (label)}
    <li class="flex items-center gap-2 {i < steps.length - 1 ? 'flex-1' : ''}">
      <span
        class="inline-flex size-6 flex-none items-center justify-center rounded-full border text-xs font-medium tabular-nums {i ===
        current
          ? 'border-transparent bg-surface-950-50 text-surface-50-950'
          : i < current
            ? 'border-transparent bg-surface-200-800 text-surface-600-400'
            : 'border-surface-300-700 text-surface-600-400'}"
        aria-hidden="true"
      >
        {#if i < current}
          <Check size={13} />
        {:else}
          {i + 1}
        {/if}
      </span>
      <span
        class="text-sm whitespace-nowrap {i === current
          ? 'font-medium text-surface-950-50'
          : 'text-surface-600-400'} {i === current ? '' : 'max-sm:hidden'}"
        aria-current={i === current ? 'step' : undefined}
      >
        {label}
      </span>
      {#if i < steps.length - 1}
        <span class="mx-1 h-px flex-1 bg-surface-300-700" aria-hidden="true"></span>
      {/if}
    </li>
  {/each}
</ol>
