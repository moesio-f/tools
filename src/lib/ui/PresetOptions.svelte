<script lang="ts">
  import {
    COMPRESSION_PRESETS,
    COMPRESSION_PRESET_ORDER,
    type CompressionPreset,
  } from '../pdf/presets';

  let {
    value = $bindable<CompressionPreset>(),
    name,
    legend = 'Compressão',
    wide = false,
    onSelect,
  }: {
    value: CompressionPreset;
    name: string;
    legend?: string;
    wide?: boolean;
    onSelect?: (preset: CompressionPreset) => void;
  } = $props();

  function choose(id: CompressionPreset) {
    value = id;
    onSelect?.(id);
  }
</script>

<fieldset class="flex flex-col gap-2 text-sm {wide ? 'md:grid md:grid-cols-3' : ''}">
  <legend
    class="float-left mb-2 w-full text-[11px] font-semibold tracking-[0.1em] text-surface-600-400 uppercase {wide
      ? 'md:col-span-full'
      : ''}"
  >
    {legend}
  </legend>
  {#each COMPRESSION_PRESET_ORDER as id (id)}
    {@const config = COMPRESSION_PRESETS[id]}
    <label
      class="flex min-h-11 cursor-pointer flex-wrap items-start gap-x-2 gap-y-0.5 rounded-[10px] border border-surface-300-700 bg-surface-50-950 px-3 py-2.5 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-500/10 has-[:checked]:ring-1 has-[:checked]:ring-primary-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500"
    >
      <input
        class="mt-0.5 flex-none accent-primary-500"
        type="radio"
        {name}
        value={id}
        checked={value === id}
        onchange={() => choose(id)}
      />
      <span class="font-semibold">{config.label}</span>
      <span class="w-full pl-6 text-xs text-surface-600-400">
        {config.flatten
          ? 'Recomprime imagens e pode aplainar as páginas; o texto pode deixar de ser selecionável'
          : 'Mantém o texto selecionável'}
      </span>
    </label>
  {/each}
</fieldset>
