<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Trash from '@lucide/svelte/icons/trash';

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

  const icons = { before: ArrowLeft, after: ArrowRight, remove: Trash };
  const Icon = $derived(icons[kind]);
</script>

<button
  class="btn btn-sm min-h-11 text-surface-600-400 hover:bg-surface-200-800 hover:text-surface-950-50 sm:min-h-8 [@media(pointer:coarse)]:min-h-11 {kind ===
  'remove'
    ? 'text-error-600-400 hover:bg-error-500/10 hover:text-error-600-400'
    : ''}"
  type="button"
  {disabled}
  aria-label={ariaLabel}
  title={labels[kind]}
  {onclick}
>
  <Icon size={14} aria-hidden="true" />
  <span class="max-md:hidden [@media(pointer:coarse)]:hidden">{labels[kind]}</span>
</button>
