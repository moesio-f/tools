<script lang="ts">
  import type { Component } from 'svelte';
  import { href, router } from './lib/state/router.svelte';
  import { theme } from './lib/state/theme.svelte';
  import { TOOLS } from './lib/tools';
  import ToolIcon from './lib/ui/ToolIcon.svelte';
  import Base64 from './pages/Base64.svelte';
  import Home from './pages/Home.svelte';
  import Qr from './pages/Qr.svelte';

  let PdfPage = $state<Component | null>(null);
  let PdfCompressPage = $state<Component | null>(null);
  let ImagesToPdfPage = $state<Component | null>(null);
  let menuOpen = $state(false);
  let menuButton = $state<HTMLButtonElement | null>(null);
  let menuWrap = $state<HTMLDivElement | null>(null);
  let menuPanel = $state<HTMLElement | null>(null);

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

  $effect(() => {
    router.page;
    menuOpen = false;
  });

  function onWindowKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && menuOpen) {
      menuOpen = false;
      menuButton?.focus();
    }
  }

  function onWindowClick(event: MouseEvent) {
    if (!menuOpen) return;
    const target = event.target as Node | null;
    if (target && !menuWrap?.contains(target) && !menuPanel?.contains(target)) {
      menuOpen = false;
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} onclick={onWindowClick} />

<header class="top">
  <div class="inner">
    <a
      class="brand"
      href={href()}
      aria-current={router.page === 'home' ? 'page' : undefined}
    >
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--accent)" />
        <g transform="translate(4 4)" fill="none" stroke="var(--accent-text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </g>
      </svg>
      Ferramentas
    </a>

    <div class="header-actions">
      <div class="menu-wrap" bind:this={menuWrap}>
        <button
          class="btn ghost menu-trigger"
          type="button"
          bind:this={menuButton}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onclick={() => (menuOpen = !menuOpen)}
        >
          Menu
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>
      <button
        class="btn ghost theme"
        onclick={() => theme.toggle()}
        aria-label={theme.current === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
        title={theme.current === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          {#if theme.current === 'dark'}
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          {:else}
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          {/if}
        </svg>
      </button>
    </div>

    {#if menuOpen}
      <nav id="site-menu" class="menu-panel card" aria-label="Menu" bind:this={menuPanel}>
        <a
          class="menu-item"
          href={href()}
          aria-current={router.page === 'home' ? 'page' : undefined}
          onclick={() => (menuOpen = false)}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
          </svg>
          Início
        </a>
        <div class="menu-divider" role="separator"></div>
        {#each TOOLS as tool (tool.route)}
          <a
            class="menu-item"
            href={href(tool.route)}
            aria-current={router.route === tool.route ? 'page' : undefined}
            onclick={() => (menuOpen = false)}
          >
            <ToolIcon icon={tool.icon} size={16} />
            {tool.label}
          </a>
        {/each}
      </nav>
    {/if}
  </div>
</header>

<main class="inner">
  <div class="page">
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
    {:else}
      <Qr />
    {/if}
  </div>
</main>

<footer class="foot">
  <div class="inner foot-inner">
    <div class="foot-copy">
      <p>Tudo roda no seu navegador.</p>
      <p>Seus arquivos e textos não saem deste dispositivo.</p>
    </div>
    <a href="https://github.com/moesio-f/tools" target="_blank" rel="noreferrer">GitHub</a>
  </div>
</footer>

<style>
  .inner {
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 16px;
  }

  .top {
    border-bottom: 1px solid var(--border);
    background: var(--surface);
  }

  .top .inner {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 60px;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    color: var(--text);
    text-decoration: none;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }

  .menu-wrap {
    position: relative;
  }

  .menu-trigger svg {
    transition: transform 0.15s ease;
  }

  .menu-trigger[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }

  .menu-panel {
    position: absolute;
    top: 100%;
    right: 16px;
    z-index: 15;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 240px;
    padding: 6px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    color: var(--text-2);
    text-decoration: none;
    font-size: 14px;
    font-weight: 500;
  }

  .menu-item:hover {
    background: var(--surface-2);
    color: var(--text);
  }

  .menu-item[aria-current='page'] {
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
  }

  .menu-divider {
    height: 1px;
    margin: 6px 4px;
    background: var(--border);
  }

  .theme {
    padding: 8px;
  }

  main.inner {
    padding-top: 24px;
    padding-bottom: 40px;
  }

  .foot {
    border-top: 1px solid var(--border);
    padding: 20px 0 32px;
    font-size: 13px;
    color: var(--text-3);
  }

  .foot-inner {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px 24px;
    flex-wrap: wrap;
  }

  .foot-copy p {
    margin: 0;
  }

  .foot-copy p:first-child {
    color: var(--text-2);
    font-weight: 500;
  }

  @media (max-width: 640px), (pointer: coarse) {
    .menu-item {
      min-height: 44px;
    }
  }

  @media (max-width: 640px) {
    .menu-panel {
      left: 16px;
      right: 16px;
      width: auto;
    }

    .foot-inner {
      flex-direction: column;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu-trigger svg {
      transition: none;
    }
  }
</style>
