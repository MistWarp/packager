<script>
  import {_} from '../locales/';
  import ColorRow from './ColorRow.svelte';
  import SwitchRow from './SwitchRow.svelte';
  import SelectRow from './SelectRow.svelte';
  import ImageInput from './ImageInput.svelte';

  export let options;
  export let loadingScreenImage;
</script>

<h3 class="group">{$_('options.colors')}</h3>
<ColorRow label={$_('options.backgroundColor')} bind:value={$options.appearance.background} />
<ColorRow label={$_('options.foregroundColor')} bind:value={$options.appearance.foreground} />
<ColorRow label={$_('options.accentColor')} bind:value={$options.appearance.accent} />

<h3 class="group">{$_('options.loadingScreen')}</h3>
<SwitchRow label={$_('options.showProgressBar')} bind:checked={$options.loadingScreen.progressBar} />
<label class="row">
  <span>{$_('options.loadingScreenText')}</span>
  <input class="input wide" type="text" bind:value={$options.loadingScreen.text} placeholder={$_('options.loadingScreenTextPlaceholder')}>
</label>
<ImageInput label={$_('options.loadingScreenImage')} bind:file={$loadingScreenImage} />
{#if $loadingScreenImage}
  <SelectRow
    label={$_('package.imageSize')}
    bind:value={$options.loadingScreen.imageMode}
    choices={[['normal', $_('options.sizeNormal')], ['stretch', $_('options.sizeStretch')]]}
  />
{/if}

<h3 class="group">{$_('options.monitors')}</h3>
<ColorRow label={$_('options.variableColor')} bind:value={$options.monitors.variableColor} />
<ColorRow label={$_('options.listColor')} bind:value={$options.monitors.listColor} />
<SwitchRow label={$_('options.editableLists')} bind:checked={$options.monitors.editableLists} />
