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

<fieldset class="presets" class:wide>
  <legend>{legend}</legend>
  {#each COMPRESSION_PRESET_ORDER as id (id)}
    {@const config = COMPRESSION_PRESETS[id]}
    <label>
      <input
        type="radio"
        {name}
        value={id}
        checked={value === id}
        onchange={() => choose(id)}
      />
      <span class="preset-name">{config.label}</span>
      <span class="preset-hint">
        {config.flatten
          ? 'Recomprime imagens e pode aplainar as páginas; o texto pode deixar de ser selecionável'
          : 'Mantém o texto selecionável'}
      </span>
    </label>
  {/each}
</fieldset>
