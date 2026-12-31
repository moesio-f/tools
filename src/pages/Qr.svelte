<script lang="ts">
  import { ICONS, type QrIcon } from '../lib/qr/icons';
  import {
    DEFAULT_MARGIN,
    createQr,
    renderQR,
    type CornerStyle,
    type ModuleShape,
  } from '../lib/qr/render';
  import { toastSuccess } from '../lib/state/toast.svelte';
  import GroupSwitcher from '../lib/ui/GroupSwitcher.svelte';
  import Segmented from '../lib/ui/Segmented.svelte';

  const SIZE_OPTIONS = [
    { value: '256', label: '256' },
    { value: '512', label: '512' },
    { value: '1024', label: '1024' },
    { value: '2048', label: '2048' },
  ] as const;
  const SHAPE_OPTIONS = [
    { value: 'square', label: 'Quadrado' },
    { value: 'rounded', label: 'Arredondado' },
  ] as const;
  const CORNER_OPTIONS = [
    { value: 'square', label: 'Retos' },
    { value: 'rounded', label: 'Arredondados' },
  ] as const;
  const PREVIEW_SIZE = 1024;

  let text = $state('');
  let iconId = $state('none');
  let exportSize = $state(1024);
  let margin = $state(DEFAULT_MARGIN);
  let shape = $state<ModuleShape>('square');
  let corners = $state<CornerStyle>('square');
  let canvas = $state<HTMLCanvasElement | null>(null);
  let error = $state('');
  let hasPreview = $state(false);
  let renderToken = 0;
  let chain = Promise.resolve();

  const selectedIcon = $derived<QrIcon | null>(ICONS.find((icon) => icon.id === iconId) ?? null);
  const trimmed = $derived(text.trim());
  const marginLabel = $derived(`${margin} ${margin === 1 ? 'módulo' : 'módulos'}`);

  $effect(() => {
    const value = trimmed;
    const icon = selectedIcon;
    const target = canvas;
    const previewMargin = margin;
    const previewShape = shape;
    const previewCorners = corners;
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
      await renderQR(target, result.qr, {
        icon,
        size: PREVIEW_SIZE,
        margin: previewMargin,
        shape: previewShape,
        corners: previewCorners,
      });
    });
  });

  async function download() {
    if (!trimmed) return;
    const result = createQr(trimmed);
    if (!result.ok) return;
    const off = document.createElement('canvas');
    await renderQR(off, result.qr, {
      icon: selectedIcon,
      size: exportSize,
      margin,
      shape,
      corners,
    });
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
      toastSuccess('QR code baixado!');
    }, 'image/png');
  }
</script>

