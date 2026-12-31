<script lang="ts">
  import type { Component } from 'svelte';
  import { href, router } from './lib/state/router.svelte';
  import { favorites } from './lib/state/favorites.svelte';
  import { GROUPS, TOOLS, type Tool } from './lib/tools';
  import ToolIcon from './lib/ui/ToolIcon.svelte';
  import { toaster } from './lib/state/toast.svelte';
  import { Toast } from '@skeletonlabs/skeleton-svelte';
  import House from '@lucide/svelte/icons/house';
  import Settings from '@lucide/svelte/icons/settings';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import Info from '@lucide/svelte/icons/info';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import X from '@lucide/svelte/icons/x';
  import Base64 from './pages/Base64.svelte';
  import Cron from './pages/Cron.svelte';
  import Home from './pages/Home.svelte';
  import HttpRequester from './pages/HttpRequester.svelte';
  import Qr from './pages/Qr.svelte';

  let PdfPage = $state<Component | null>(null);
  let PdfCompressPage = $state<Component | null>(null);
  let ImagesToPdfPage = $state<Component | null>(null);

  $effect(() => {
    if (router.page === 'pdf' && !PdfPage) {
      void import('./pages/Pdf.svelte').then((module) => {
        PdfPage = module.default;
      });
    }
  });

  $effect(() => {
    if (router.page === 'pdf-compress' && !PdfCompressPage) {
      void import('./pages/PdfCompress.svelte').then((module) => {
        PdfCompressPage = module.default;
      });
    }
  });

  $effect(() => {
    if (router.page === 'images-to-pdf' && !ImagesToPdfPage) {
      void import('./pages/ImagesToPdf.svelte').then((module) => {
        ImagesToPdfPage = module.default;
      });
    }
  });

  const isDocumentos = $derived(
    router.page === 'pdf' || router.page === 'pdf-compress' || router.page === 'images-to-pdf',
  );

  $effect(() => {
    if (router.route) favorites.recordRecent(router.route);
  });

  function navStyle(tool: Tool, active: boolean): string | undefined {
    void tool;
    return active ? 'background: var(--color-surface-200-800)' : undefined;
  }

</script>

