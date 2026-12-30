<script lang="ts">
  import { copy } from '../lib/clipboard';
  import { describe as describeCron, describeFields } from '../lib/cron/describe';
  import { nextRuns } from '../lib/cron/next';
  import { FIELDS, parseExpression } from '../lib/cron/parse';

  const EXAMPLES = ['*/15 * * * *', '0 9 * * 1-5', '@daily', '0 0 29 2 *'] as const;

  const runFormatter = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  function initialExpr(): string {
    if (typeof window === 'undefined') return '0 9 * * 1-5';
    const query = location.hash.split('?')[1] ?? '';
    return new URLSearchParams(query).get('expr') ?? '0 9 * * 1-5';
  }

  let expr = $state(initialExpr());
  let copyStatus = $state('');
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const parsed = $derived(parseExpression(expr));
  const description = $derived(
    parsed.ok ? describeCron(parsed.sets, parsed.restricted, parsed.alias) : '',
  );
  const runs = $derived(parsed.ok ? nextRuns(parsed.sets, parsed.restricted, new Date(), 5) : []);
  const fields = $derived(parsed.ok ? describeFields(parsed.sets, parsed.restricted) : []);
  const tokens = $derived(expr.trim() === '' ? [] : expr.trim().split(/\s+/));

  $effect(() => {
    history.replaceState(history.state, '', `#/cron?expr=${encodeURIComponent(expr)}`);
  });

  async function copyExpr() {
    if (!expr) return;
    const ok = await copy(expr);
    copyStatus = ok ? 'Copiado!' : 'Não foi possível copiar';
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copyStatus = ''), 2000);
  }
</script>

<section class="tool cron-tool">
  <header class="page-intro">
    <h1>Cron</h1>
    <p>O que a expressão significa e quando ela dispara.</p>
  </header>

  <div class="expr-block">
    <input
      class="expr-input"
      type="text"
      bind:value={expr}
      spellcheck="false"
      autocomplete="off"
      aria-label="Expressão cron"
      aria-invalid={!parsed.ok ? 'true' : undefined}
      placeholder="* * * * *"
    />
    <div class="expr-actions">
      <button class="btn ghost sm" type="button" onclick={copyExpr} aria-live="polite">
        {copyStatus || 'Copiar expressão'}
      </button>
    </div>
    {#if tokens.length === 5}
      <div class="segments" aria-hidden="true">
        {#each tokens as token, i (i)}
          {@const def = FIELDS[i]}
          <span class="segment">
            <span class="token">{token}</span>
            <span class="seg-label">{def?.label} ({def?.id === 'dow' ? '0-7' : `${def?.min}-${def?.max}`})</span>
          </span>
        {/each}
      </div>
    {/if}
  </div>

  {#if !parsed.ok}
    <p class="error-box" role="alert">{parsed.error}</p>
  {:else}
    <p class="description">{description}</p>

    <dl class="fields">
      {#each fields as field (field.id)}
        <div class="field-row">
          <dt>{field.label}</dt>
          <dd>{field.phrase}</dd>
        </div>
      {/each}
    </dl>

    <div class="runs">
      <span class="section-label">Próximos disparos</span>
      {#if runs.length === 0}
        <p class="hint">Nenhum disparo encontrado nos próximos 5 anos.</p>
      {:else}
        <ul>
          {#each runs as run (run.getTime())}
            <li>{runFormatter.format(run)}</li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}

  <div class="examples">
    <span class="section-label">Exemplos</span>
    {#each EXAMPLES as example (example)}
      <button class="example" type="button" onclick={() => (expr = example)}>{example}</button>
    {/each}
  </div>
</section>

<style>
  .cron-tool {
    align-items: center;
    text-align: center;
    max-width: 760px;
  }

  .cron-tool .page-intro {
    align-items: center;
  }

  .expr-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    width: 100%;
  }

  .expr-input {
    width: 100%;
    padding: 20px 16px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    color: var(--text);
    font-family: var(--font-mono);
    font-size: clamp(20px, 4.5vw, 28px);
    letter-spacing: 0.06em;
    text-align: center;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .expr-input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
  }

  .expr-input[aria-invalid='true'] {
    border-color: var(--error);
  }

  .expr-actions {
    display: flex;
    justify-content: flex-end;
  }

  .description {
    margin: 0;
    font-size: 19px;
    line-height: 1.5;
    color: var(--text);
  }

  .runs {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .runs ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .runs li {
    font-family: var(--font-mono);
    font-size: 15px;
    color: var(--text-2);
  }

  .segments {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 24px;
    margin-top: 10px;
  }

  .segment {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  .token {
    font-family: var(--font-mono);
    font-size: 17px;
    color: var(--text);
  }

  .seg-label {
    font-size: 11px;
    color: var(--text-3);
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: min(560px, 100%);
    margin: 0;
    text-align: left;
  }

  .field-row {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .field-row dt {
    flex: none;
    width: 118px;
    font-size: 11px;
    font-weight: 650;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  .field-row dd {
    margin: 0;
    font-size: 15px;
    color: var(--text);
  }

  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 4px 14px;
  }

  .example {
    min-height: 32px;
    padding: 4px 2px;
    border: 0;
    background: transparent;
    color: var(--accent);
    font-family: var(--font-mono);
    font-size: 13px;
    cursor: pointer;
  }

  .example:hover {
    text-decoration: underline;
  }
</style>
