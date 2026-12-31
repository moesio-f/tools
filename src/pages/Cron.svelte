<script lang="ts">
  import { copy } from '../lib/clipboard';
  import { describe as describeCron, describeFields } from '../lib/cron/describe';
  import { nextRuns } from '../lib/cron/next';
  import { FIELDS, parseExpression } from '../lib/cron/parse';
  import { toastSuccess } from '../lib/state/toast.svelte';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';

  const DEFAULT_EXPR = '0 9 * * 1-5';
  const EXAMPLES = ['*/15 * * * *', '0 9 * * 1-5', '@daily', '0 0 29 2 *'] as const;

  const runFormatter = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  function initialExpr(): string {
    if (typeof window === 'undefined') return DEFAULT_EXPR;
    const query = location.hash.split('?')[1] ?? '';
    return new URLSearchParams(query).get('expr') ?? DEFAULT_EXPR;
  }

  let expr = $state(initialExpr());
  let copyError = $state('');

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
    if (ok) {
      copyError = '';
      toastSuccess('Copiado!');
    } else {
      copyError = 'Não foi possível copiar';
    }
  }

  function resetExpression() {
    expr = DEFAULT_EXPR;
    copyError = '';
  }
</script>

<section class="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 text-center">
  <header class="flex flex-col items-center gap-1.5">
    <h1 class="text-2xl font-semibold tracking-tight">Cron</h1>
    <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
      O que a expressão significa e quando ela dispara.
    </p>
  </header>

  <div class="flex w-full flex-col items-stretch gap-1">
    <input
      class="input h-auto w-full rounded-xl px-4 py-5 text-center font-mono text-[clamp(20px,4.5vw,28px)] tracking-[0.06em] shadow-sm {!parsed.ok
        ? 'border-error-500!'
        : ''}"
      type="text"
      bind:value={expr}
      spellcheck="false"
      autocomplete="off"
      aria-label="Expressão cron"
      aria-invalid={!parsed.ok || copyError ? 'true' : undefined}
      placeholder="* * * * *"
    />
    <div class="flex flex-wrap items-center justify-between gap-2">
      {#if copyError}
        <span class="text-xs text-error-600-400" role="alert">{copyError}</span>
      {:else}
        <span></span>
      {/if}
      <div class="flex flex-wrap items-center justify-end gap-2">
        <button
          class="btn btn-sm preset-tonal border border-surface-300-700 disabled:opacity-45"
          type="button"
          onclick={resetExpression}
          disabled={expr === DEFAULT_EXPR && !copyError}
          title="Restaurar a expressão padrão"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Restaurar padrão
        </button>
        <button class="btn btn-sm preset-tonal border border-surface-300-700" type="button" onclick={copyExpr}>
          Copiar expressão
        </button>
      </div>
    </div>
    {#if tokens.length === 5}
      <div class="mt-2.5 flex flex-wrap justify-center gap-x-6 gap-y-2" aria-hidden="true">
        {#each tokens as token, i (i)}
          {@const def = FIELDS[i]}
          <span class="flex flex-col items-center gap-0.5">
            <span class="font-mono text-[17px]">{token}</span>
            <span class="text-[11px] text-surface-600-400">
              {def?.label} ({def?.id === 'dow' ? '0-7' : `${def?.min}-${def?.max}`})
            </span>
          </span>
        {/each}
      </div>
    {/if}
  </div>

  {#if !parsed.ok}
    <p
      class="m-0 w-full rounded-lg border border-error-500/40 border-l-[3px] border-l-error-500 bg-error-500/10 px-3.5 py-2.5 text-left text-[13px] leading-snug text-error-700-300"
      role="alert"
    >
      {parsed.error}
    </p>
  {:else}
    <p class="m-0 text-[19px] leading-relaxed">{description}</p>

    <dl class="m-0 flex w-[min(560px,100%)] flex-col text-left">
      {#each fields as field (field.id)}
        <div class="flex items-baseline gap-3 border-b border-surface-300-700 py-2">
          <dt class="w-[118px] flex-none text-[11px] font-semibold tracking-[0.1em] text-surface-600-400 uppercase">
            {field.label}
          </dt>
          <dd class="m-0 text-sm">{field.phrase}</dd>
        </div>
      {/each}
    </dl>

    <div class="flex flex-col items-center gap-2.5">
      <span class="text-[11px] font-semibold tracking-[0.1em] text-surface-600-400 uppercase">
        Próximos disparos
      </span>
      {#if runs.length === 0}
        <p class="m-0 text-xs text-surface-600-400">
          Nenhum disparo encontrado nos próximos 5 anos.
        </p>
      {:else}
        <ul class="m-0 flex list-none flex-col gap-1.5 p-0">
          {#each runs as run (run.getTime())}
            <li class="font-mono text-[15px] text-surface-600-400">{runFormatter.format(run)}</li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}

  <div class="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1">
    <span class="text-[11px] font-semibold tracking-[0.1em] text-surface-600-400 uppercase">
      Exemplos
    </span>
    {#each EXAMPLES as example (example)}
      <button
        class="min-h-11 cursor-pointer border-0 bg-transparent px-0.5 py-1 font-mono text-[13px] text-primary-600-400 hover:underline sm:min-h-8 [@media(pointer:coarse)]:min-h-11"
        type="button"
        onclick={() => (expr = example)}
      >
        {example}
      </button>
    {/each}
  </div>
</section>
