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

<section class="tool">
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
    <button class="btn swap" type="button" onclick={swap} disabled={!output}>Trocar</button>
  </div>

  <div class="panes">
    <label class="field">
      <span>Entrada</span>
      <textarea rows="10" bind:value={input} spellcheck="false"></textarea>
    </label>
    <div class="field">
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

  .check {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: var(--text-2);
    cursor: pointer;
  }

  .swap {
    margin-left: auto;
  }

  .panes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 16px;
  }

  .field-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .field-head label {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-2);
  }

  .field textarea {
    min-height: 220px;
    font-family: var(--font-mono);
    font-size: 13px;
  }
</style>
