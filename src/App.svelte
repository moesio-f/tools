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
</script>

<header class="top">
  <div class="inner">
    <a class="brand" href={href()}>
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--accent)" />
        <g transform="translate(4 4)" fill="none" stroke="var(--accent-text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </g>
      </svg>
      Ferramentas
    </a>
    <nav aria-label="Ferramentas">
      <a href={href()} aria-current={router.page === 'home' ? 'page' : undefined}>Início</a>
      {#each TOOLS as tool (tool.route)}
        <a href={href(tool.route)} aria-current={router.route === tool.route ? 'page' : undefined}>
          <ToolIcon icon={tool.icon} size={16} />
          {tool.label}
        </a>
      {/each}
    </nav>
    <button
      class="btn theme"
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

<footer class="inner foot">MIT · tudo roda no seu navegador</footer>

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
    display: flex;
    align-items: center;
    gap: 24px;
    min-height: 60px;
    flex-wrap: wrap;
    padding-top: 8px;
    padding-bottom: 8px;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    color: var(--text);
    text-decoration: none;
  }

  nav {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    flex: 1;
  }

  nav a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    color: var(--text-2);
    text-decoration: none;
    font-size: 14px;
    font-weight: 500;
  }

  nav a:hover {
    color: var(--text);
    background: var(--surface-2);
  }

  nav a[aria-current='page'] {
    color: var(--text);
    background: var(--surface-2);
  }

  .theme {
    padding: 6px 9px;
  }

  main.inner {
    padding-top: 24px;
    padding-bottom: 40px;
  }

  .foot {
    padding-bottom: 32px;
    font-size: 13px;
    color: var(--text-3);
  }

  @media (max-width: 640px) {
    .top .inner {
      gap: 8px 12px;
    }

    nav {
      order: 3;
      flex-basis: 100%;
    }
  }
</style>
