<script lang="ts">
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

  let cancelButton = $state<HTMLButtonElement | null>(null);
  let dialog = $state<HTMLDivElement | null>(null);
  const titleId = `confirm-title-${Math.random().toString(36).slice(2)}`;

  $effect(() => {
    cancelButton?.focus();
  });

  function onWindowKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      oncancel();
    }
  }

  function onDialogKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !dialog) return;
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<div class="modal-backdrop">
  <button class="backdrop" type="button" tabindex="-1" aria-label={cancelLabel} onclick={oncancel}></button>
  <div
    class="modal card"
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    tabindex="-1"
    bind:this={dialog}
    onkeydown={onDialogKeydown}
  >
    <div class="modal-head">
      <span class="warn-plate" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4M12 17h.01" />
        </svg>
      </span>
      <h2 id={titleId}>{title}</h2>
    </div>
    <p>{message}</p>
    <div class="actions">
      <button class="btn" type="button" bind:this={cancelButton} onclick={oncancel}>
        {cancelLabel}
      </button>
      <button class="btn primary" type="button" onclick={onconfirm}>{confirmLabel}</button>
    </div>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--z-dialog);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }

  .backdrop {
    position: absolute;
    inset: 0;
    border: 0;
    background: rgb(0 0 0 / 0.45);
    backdrop-filter: blur(2px);
    cursor: default;
  }

  .modal {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    max-width: 420px;
    padding: 22px;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
  }

  .modal-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .warn-plate {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 42px;
    height: 42px;
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    color: var(--warning);
  }

  .modal h2 {
    font-size: 18px;
  }

  .modal p {
    margin: 0;
    color: var(--text-2);
    font-size: 14px;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
  }

  @media (max-width: 767px) {
    .modal-backdrop {
      align-items: flex-end;
      padding: 0;
    }

    .modal {
      max-width: none;
      padding: 22px 20px calc(20px + env(safe-area-inset-bottom));
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    }

    .actions .btn {
      flex: 1;
      min-height: 50px;
    }
  }
</style>
