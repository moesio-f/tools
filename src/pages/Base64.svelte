<script lang="ts">
  import { decode, encode } from '../lib/base64/codec';
  import { copy } from '../lib/clipboard';

  let input = $state('');
  let direction = $state<'encode' | 'decode'>('encode');
  let urlSafe = $state(false);
  let toast = $state('');
  let toastTimer: ReturnType<typeof setTimeout> | undefined;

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
    toast = ok ? 'Copiado!' : 'Não foi possível copiar';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ''), 2000);
  }
</script>

<section class="tool">
  <header class="intro">
    <h1>Base64</h1>
    <p>Codifique e decodifique texto direto no navegador.</p>
  </header>

  <div class="controls">
    <div class="segmented" role="group" aria-label="Direção">
      <button
        class="btn"
        class:primary={direction === 'encode'}
        aria-pressed={direction === 'encode'}
        onclick={() => (direction = 'encode')}
      >
        Codificar
      </button>
      <button
        class="btn"
        class:primary={direction === 'decode'}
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
    <button class="btn" onclick={swap} disabled={!output}>Trocar</button>
  </div>

  <div class="panes">
    <label class="field">
      <span>Entrada</span>
      <textarea rows="10" bind:value={input} spellcheck="false"></textarea>
    </label>
    <label class="field">
      <span>Saída</span>
      <textarea
        rows="10"
        readonly
        value={output}
        aria-invalid={error ? 'true' : undefined}
        spellcheck="false"
      ></textarea>
      {#if error}
        <span class="error" role="alert">{error}</span>
      {/if}
    </label>
  </div>

  <div class="actions">
    <button class="btn primary" onclick={copyOutput} disabled={!output}>Copiar</button>
  </div>

  {#if toast}
    <div class="toast" role="status">{toast}</div>
  {/if}
</section>

<style>
  .tool {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .intro p {
    margin: 6px 0 0;
    color: var(--text-2);
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .segmented {
    display: inline-flex;
    gap: 4px;
  }

  .check {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: var(--text-2);
  }

  .panes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 16px;
  }

  .field textarea {
    min-height: 220px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 13px;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
  }

  .toast {
    position: fixed;
    left: 50%;
    bottom: 24px;
    transform: translateX(-50%);
    padding: 10px 16px;
    border-radius: var(--radius-sm);
    background: var(--text);
    color: var(--bg);
    font-size: 14px;
    font-weight: 500;
  }
</style>