{#snippet brandMark()}
  <span
    class="grid size-[34px] flex-none place-items-center rounded-[9px] bg-surface-950-50 text-surface-50-950"
    aria-hidden="true"
  >
    <Settings size={20} />
  </span>
  <span class="hidden lg:inline">Ferramentas</span>
{/snippet}

{#snippet iconPlate(tint: string, icon: string, size: number)}
  <span
    class="inline-flex size-6 flex-none items-center justify-center"
    style="color: {tint}"
  >
    <ToolIcon {icon} {size} />
  </span>
{/snippet}

<div class="flex min-h-dvh">
  <aside
    class="sticky top-0 hidden h-dvh w-[78px] flex-none flex-col overflow-y-auto border-r border-surface-300-700 bg-surface-50-950 p-3 md:flex lg:w-[250px]"
  >
    <a
      class="inline-flex items-center justify-center gap-2 px-2 pt-1 pb-3 text-sm font-semibold tracking-tight text-surface-950-50 no-underline lg:justify-start"
      href={href()}
      aria-current={router.page === 'home' ? 'page' : undefined}
    >
      {@render brandMark()}
    </a>

    <nav class="flex flex-col gap-0.5" aria-label="Ferramentas">
      <a
        class="flex min-h-10 items-center justify-center gap-2 rounded-md px-2 py-1.5 text-sm font-normal text-surface-600-400 no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 lg:justify-start {router.page ===
        'home'
          ? 'bg-surface-200-800 font-medium text-surface-950-50'
          : ''}"
        href={href()}
        aria-current={router.page === 'home' ? 'page' : undefined}
      >
        <span class="inline-flex size-6 flex-none items-center justify-center text-primary-600-400">
          <House size={18} aria-hidden="true" />
        </span>
        <span class="hidden lg:inline">Início</span>
      </a>

      {#each GROUPS as group (group.id)}
        <div class="mt-4 flex flex-col gap-0.5">
          <span
            class="hidden px-2 pb-1 text-xs font-medium text-surface-600-400 lg:block"
          >
            {group.label}
          </span>
          {#each TOOLS.filter((tool) => tool.group === group.id) as tool (tool.route)}
            {@const active = router.route === tool.route}
            <a
              class="flex min-h-10 items-center justify-center gap-2 rounded-md px-2 py-1.5 text-sm font-normal text-surface-600-400 no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 lg:justify-start {active
                ? 'bg-surface-200-800 font-medium text-surface-950-50'
                : ''}"
              style={navStyle(tool, active)}
              href={href(tool.route)}
              aria-label={tool.label}
              aria-current={active ? 'page' : undefined}
            >
              {@render iconPlate(tool.tint, tool.icon, 18)}
              <span class="hidden lg:inline">{tool.label}</span>
            </a>
          {/each}
        </div>
      {/each}
    </nav>

    <div
      class="mt-auto flex flex-col gap-2 border-t border-surface-300-700 pt-4"
    >
      <a
        class="hidden px-2.5 py-1 text-[13px] font-medium lg:block"
        href="https://github.com/moesio-f/tools"
        target="_blank"
        rel="noreferrer"
      >
        GitHub
      </a>
      <p class="hidden px-2.5 text-xs leading-relaxed text-surface-600-400 lg:block">
        Tudo roda no seu navegador. Seus arquivos e textos não saem deste dispositivo.
      </p>
    </div>
  </aside>

  <div
    class="flex min-w-0 flex-1 flex-col pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0"
  >
    <header
      class="sticky top-0 z-[35] flex min-h-14 items-center justify-between gap-3 border-b border-surface-300-700 bg-surface-50-950/90 px-4 backdrop-blur md:hidden"
    >
      <a
        class="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-surface-950-50 no-underline"
        href={href()}
        aria-current={router.page === 'home' ? 'page' : undefined}
      >
        <span
          class="grid size-[34px] place-items-center rounded-[9px] bg-surface-950-50 text-surface-50-950"
          aria-hidden="true"
        >
          <Settings size={20} />
        </span>
        <span>Ferramentas</span>
      </a>
    </header>

    <main
      class="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-5 pb-7 sm:px-6 lg:px-8 lg:pt-7 lg:pb-11"
    >
      {#key router.page}
        <div class="page-enter">
          {#if router.page === 'home'}
            <Home />
          {:else if router.page === 'base64'}
            <Base64 />
          {:else if router.page === 'pdf'}
            {#if PdfPage}
              <PdfPage />
            {:else}
              <p>Carregando…</p>
            {/if}
          {:else if router.page === 'pdf-compress'}
            {#if PdfCompressPage}
              <PdfCompressPage />
            {:else}
              <p>Carregando…</p>
            {/if}
          {:else if router.page === 'images-to-pdf'}
            {#if ImagesToPdfPage}
              <ImagesToPdfPage />
            {:else}
              <p>Carregando…</p>
            {/if}
          {:else if router.page === 'http'}
            <HttpRequester />
          {:else if router.page === 'cron'}
            <Cron />
          {:else}
            <Qr />
          {/if}
        </div>
      {/key}
    </main>

    <footer class="border-t border-surface-300-700 py-5 pb-8 text-[13px] text-surface-600-400">
      <div
        class="mx-auto flex w-full max-w-[1280px] flex-wrap items-start justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <div>
          <p class="m-0 font-medium text-surface-600-400">Tudo roda no seu navegador.</p>
          <p class="m-0">Seus arquivos e textos não saem deste dispositivo.</p>
        </div>
        <a href="https://github.com/moesio-f/tools" target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </footer>

    <nav
      class="fixed right-0 bottom-0 left-0 z-40 flex gap-0.5 border-t border-surface-300-700 bg-surface-50-950/95 px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      aria-label="Ferramentas"
    >
      <a
        class="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl pt-1 text-[10.5px] font-semibold text-surface-600-400 no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 {router.page ===
        'home'
          ? 'bg-surface-200-800 text-surface-950-50'
          : ''}"
        href={href()}
        aria-current={router.page === 'home' ? 'page' : undefined}
      >
        <House size={22} aria-hidden="true" />
        <span>Início</span>
      </a>
      <a
        class="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl pt-1 text-[10.5px] font-semibold text-surface-600-400 no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 {isDocumentos
          ? 'bg-surface-200-800 text-surface-950-50'
          : ''}"
        href={href('pdf')}
        aria-current={isDocumentos ? 'page' : undefined}
      >
        <ToolIcon icon="pdf" size={22} />
        <span>Documentos</span>
      </a>
      <a
        class="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl pt-1 text-[10.5px] font-semibold text-surface-600-400 no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 {router.route ===
        'qr'
          ? 'bg-surface-200-800 text-surface-950-50'
          : ''}"
        href={href('qr')}
        aria-current={router.route === 'qr' ? 'page' : undefined}
      >
        <ToolIcon icon="qr" size={22} />
        <span>QR code</span>
      </a>
      <a
        class="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl pt-1 text-[10.5px] font-semibold text-surface-600-400 no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50 {router.route ===
        'base64'
          ? 'bg-surface-200-800 text-surface-950-50'
          : ''}"
        href={href('base64')}
        aria-current={router.route === 'base64' ? 'page' : undefined}
      >
        <ToolIcon icon="base64" size={22} />
        <span>Base64</span>
      </a>
    </nav>
  </div>
</div>

<Toast.Group
  toaster={toaster}
  class="fixed right-4 bottom-20 z-[100] flex flex-col gap-2 sm:bottom-4"
>
  {#snippet children(item)}
    {@const toastType = item.type ?? 'info'}
    <Toast
      toast={item}
      class="flex w-[320px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-surface-300-700 bg-surface-50-950 p-3.5 text-surface-950-50 shadow-lg"
    >
      <span
        class="inline-flex size-9 flex-none items-center justify-center rounded-lg {toastType === 'success'
          ? 'preset-tonal-success'
          : toastType === 'warning'
            ? 'preset-tonal-warning'
            : toastType === 'error'
              ? 'preset-tonal-error'
              : 'preset-tonal'}"
        aria-hidden="true"
      >
        {#if toastType === 'success'}
          <CircleCheck size={18} />
        {:else if toastType === 'warning'}
          <TriangleAlert size={18} />
        {:else if toastType === 'error'}
          <CircleAlert size={18} />
        {:else}
          <Info size={18} />
        {/if}
      </span>
      <Toast.Message class="min-w-0 flex-1">
        <Toast.Title class="text-sm font-semibold">{item.title}</Toast.Title>
        {#if item.description}
          <Toast.Description class="mt-0.5 text-sm text-surface-600-400">
            {item.description}
          </Toast.Description>
        {/if}
      </Toast.Message>
      <Toast.CloseTrigger
        aria-label="Fechar"
        class="inline-flex size-8 flex-none cursor-pointer items-center justify-center rounded-md text-surface-600-400 transition-colors hover:bg-surface-200-800 hover:text-surface-950-50"
      >
        <X size={16} />
      </Toast.CloseTrigger>
    </Toast>
  {/snippet}
</Toast.Group>
