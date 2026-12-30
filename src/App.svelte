<script lang="ts">
  import type { Component } from 'svelte';
  import { href, router } from './lib/state/router.svelte';
  import { theme } from './lib/state/theme.svelte';
  import { GROUPS, TOOLS } from './lib/tools';
  import ToolIcon from './lib/ui/ToolIcon.svelte';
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
</script>

{#snippet brandMark()}
  <svg viewBox="0 0 32 32" width="27" height="27" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="var(--accent)" />
    <g transform="translate(4 4)" fill="none" stroke="var(--accent-text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </g>
  </svg>
  <span class="brand-text">Ferramentas</span>
{/snippet}

{#snippet themeIcon()}
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    {#if theme.current === 'dark'}
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    {:else}
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    {/if}
  </svg>
{/snippet}

<div class="shell">
  <aside class="sidebar">
    <a class="brand" href={href()} aria-current={router.page === 'home' ? 'page' : undefined}>
      {@render brandMark()}
    </a>

    <nav class="side-nav" aria-label="Ferramentas">
      <a
        class="nav-item"
        style="--tool-tint:var(--accent)"
        href={href()}
        aria-current={router.page === 'home' ? 'page' : undefined}
      >
        <span class="icon-plate nav-plate">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
          </svg>
        </span>
        <span class="nav-label">Início</span>
      </a>

      {#each GROUPS as group (group.id)}
        <div class="nav-group">
          <span class="group-label nav-group-label">{group.label}</span>
          {#each TOOLS.filter((tool) => tool.group === group.id) as tool (tool.route)}
            <a
              class="nav-item"
              style="--tool-tint:{tool.tint}"
              href={href(tool.route)}
              aria-label={tool.label}
              aria-current={router.route === tool.route ? 'page' : undefined}
            >
              <span class="icon-plate nav-plate"><ToolIcon icon={tool.icon} size={18} /></span>
              <span class="nav-label">{tool.label}</span>
            </a>
          {/each}
        </div>
      {/each}
    </nav>

    <div class="side-bottom">
      <button
        class="theme-row"
        type="button"
        onclick={() => theme.toggle()}
        aria-label={theme.current === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
        title={theme.current === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
      >
        {@render themeIcon()}
        <span class="nav-label">Tema</span>
      </button>
      <a
        class="side-link side-extra"
        href="https://github.com/moesio-f/tools"
        target="_blank"
        rel="noreferrer"
      >
        GitHub
      </a>
      <p class="side-note side-extra">
        Tudo roda no seu navegador. Seus arquivos e textos não saem deste dispositivo.
      </p>
    </div>
  </aside>

  <div class="content">
    <header class="topbar">
      <a class="brand" href={href()} aria-current={router.page === 'home' ? 'page' : undefined}>
        {@render brandMark()}
      </a>
      <button
        class="btn ghost topbar-theme"
        type="button"
        onclick={() => theme.toggle()}
        aria-label={theme.current === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
        title={theme.current === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
      >
        {@render themeIcon()}
      </button>
    </header>

    <main class="inner">
      {#key router.page}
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

    <footer class="foot">
      <div class="inner foot-inner">
        <div class="foot-copy">
          <p>Tudo roda no seu navegador.</p>
          <p>Seus arquivos e textos não saem deste dispositivo.</p>
        </div>
        <a href="https://github.com/moesio-f/tools" target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </footer>

    <nav class="bottomnav" aria-label="Ferramentas">
      <a href={href()} aria-current={router.page === 'home' ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V21h14V9.5" />
        </svg>
        <span>Início</span>
      </a>
      <a
        style="--tool-tint:#cf4b2a"
        href={href('pdf')}
        aria-current={isDocumentos ? 'page' : undefined}
      >
        <ToolIcon icon="pdf" size={22} />
        <span>Documentos</span>
      </a>
      <a style="--tool-tint:#2456e6" href={href('qr')} aria-current={router.route === 'qr' ? 'page' : undefined}>
        <ToolIcon icon="qr" size={22} />
        <span>QR code</span>
      </a>
      <a
        style="--tool-tint:#b97d10"
        href={href('base64')}
        aria-current={router.route === 'base64' ? 'page' : undefined}
      >
        <ToolIcon icon="base64" size={22} />
        <span>Base64</span>
      </a>
    </nav>
  </div>
</div>

<style>
  .shell {
    display: flex;
    min-height: 100dvh;
  }

  .sidebar {
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    flex: none;
    width: 250px;
    height: 100dvh;
    padding: 20px 16px;
    overflow-y: auto;
    border-right: 1px solid var(--border);
    background: var(--surface);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 4px 8px 18px;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text);
    text-decoration: none;
  }

  .side-nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .nav-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: 16px;
  }

  .nav-group-label {
    padding: 0 10px 6px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 5px 10px;
    border-radius: var(--radius-sm);
    color: var(--text-2);
    text-decoration: none;
    font-size: 14.5px;
    font-weight: 550;
    transition: background-color 0.16s ease, color 0.16s ease;
  }

  .nav-item:hover {
    background: var(--surface-2);
    color: var(--text);
  }

  .nav-item[aria-current='page'] {
    background: color-mix(in srgb, var(--tool-tint) 13%, var(--surface));
    color: color-mix(in srgb, var(--tool-tint) 72%, var(--text));
    box-shadow: inset 3px 0 0 var(--tool-tint);
    font-weight: 650;
  }

  .nav-plate {
    width: 34px;
    height: 34px;
    border-radius: 9px;
  }

  .side-bottom {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }

  .theme-row {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 44px;
    padding: 8px 10px;
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--text-2);
    font-size: 14.5px;
    font-weight: 550;
    cursor: pointer;
    text-align: left;
  }

  .theme-row:hover {
    background: var(--surface-2);
    color: var(--text);
  }

  .side-link {
    padding: 4px 10px;
    font-size: 13px;
    font-weight: 550;
  }

  .side-note {
    margin: 0;
    padding: 0 10px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--text-3);
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  .topbar {
    display: none;
  }

  .inner {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 32px;
  }

  main.inner {
    flex: 1;
    padding-top: 28px;
    padding-bottom: 44px;
  }

  .page {
    animation: page-enter 0.18s ease-out;
  }

  @keyframes page-enter {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: none;
    }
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
    flex-wrap: wrap;
    gap: 12px 24px;
  }

  .foot-copy p {
    margin: 0;
  }

  .foot-copy p:first-child {
    color: var(--text-2);
    font-weight: 550;
  }

  .bottomnav {
    display: none;
  }

  @media (max-width: 1023px) {
    .sidebar {
      width: 78px;
      padding: 20px 12px;
    }

    .brand {
      justify-content: center;
      padding-inline: 0;
    }

    .brand-text,
    .nav-label,
    .nav-group-label,
    .side-extra {
      display: none;
    }

    .nav-item,
    .theme-row {
      justify-content: center;
      padding-inline: 4px;
    }

    .inner {
      padding-inline: 24px;
    }
  }

  @media (max-width: 767px) {
    .sidebar {
      display: none;
    }

    .content {
      padding-bottom: calc(var(--nav-h) + env(safe-area-inset-bottom));
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 35;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 56px;
      padding: 0 16px;
      border-bottom: 1px solid var(--border);
      background: color-mix(in srgb, var(--surface) 88%, transparent);
      backdrop-filter: blur(10px);
    }

    .topbar .brand {
      padding: 0;
    }

    .topbar-theme {
      padding: 8px;
    }

    .inner {
      padding-inline: 16px;
    }

    main.inner {
      padding-top: 20px;
      padding-bottom: 28px;
    }

    .foot-inner {
      flex-direction: column;
    }

    .bottomnav {
      position: fixed;
      right: 0;
      bottom: 0;
      left: 0;
      z-index: var(--z-nav);
      display: flex;
      gap: 2px;
      padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
      border-top: 1px solid var(--border);
      background: color-mix(in srgb, var(--surface) 92%, transparent);
      backdrop-filter: blur(12px);
    }

    .bottomnav a {
      display: flex;
      flex: 1;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 52px;
      padding-top: 5px;
      border-radius: 12px;
      color: var(--text-3);
      font-size: 10.5px;
      font-weight: 600;
      text-decoration: none;
      transition: color 0.16s ease, background-color 0.16s ease;
    }

    .bottomnav a[aria-current='page'] {
      background: color-mix(in srgb, var(--tool-tint, var(--accent)) 14%, var(--surface));
      color: color-mix(in srgb, var(--tool-tint, var(--accent)) 78%, var(--text));
    }
  }
</style>
