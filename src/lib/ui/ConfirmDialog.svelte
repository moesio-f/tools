<script lang="ts">
  import { Dialog, Portal } from '@skeletonlabs/skeleton-svelte';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';

  let {
    title,
    message,
    confirmLabel = 'Continuar',
    cancelLabel = 'Cancelar',
    onconfirm,
    oncancel,
  }: {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onconfirm: () => void;
    oncancel: () => void;
  } = $props();
</script>

<Dialog
  open
  onOpenChange={(details) => {
    if (!details.open) oncancel();
  }}
>
  <Portal>
    <Dialog.Backdrop class="fixed inset-0 z-50 bg-surface-950/60" />
    <Dialog.Positioner
      class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <Dialog.Content
        class="relative w-full max-w-[420px] rounded-t-xl border border-surface-300-700 bg-surface-50-950 p-6 text-surface-950-50 shadow-xl sm:rounded-xl"
      >
        <div class="mb-3 flex items-center gap-3">
          <span
            class="preset-tonal-warning inline-flex size-10 flex-none items-center justify-center rounded-lg"
            aria-hidden="true"
          >
            <TriangleAlert size={20} />
          </span>
          <Dialog.Title class="text-lg leading-none font-semibold tracking-tight">{title}</Dialog.Title>
        </div>
        <Dialog.Description class="mb-3 text-sm text-surface-600-400">
          {message}
        </Dialog.Description>
        <div class="flex flex-wrap justify-end gap-2.5">
          <button
            class="btn preset-tonal border border-surface-300-700 min-h-[50px] flex-1 sm:min-h-10 sm:flex-none"
            type="button"
            onclick={oncancel}
          >
            {cancelLabel}
          </button>
          <button
            class="btn preset-filled-surface-950-50 min-h-[50px] flex-1 sm:min-h-10 sm:flex-none"
            type="button"
            onclick={onconfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Positioner>
  </Portal>
</Dialog>
