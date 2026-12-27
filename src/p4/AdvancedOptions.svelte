<script>
  import {_} from '../locales/';
  import LearnMore from './LearnMore.svelte';
  import SwitchRow from './SwitchRow.svelte';

  export let options;
  export let defaultOptions;
</script>

<SwitchRow label={$_('options.enableCompiler')} slug="disable-compiler" bind:checked={$options.compiler.enabled} />
<SwitchRow label={$_('options.warpTimer')} slug="warp-timer" bind:checked={$options.compiler.warpTimer} />
<label class="row stacked">
  <span>
    {$_('options.customExtensions')} <LearnMore slug="development/custom-extensions" />
    <span class="description">{$_('options.customExtensionsSecurity')}</span>
  </span>
  <textarea
    spellcheck="false"
    value={$options.extensions.join('\n')}
    on:change={(e) => { $options.extensions = e.target.value.split('\n').map((i) => i.trim()).filter(Boolean); }}
  ></textarea>
</label>
<SwitchRow label={$_('options.bakeExtensions')} bind:checked={$options.bakeExtensions} />
<label class="row stacked">
  <span>{$_('options.customCSS')}</span>
  <textarea spellcheck="false" bind:value={$options.custom.css}></textarea>
</label>
<label class="row stacked">
  <span>{$_('options.customJS')}</span>
  <textarea spellcheck="false" bind:value={$options.custom.js}></textarea>
</label>
<label class="row">
  <span>{$_('options.customCSP')}</span>
  <input class="input wide" type="text" spellcheck="false" bind:value={$options.custom.csp}>
</label>
<label class="row">
  <span>{$_('options.projectId')}<span class="description">{$_('options.projectIdHelp')}</span></span>
  <input class="input wide" type="text" spellcheck="false" bind:value={$options.projectId}>
</label>
<SwitchRow label={$_('options.packagedRuntime')} bind:checked={$options.packagedRuntime} />
<SwitchRow
  label={$_('options.maxTextureDimension')}
  checked={$options.maxTextureDimension !== defaultOptions.maxTextureDimension}
  on:change={(e) => { $options.maxTextureDimension = defaultOptions.maxTextureDimension * (e.target.checked ? 2 : 1); }}
/>
