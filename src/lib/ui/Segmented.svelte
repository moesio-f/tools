<script lang="ts">
  import { SegmentedControl } from '@skeletonlabs/skeleton-svelte';

  let {
    options,
    value,
    ariaLabel,
    onchange,
  }: {
    options: readonly { value: string; label: string }[];
    value: string;
    ariaLabel: string;
    onchange?: (value: string) => void;
  } = $props();

  function change(next: string | null) {
    if (next && next !== value) onchange?.(next);
  }
</script>

<SegmentedControl {value} onValueChange={(details) => change(details.value)} aria-label={ariaLabel}>
  <SegmentedControl.Control
    class="inline-flex gap-1 rounded-lg border border-surface-300-700 bg-surface-200-800 p-1 text-surface-600-400"
  >
    {#each options as option (option.value)}
      <SegmentedControl.Item
        value={option.value}
        class="inline-flex min-h-8 cursor-pointer items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-surface-600-400 transition hover:text-surface-950-50 data-[state=checked]:bg-surface-50-950 data-[state=checked]:font-semibold data-[state=checked]:text-surface-950-50 data-[state=checked]:shadow-sm data-[state=checked]:ring-1 data-[state=checked]:ring-surface-300-700 max-sm:min-h-11 [@media(pointer:coarse)]:min-h-11"
      >
        <SegmentedControl.ItemText
          class="text-surface-600-400 data-[state=checked]:text-surface-950-50"
        >
          {option.label}
        </SegmentedControl.ItemText>
        <SegmentedControl.ItemHiddenInput />
      </SegmentedControl.Item>
    {/each}
  </SegmentedControl.Control>
</SegmentedControl>
