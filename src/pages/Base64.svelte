<script lang="ts">
  import { decode, encode } from '../lib/base64/codec';
  import { copy } from '../lib/clipboard';
  import { toastSuccess } from '../lib/state/toast.svelte';
  import GroupSwitcher from '../lib/ui/GroupSwitcher.svelte';
  import Segmented from '../lib/ui/Segmented.svelte';
  import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down';
  import Eraser from '@lucide/svelte/icons/eraser';

  let input = $state('');
  let direction = $state<'encode' | 'decode'>('encode');
  let urlSafe = $state(false);
  let copyError = $state('');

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
    if (ok) {
      copyError = '';
      toastSuccess('Copiado!');
    } else {
      copyError = 'Não foi possível copiar';
    }
  }

  function clearAll() {
    input = '';
    copyError = '';
  }
</script>

<section class="mx-auto flex w-full max-w-[920px] flex-col gap-5">
  <header class="flex flex-wrap items-start justify-between gap-3">
    <div class="flex flex-col gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">Base64</h1>
      <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
        Codifique e decodifique texto em Base64.
      </p>
    </div>
    {#if input !== '' || copyError}
      <button
        class="btn btn-sm preset-tonal border border-surface-300-700"
        type="button"
        onclick={clearAll}
        title="Limpar campos"
      >
        <Eraser size={14} aria-hidden="true" />
        Limpar
      </button>
    {/if}
  </header>

  <GroupSwitcher current="base64" />

  <div class="flex flex-wrap items-center gap-3">
    <Segmented
      options={[
        { value: 'encode', label: 'Codificar' },
        { value: 'decode', label: 'Decodificar' },
      ]}
      value={direction}
      ariaLabel="Direção"
      onchange={(next) => (direction = next as 'encode' | 'decode')}
    />
    <label
      class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-surface-600-400 has-[:checked]:text-surface-950-50"
    >
      <input class="accent-primary-500" type="checkbox" bind:checked={urlSafe} />
      URL-safe
    </label>
  </div>

  <div class="relative grid gap-4 md:grid-cols-2 max-md:gap-7">
    <label
      class="card preset-filled-surface-50-950 flex h-full flex-col overflow-hidden rounded-xl border border-surface-300-700 shadow-sm transition focus-within:border-primary-500 focus-within:ring-[3px] focus-within:ring-primary-500/25"
    >
      <span
        class="flex h-12 flex-none items-center justify-between gap-2 border-b border-surface-300-700 bg-surface-100-900 px-4 text-sm font-medium text-surface-600-400"
      >
        Entrada
      </span>
      <textarea
        class="block min-h-[240px] w-full flex-1 resize-none rounded-none border-0 bg-transparent p-4 font-mono text-sm leading-relaxed max-sm:text-base [@media(pointer:coarse)]:text-base max-md:min-h-[180px]"
        rows="10"
        bind:value={input}
        spellcheck="false"
      ></textarea>
    </label>

    <button
      class="btn btn-icon preset-filled-surface-950-50 absolute top-1/2 left-1/2 z-[3] size-[52px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface-50-950 shadow-sm transition hover:scale-105 disabled:opacity-45 max-md:top-auto max-md:bottom-auto"
      type="button"
      onclick={swap}
      disabled={!output}
      aria-label="Trocar"
      title="Trocar"
    >
      <ArrowUpDown size={20} aria-hidden="true" class="max-md:rotate-90" />
    </button>

    <div
      class="card preset-filled-surface-50-950 flex h-full flex-col overflow-hidden rounded-xl border border-surface-300-700 shadow-sm transition focus-within:border-primary-500 focus-within:ring-[3px] focus-within:ring-primary-500/25"
    >
      <div
        class="flex h-12 flex-none items-center justify-between gap-2 border-b border-surface-300-700 bg-surface-100-900 px-4"
      >
        <label
          for="base64-output"
          class="text-sm font-medium text-surface-600-400"
        >
          Saída
        </label>
        <button
          class="btn preset-filled-surface-950-50 btn-sm"
          type="button"
          onclick={copyOutput}
          disabled={!output}
        >
          Copiar
        </button>
      </div>
      <textarea
        id="base64-output"
        class="block min-h-[240px] w-full flex-1 resize-none rounded-none border-0 bg-transparent p-4 font-mono text-sm leading-relaxed max-sm:text-base [@media(pointer:coarse)]:text-base max-md:min-h-[180px]"
        rows="10"
        readonly
        value={output}
        aria-invalid={error || copyError ? 'true' : undefined}
        spellcheck="false"
      ></textarea>
      {#if error}
        <span class="block px-4 pb-3 text-xs text-error-600-400" role="alert">{error}</span>
      {:else if copyError}
        <span class="block px-4 pb-3 text-xs text-error-600-400" role="alert">{copyError}</span>
      {/if}
    </div>
  </div>
</section>
