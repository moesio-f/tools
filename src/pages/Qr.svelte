<script lang="ts">
  import { ICONS, type QrIcon } from '../lib/qr/icons';
  import { createQr, renderQR } from '../lib/qr/render';

  let text = $state('');
  let iconId = $state('none');
  let canvas = $state<HTMLCanvasElement | null>(null);
  let error = $state('');
  let hasPreview = $state(false);
  let renderToken = 0;
  let chain = Promise.resolve();

  const selectedIcon = $derived<QrIcon | null>(ICONS.find((icon) => icon.id === iconId) ?? null);
  const trimmed = $derived(text.trim());

  $effect(() => {
    const value = trimmed;
    const icon = selectedIcon;
    const target = canvas;
    const token = ++renderToken;

    if (!target) return;
    chain = chain.then(async () => {
      if (token !== renderToken) return;
      if (value === '') {
        error = '';
        hasPreview = false;
        const ctx = target.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, target.width, target.height);
        return;
      }
      const result = createQr(value);
      if (!result.ok) {
        error = 'Texto longo demais para gerar um QR code.';
        hasPreview = false;
        return;
      }
      error = '';
      hasPreview = true;
      await renderQR(target, result.qr, { icon, scale: 8 });
    });
  });

  async function download() {
    if (!trimmed) return;
    const result = createQr(trimmed);
    if (!result.ok) return;
    const off = document.createElement('canvas');
    const total = result.qr.modules.size + 8;
    await renderQR(off, result.qr, { icon: selectedIcon, scale: 1024 / total });
    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qrcode.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }, 'image/png');
  }
</script>

<section class="tool">
  <header class="page-intro">
    <h1>QR code</h1>
    <p>Gere um QR code com ícone no centro.</p>
  </header>

  <div class="layout">
    <div class="controls">
      <label class="field">
        <span>Texto</span>
        <textarea rows="5" bind:value={text} placeholder="https://example.com"></textarea>
      </label>

      <fieldset class="icons">
        <legend>Ícone</legend>
        <label class="icon-option">
          <input type="radio" name="icon" value="none" bind:group={iconId} />
          <span>Nenhum</span>
        </label>
        {#each ICONS as icon (icon.id)}
          <label class="icon-option">
            <input type="radio" name="icon" value={icon.id} bind:group={iconId} />
            <span class="icon-preview" aria-hidden="true">{@html icon.svg}</span>
            <span>{icon.label}</span>
          </label>
        {/each}
      </fieldset>

      {#if error}
        <p class="error-box" role="alert">{error}</p>
      {/if}
    </div>

    <div class="preview-col">
      <div class="preview card" class:hidden={!hasPreview}>
        <canvas bind:this={canvas} aria-label="Pré-visualização do QR code"></canvas>
      </div>
      <button class="btn primary download" type="button" onclick={download} disabled={!hasPreview}>
        Baixar PNG
      </button>
    </div>
  </div>
</section>

<style>
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(220px, 320px);
    gap: 20px;
    align-items: start;
  }

  .controls {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .field textarea {
    min-height: 120px;
  }

  .icons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .icons legend {
    margin-bottom: 6px;
    padding: 0;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-2);
  }

  .icon-option {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 6px 10px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    background: var(--surface);
    cursor: pointer;
    font-size: 14px;
  }

  .icon-option:has(input:checked) {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .icon-option:has(input:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .icon-option input {
    accent-color: var(--accent);
  }

  .icon-preview {
    display: inline-flex;
    width: 18px;
    height: 18px;
  }

  .icon-preview :global(svg) {
    width: 100%;
    height: 100%;
    display: block;
  }

  .preview-col {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .preview {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: #ffffff;
  }

  .preview.hidden {
    display: none;
  }

  .preview canvas {
    display: block;
    width: 100%;
    height: auto;
    image-rendering: pixelated;
  }

  .download {
    width: 100%;
  }

  @media (max-width: 640px), (pointer: coarse) {
    .icon-option {
      min-height: 44px;
    }
  }

  @media (max-width: 720px) {
    .layout {
      grid-template-columns: 1fr;
    }
  }
</style>
