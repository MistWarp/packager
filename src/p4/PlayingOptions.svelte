<script>
  import {_} from '../locales/';
  import LearnMore from './LearnMore.svelte';
  import SwitchRow from './SwitchRow.svelte';
  import SelectRow from './SelectRow.svelte';

  export let options;
  export let defaultOptions;
  export let cloudVariables;

  const ALMOST_INFINITY = 9999999999;
</script>

<SwitchRow label={$_('options.autoplay')} description={$_('options.autoplayHint')} bind:checked={$options.autoplay} />
<label class="row">
  <span>{$_('options.framerate')} <LearnMore slug="custom-fps" /></span>
  <input class="input number" type="number" min="0" max="240" step="any" required bind:value={$options.framerate}>
</label>
<div class="row">
  <span id="stage-size">{$_('options.stageSize')} <LearnMore slug="custom-stage-size" /></span>
  <span class="pair" role="group" aria-labelledby="stage-size">
    <input class="input number" type="number" min="1" max="4096" step="1" required aria-labelledby="stage-size" bind:value={$options.stageWidth}>
    &times;
    <input class="input number" type="number" min="1" max="4096" step="1" required aria-labelledby="stage-size" bind:value={$options.stageHeight}>
  </span>
</div>
<SelectRow
  label={$_('package.windowSize')}
  slug="packager/dynamic-stage-resize"
  bind:value={$options.resizeMode}
  choices={[
    ['preserve-ratio', $_('options.preserveRatio')],
    ['stretch', $_('options.stretch')],
    ['dynamic-resize', $_('options.dynamicResize')]
  ]}
/>
<SwitchRow label={$_('options.turbo')} bind:checked={$options.turbo} />
<SwitchRow label={$_('options.interpolation')} slug="interpolation" bind:checked={$options.interpolation} />
<SwitchRow label={$_('options.highQualityPen')} slug="high-quality-pen" bind:checked={$options.highQualityPen} />
<SwitchRow
  label={$_('options.infiniteClones')}
  slug="infinite-clones"
  checked={$options.maxClones === ALMOST_INFINITY}
  on:change={(e) => { $options.maxClones = e.target.checked ? ALMOST_INFINITY : 300; }}
/>
<SwitchRow
  label={$_('options.removeFencing')}
  slug="remove-fencing"
  checked={!$options.fencing}
  on:change={(e) => { $options.fencing = !e.target.checked; }}
/>
<SwitchRow
  label={$_('options.removeMiscLimits')}
  slug="remove-misc-limits"
  checked={!$options.miscLimits}
  on:change={(e) => { $options.miscLimits = !e.target.checked; }}
/>
<SwitchRow label={$_('options.closeWhenStopped')} bind:checked={$options.closeWhenStopped} />
<label class="row">
  <span>{$_('options.username')}</span>
  <input class="input wide" type="text" bind:value={$options.username}>
</label>
{#if $options.username !== defaultOptions.username && cloudVariables.length !== 0}
  <p class="warning">{$_('options.customUsernameWarning')}</p>
{/if}
