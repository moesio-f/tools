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

<section class="tool narrow">
  <header class="page-intro">
    <h1>QR code</h1>
    <p>Gere um QR code com ícone no centro.</p>
  </header>

  <div class="layout">
    <div class="text-block card panel-block">
      <label class="field">
        <span>Texto</span>
        <textarea rows="5" bind:value={text} placeholder="https://example.com"></textarea>
      </label>
      {#if error}
        <p class="error-box" role="alert">{error}</p>
      {/if}
    </div>

    <div class="preview-col" class:no-preview={!hasPreview}>
      <div class="preview card" class:hidden={!hasPreview && !!error}>
        <canvas bind:this={canvas} aria-label="Pré-visualização do QR code"></canvas>
      </div>
      <button class="btn primary download" type="button" onclick={download} disabled={!hasPreview}>
        Baixar PNG
      </button>
    </div>

    <fieldset class="icons card panel-block">
      <legend>Ícone central</legend>
      <div class="icons-grid">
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
      </div>
    </fieldset>
  </div>
</section>

<style>
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    grid-template-areas:
      'text preview'
      'icons preview';
    gap: 16px;
    align-items: start;
  }

  .panel-block {
    padding: 18px;
  }

  .text-block {
    grid-area: text;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .text-block textarea {
    min-height: 112px;
    background: var(--surface-2);
  }

  .icons {
    grid-area: icons;
    margin: 0;
    border-style: solid;
  }

  .icons legend {
    float: left;
    width: 100%;
    margin-bottom: 12px;
    padding: 0;
    font-size: 11px;
    font-weight: 650;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  .icons-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
    gap: 8px;
    clear: both;
  }

  .icon-option {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    padding: 8px 12px;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface);
    cursor: pointer;
    font-size: 14px;
    font-weight: 550;
    transition: border-color 0.16s ease, background-color 0.16s ease;
  }

  .icon-option:hover {
    border-color: var(--border-strong);
  }

  .icon-option:has(input:checked) {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
    box-shadow: 0 0 0 1px var(--accent);
  }

  .icon-option:has(input:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .icon-option input {
    flex: none;
    accent-color: var(--accent);
  }

  .icon-preview {
    display: inline-flex;
    flex: none;
    width: 20px;
    height: 20px;
  }

  .icon-preview :global(svg) {
    width: 100%;
    height: 100%;
    display: block;
  }

  .preview-col {
    grid-area: preview;
    position: sticky;
    top: 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .preview {
    padding: 14px;
    background-color: #ffffff;
    background-image:
      linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
      linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
      linear-gradient(-45deg, transparent 75%, #f0f0f0 75%);
    background-size: 16px 16px;
    background-position: 0 0, 0 8px, 8px -8px, -8px 0;
    box-shadow: var(--shadow-md);
  }

  .preview.hidden {
    display: none;
  }

  .preview canvas {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 1;
    image-rendering: pixelated;
  }

  .download {
    width: 100%;
    min-height: 48px;
  }

  @media (max-width: 767px) {
    .layout {
      grid-template-columns: 1fr;
      grid-template-areas:
        'text'
        'preview'
        'icons';
      padding-bottom: 76px;
    }

    .preview-col {
      position: static;
    }

    .preview-col.no-preview .download {
      display: none;
    }

    .download {
      position: fixed;
      right: 16px;
      bottom: calc(var(--nav-h) + env(safe-area-inset-bottom) + 10px);
      left: 16px;
      z-index: var(--z-bar);
      min-height: 54px;
      box-shadow: var(--shadow-md);
    }
  }
</style>