<section class="mx-auto flex w-full max-w-[920px] flex-col gap-5">
  <header class="flex flex-col gap-1.5">
    <h1 class="text-2xl font-semibold tracking-tight">QR code</h1>
    <p class="m-0 max-w-[70ch] text-sm text-surface-600-400">
      Gere um QR code com ícone no centro.
    </p>
  </header>

  <GroupSwitcher current="qr" />

  <div class="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_320px] {hasPreview
    ? 'max-md:pb-[var(--mobile-action-reserve)]'
    : ''}">
    <div class="card preset-filled-surface-50-950 flex flex-col gap-3 rounded-xl border border-surface-300-700 p-[18px] shadow-sm">
      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-surface-950-50">
          Texto
        </span>
        <textarea
          class="textarea min-h-[112px] w-full bg-surface-100-900 font-mono"
          rows="5"
          bind:value={text}
          placeholder="https://example.com"
        ></textarea>
      </label>
      {#if error}
        <p
          class="m-0 rounded-[10px] border border-error-500/40 border-l-[3px] border-l-error-500 bg-error-500/10 px-3.5 py-2.5 text-[13px] leading-snug text-error-700-300"
          role="alert"
        >
          {error}
        </p>
      {/if}
    </div>

    <div class="flex flex-col gap-3 md:sticky md:top-6 md:col-start-2 md:row-span-3">
      <div
        class="card p-3.5 shadow-sm {!hasPreview && error ? 'hidden' : ''}"
        style="background-color:#ffffff;background-image:linear-gradient(45deg,#f0f0f0 25%,transparent 25%),linear-gradient(-45deg,#f0f0f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#f0f0f0 75%),linear-gradient(-45deg,transparent 75%,#f0f0f0 75%);background-size:16px 16px;background-position:0 0,0 8px,8px -8px,-8px 0"
      >
        <canvas
          class="block aspect-square h-auto w-full"
          bind:this={canvas}
          aria-label="Pré-visualização do QR code"
        ></canvas>
      </div>
      <button
        class="btn preset-filled-surface-950-50 w-full min-h-12 max-md:fixed max-md:right-4 max-md:bottom-[var(--mobile-action-bottom)] max-md:left-4 max-md:z-30 max-md:min-h-[54px] max-md:w-auto max-md:shadow-sm {!hasPreview
          ? 'max-md:hidden'
          : ''}"
        type="button"
        onclick={download}
        disabled={!hasPreview}
      >
        Baixar PNG
      </button>
    </div>

    <fieldset class="card preset-filled-surface-50-950 m-0 rounded-xl border border-surface-300-700 p-[18px] shadow-sm">
      <legend class="float-left mb-3 w-full px-0 text-sm font-medium text-surface-950-50">
        Aparência
      </legend>
      <div class="clear-both flex flex-col gap-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-surface-600-400">Tamanho da imagem (px)</span>
            <Segmented
              options={SIZE_OPTIONS}
              value={String(exportSize)}
              ariaLabel="Tamanho da imagem"
              onchange={(next) => (exportSize = Number(next))}
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="flex items-center justify-between gap-2 text-xs font-medium text-surface-600-400" for="qr-margin">
              <span>Margem</span>
              <span class="tabular-nums text-surface-950-50">{marginLabel}</span>
            </label>
            <input
              id="qr-margin"
              class="input h-10 w-full cursor-pointer px-4"
              type="range"
              min="0"
              max="8"
              step="1"
              bind:value={margin}
            />
            <span class="text-[11px] text-surface-600-400">Zona clara ao redor do código; 4 ou mais ajuda a leitura.</span>
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-surface-600-400">Módulos</span>
            <Segmented
              options={SHAPE_OPTIONS}
              value={shape}
              ariaLabel="Formato dos módulos"
              onchange={(next) => (shape = next as ModuleShape)}
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-surface-600-400">Cantos</span>
            <Segmented
              options={CORNER_OPTIONS}
              value={corners}
              ariaLabel="Cantos da imagem"
              onchange={(next) => (corners = next as CornerStyle)}
            />
          </div>
        </div>
      </div>
    </fieldset>

    <fieldset class="card preset-filled-surface-50-950 m-0 rounded-xl border border-surface-300-700 p-[18px] shadow-sm">
      <legend class="float-left mb-3 w-full px-0 text-sm font-medium text-surface-950-50">
        Ícone central
      </legend>
      <div class="grid clear-both gap-2 [grid-template-columns:repeat(auto-fill,minmax(132px,1fr))]">
        <label
          class="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-[10px] border border-surface-300-700 bg-surface-50-950 px-3 py-2 text-sm font-medium transition-colors hover:border-surface-400-600 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-500/10 has-[:checked]:text-primary-600-400 has-[:checked]:ring-1 has-[:checked]:ring-primary-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500"
        >
          <input class="flex-none accent-primary-500" type="radio" name="icon" value="none" bind:group={iconId} />
          <span>Nenhum</span>
        </label>
        {#each ICONS as icon (icon.id)}
          <label
            class="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-[10px] border border-surface-300-700 bg-surface-50-950 px-3 py-2 text-sm font-medium transition-colors hover:border-surface-400-600 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-500/10 has-[:checked]:text-primary-600-400 has-[:checked]:ring-1 has-[:checked]:ring-primary-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500"
          >
            <input class="flex-none accent-primary-500" type="radio" name="icon" value={icon.id} bind:group={iconId} />
            <span class="inline-flex size-5 flex-none [&>svg]:block [&>svg]:size-full" aria-hidden="true">{@html icon.svg}</span>
            <span>{icon.label}</span>
          </label>
        {/each}
      </div>
    </fieldset>
  </div>
</section>
