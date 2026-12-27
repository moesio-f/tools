<script lang="ts">
  let {
    kind,
    disabled = false,
    ariaLabel,
    onclick,
  }: {
    kind: 'before' | 'after' | 'remove';
    disabled?: boolean;
    ariaLabel: string;
    onclick: () => void;
  } = $props();

  const labels = {
    before: 'Mover para antes',
    after: 'Mover para depois',
    remove: 'Remover',
  } as const;
</script>

<button
  class="btn ghost sm"
  class:danger={kind === 'remove'}
  type="button"
  {disabled}
  aria-label={ariaLabel}
  title={labels[kind]}
  {onclick}
>
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    {#if kind === 'before'}
      <path d="M19 12H5M11 6l-6 6 6 6" />
    {:else if kind === 'after'}
      <path d="M5 12h14M13 6l6 6-6 6" />
    {:else}
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
    {/if}
  </svg>
  <span class="act-label">{labels[kind]}</span>
</button>
