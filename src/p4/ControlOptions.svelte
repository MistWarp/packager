<script>
  import {_} from '../locales/';
  import {error} from './stores';
  import {UserError} from '@packager/common/errors';
  import SwitchRow from './SwitchRow.svelte';
  import SelectRow from './SelectRow.svelte';
  import ImageInput from './ImageInput.svelte';

  export let options;
  export let cursorIcon;

  const automaticallyCenterCursor = () => {
    const url = URL.createObjectURL($cursorIcon);
    const image = new Image();
    image.onload = () => {
      $options.cursor.center.x = Math.round(image.width / 2);
      $options.cursor.center.y = Math.round(image.height / 2);
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      $error = new UserError($_('package.badImage'));
    };
    image.src = url;
  };
</script>

<h3 class="group">{$_('options.controls')}</h3>
<SwitchRow label={$_('options.showFlag')} bind:checked={$options.controls.greenFlag.enabled} />
<SwitchRow label={$_('options.showStop')} bind:checked={$options.controls.stopAll.enabled} />
<SwitchRow label={$_('options.showPause')} bind:checked={$options.controls.pause.enabled} />
<SwitchRow label={$_('options.showFullscreen')} bind:checked={$options.controls.fullscreen.enabled} />
<p class="note">{$_('options.controlsHelp')}</p>

<h3 class="group">{$_('package.mouse')}</h3>
<SelectRow
  label={$_('package.pointer')}
  bind:value={$options.cursor.type}
  choices={[
    ['auto', $_('options.normalCursor')],
    ['none', $_('options.noCursor')],
    ['custom', $_('options.customCursor')]
  ]}
/>
{#if $options.cursor.type === 'custom'}
  <ImageInput label={$_('options.loadingScreenImage')} bind:file={$cursorIcon} />
  <div class="row">
    <span id="cursor-center">{$_('options.cursorCenter')}</span>
    <span class="pair" role="group" aria-labelledby="cursor-center">
      <!-- X and Y intentionally not translated -->
      <input class="input number" type="number" min="0" required aria-label="X" bind:value={$options.cursor.center.x}>
      <input class="input number" type="number" min="0" required aria-label="Y" bind:value={$options.cursor.center.y}>
    </span>
  </div>
  <button class="link" disabled={!$cursorIcon} on:click={automaticallyCenterCursor}>{$_('options.automaticallyCenter')}</button>
  <p class="note">{$_('options.cursorHelp')}</p>
{/if}
<SwitchRow
  label={$_('options.pointerlock')}
  help="https://experiments.turbowarp.org/pointerlock/"
  bind:checked={$options.chunks.pointerlock}
/>
<SwitchRow label={$_('options.gamepad')} help="https://turbowarp.org/addons#gamepad" bind:checked={$options.chunks.gamepad} />
