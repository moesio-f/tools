<script lang="ts">
  import { Dialog, Portal } from '@skeletonlabs/skeleton-svelte';
  import House from '@lucide/svelte/icons/house';
  import X from '@lucide/svelte/icons/x';
  import { href, router } from '../state/router.svelte';
  import { GROUPS, TOOLS, planMobileNav, type ToolGroup } from '../tools';
  import ToolIcon from './ToolIcon.svelte';

  let moreOpen = $state(false);

  const activeGroup = $derived(
    router.route ? TOOLS.find((tool) => tool.route === router.route)?.group : undefined,
  );
  const plan = $derived(planMobileNav(GROUPS));
  const overflowActive = $derived(
    Boolean(activeGroup && plan.overflow.some((group) => group.id === activeGroup)),
  );

  function firstTool(groupId: ToolGroup) {
    return TOOLS.find((tool) => tool.group === groupId);
  }

  const tabClass =
    'flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl pt-1 text-[10.5px] font-semibold no-underline transition-colors hover:bg-surface-200-800 hover:text-surface-950-50';
  const activeClass = 'bg-surface-200-800 text-surface-950-50';
  const idleClass = 'text-surface-600-400';
</script>

<nav
  class="fixed right-0 bottom-0 left-0 z-40 flex gap-0.5 border-t border-surface-300-700 bg-surface-50-950/95 px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
  aria-label="Ferramentas"
>
  <a
    class="{tabClass} {router.page === 'home' ? activeClass : idleClass}"
    href={href()}
    aria-current={router.page === 'home' ? 'page' : undefined}
  >
    <House size={22} aria-hidden="true" />
    <span>Início</span>
  </a>
  {#each plan.visible as group (group.id)}
    {@const first = firstTool(group.id)}
    {#if first}
      {@const active = activeGroup === group.id}
      <a
        class="{tabClass} {active ? activeClass : idleClass}"
        href={href(first.route)}
        aria-label={group.label}
        aria-current={active ? 'page' : undefined}
      >
        <ToolIcon icon={first.icon} size={22} />
        <span class="whitespace-nowrap">{group.shortLabel}</span>
      </a>
    {/if}
  {/each}
  {#if plan.overflow.length > 0}
    <button
      class="{tabClass} {overflowActive ? activeClass : idleClass} cursor-pointer border-0 bg-transparent"
      type="button"
      onclick={() => (moreOpen = true)}
      aria-label="Mais ferramentas"
      aria-haspopup="dialog"
      aria-current={overflowActive ? 'page' : undefined}
    >
      <span class="inline-flex size-[22px] items-center justify-center" aria-hidden="true">
        <span class="flex gap-0.5">
          <span class="size-1 rounded-full bg-current"></span>
          <span class="size-1 rounded-full bg-current"></span>
          <span class="size-1 rounded-full bg-current"></span>
        </span>
      </span>
      <span>Mais</span>
    </button>
  {/if}
</nav>

<Dialog
  open={moreOpen}
  onOpenChange={(details) => {
    if (!details.open) moreOpen = false;
  }}
>
  <Portal>
    <Dialog.Backdrop class="fixed inset-0 z-50 bg-surface-950/60" />
    <Dialog.Positioner
      class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <Dialog.Content
        class="relative max-h-[80dvh] w-full max-w-[420px] overflow-y-auto rounded-t-xl border border-surface-300-700 bg-surface-50-950 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-surface-950-50 shadow-xl sm:rounded-xl sm:pb-6"
      >
        <div class="mb-4 flex items-center justify-between gap-3">
          <Dialog.Title class="m-0 text-lg font-semibold tracking-tight">Mais ferramentas</Dialog.Title>
          <Dialog.CloseTrigger
            class="inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-md text-surface-600-400 transition-colors hover:bg-surface-200-800 hover:text-surface-950-50"
            aria-label="Fechar"
          >
            <X size={18} aria-hidden="true" />
          </Dialog.CloseTrigger>
        </div>
        <div class="flex flex-col gap-5">
          {#each plan.overflow as group (group.id)}
            <section class="flex flex-col gap-1.5" aria-label={group.label}>
              <h3 class="m-0 text-xs font-medium text-surface-600-400">{group.label}</h3>
              {#each TOOLS.filter((tool) => tool.group === group.id) as tool (tool.route)}
                <a
                  class="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-medium text-surface-950-50 no-underline transition-colors hover:bg-surface-200-800"
                  href={href(tool.route)}
                  onclick={() => (moreOpen = false)}
                >
                  <span
                    class="inline-flex size-8 flex-none items-center justify-center rounded-lg"
                    style="background: color-mix(in srgb, {tool.tint} 15%, transparent); color: color-mix(in srgb, {tool.tint} 78%, var(--color-surface-950))"
                  >
                    <ToolIcon icon={tool.icon} size={18} />
                  </span>
                  {tool.label}
                </a>
              {/each}
            </section>
          {/each}
        </div>
      </Dialog.Content>
    </Dialog.Positioner>
  </Portal>
</Dialog>
