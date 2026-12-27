<script lang="ts">
  import { decode, encode } from '../lib/base64/codec';
  import { copy } from '../lib/clipboard';

  let input = $state('');
  let direction = $state<'encode' | 'decode'>('encode');
  let urlSafe = $state(false);
  let copyStatus = $state('');
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const result = $derived(direction === 'encode' ? encode(input, { urlSafe }) : decode(input, { urlSafe }));
  const output = $derived(result.ok ? result.value : '');
  const error = $derived(result.ok ? '' : result.error);

  function swap() {
    if (!output) return;
    input = output;
  }

  async function copyOutput() {
    if (!output) return;
    const ok = await copy(output);
    copyStatus = ok ? 'Copiado!' : 'Não foi possível copiar';
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copyStatus = ''), 2000);
  }
</script>

<section class="tool narrow">
  <header class="page-intro">
    <h1>Base64</h1>
    <p>Codifique e decodifique texto em Base64.</p>
  </header>

  <div class="controls">
    <div class="segmented" role="group" aria-label="Direção">
      <button
        class="segment"
        type="button"
        aria-pressed={direction === 'encode'}
        onclick={() => (direction = 'encode')}
      >
        Codificar
      </button>
      <button
        class="segment"
        type="button"
        aria-pressed={direction === 'decode'}
        onclick={() => (direction = 'decode')}
      >
        Decodificar
      </button>
    </div>
    <label class="check">
      <input type="checkbox" bind:checked={urlSafe} />
      URL-safe
    </label>
  </div>

  <div class="panes">
    <label class="field pane">
      <span>Entrada</span>
      <textarea rows="10" bind:value={input} spellcheck="false"></textarea>
    </label>

    <button
      class="swap-fab"
      type="button"
      onclick={swap}
      disabled={!output}
      aria-label="Trocar"
      title="Trocar"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M7 4v13M7 4L3.5 7.5M7 4l3.5 3.5M17 20V7M17 20l3.5-3.5M17 20l-3.5-3.5" />
      </svg>
    </button>

    <div class="field pane">
      <div class="field-head">
        <label for="base64-output">Saída</label>
        <button
          class="btn primary"
          type="button"
          onclick={copyOutput}
          disabled={!output}
          aria-live="polite"
        >
          {copyStatus || 'Copiar'}
        </button>
      </div>
      <textarea
        id="base64-output"
        rows="10"
        readonly
        value={output}
        aria-invalid={error ? 'true' : undefined}
        spellcheck="false"
      ></textarea>
      {#if error}
        <span class="error" role="alert">{error}</span>
      {/if}
    </div>
  </div>
</section>

<style>
  .controls {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .controls .segmented {
    padding: 5px;
  }

  .controls .segment {
    min-height: 44px;
    padding-inline: 22px;
    font-size: 15px;
  }

  .check {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 8px 16px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface);
    font-size: 14px;
    font-weight: 550;
    color: var(--text-2);
    cursor: pointer;
    transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
  }

  .check:hover {
    border-color: var(--border-strong);
    color: var(--text);
  }

  .check:has(input:checked) {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .check:has(input:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .check input {
    accent-color: var(--accent);
  }

  .panes {
    position: relative;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .pane {
    gap: 0;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .pane:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
  }

  .pane > span,
  .field-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--surface-2);
  }

  .field-head label {
    font-size: 11px;
    font-weight: 650;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  .pane textarea {
    min-height: 240px;
    padding: 14px 16px;
    border: 0;
    border-radius: 0;
    background: transparent;
    font-family: var(--font-mono);
    font-size: 13px;
    line-height: 1.6;
  }

  .pane textarea:focus {
    outline: none;
    box-shadow: none;
    border-color: transparent;
  }

  .pane .error {
    padding: 0 16px 12px;
  }

  .swap-fab {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border: 2px solid var(--surface);
    border-radius: 999px;
    background: var(--primary);
    color: var(--primary-text);
    box-shadow: var(--shadow-md);
    cursor: pointer;
    transform: translate(-50%, -50%);
    transition: transform 0.16s ease, opacity 0.16s ease;
  }

  .swap-fab:hover:not(:disabled) {
    transform: translate(-50%, -50%) scale(1.07);
  }

  .swap-fab:active:not(:disabled) {
    transform: translate(-50%, -50%) scale(0.97);
  }

  .swap-fab:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (max-width: 720px) {
    .panes {
      grid-template-columns: 1fr;
      gap: 28px;
    }

    .pane textarea {
      min-height: 180px;
    }
  }
</style>
