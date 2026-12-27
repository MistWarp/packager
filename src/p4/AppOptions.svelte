<script>
  import {_} from '../locales/';
  import ComplexMessage from './ComplexMessage.svelte';
  import SelectRow from './SelectRow.svelte';
  import {isWebFormat} from './formats';

  export let options;
  export let projectData;

  $: target = $options.target;
  $: isElectron = target.includes('electron');
  $: notes = [
    target.includes('win') && 'windows',
    target === 'electron-win32' && 'win32',
    target.includes('mac') && 'mac',
    target === 'webview-mac' && 'webview',
    target.includes('linux') && 'linux',
    isElectron && 'electron',
    target.includes('nwjs') && 'nwjs'
  ].filter(Boolean);
</script>

{#if !isWebFormat(target)}
  <label class="row">
    <span>{$_('options.packageName')}<span class="description">{$_('options.packageNameHelp')}</span></span>
    <input class="input wide" type="text" required pattern="[\w \-]+" bind:value={$options.app.packageName}>
  </label>
  <label class="row">
    <span>{$_('options.version')}<span class="description">{$_('options.versionHelp')}</span></span>
    <input class="input wide" type="text" required pattern={'\\d+\\.\\d+\\.\\d+'} placeholder="1.0.0" bind:value={$options.app.version}>
  </label>
  {#if isElectron}
    <SelectRow
      label={$_('options.initalWindowSize')}
      bind:value={$options.app.windowMode}
      choices={[
        ['window', $_('options.startWindow')],
        ['maximize', $_('options.startMaximized')],
        ['fullscreen', $_('options.startFullscreen')]
      ]}
    />
    <SelectRow
      label={$_('options.escapeBehavior')}
      bind:value={$options.app.escapeBehavior}
      choices={[
        ['unfullscreen-only', $_('options.unFullscreenOnly')],
        ['exit-only', $_('options.exitOnly')],
        ['unfullscreen-or-exit', $_('options.unFullscreenOrExit')],
        ['nothing', $_('options.doNothing')]
      ]}
    />
    <SelectRow
      label={$_('options.windowControls')}
      bind:value={$options.app.windowControls}
      choices={[['default', $_('options.defaultControls')], ['frameless', $_('options.noControls')]]}
    />
  {/if}
  {#each notes as note (note)}
    <p class="note">{$_(`notes.${note}`)}</p>
  {/each}
  {#if target.includes('win')}
    <p class="note">
      <ComplexMessage
        message={$_('notes.windowsExtras')}
        values={{link: {text: 'TurboWarp Packager Extras', href: 'https://github.com/TurboWarp/packager-extras/releases', newTab: true}}}
      />
    </p>
  {/if}
{/if}

{#if projectData.project.analysis.usesSteamworks}
  <h3 class="group">{$_('options.steamworksExtension')}</h3>
  {#if ['electron-win64', 'electron-linux64', 'electron-mac'].includes(target)}
    <p class="note">{$_('options.steamworksAvailable').replace('{n}', '480')}</p>
    <label class="row">
      <span>{$_('options.steamworksAppId')}</span>
      <input class="input wide" type="text" pattern={'\\d+'} required bind:value={$options.steamworks.appId}>
    </label>
    <SelectRow
      label={$_('options.steamworksOnError')}
      bind:value={$options.steamworks.onError}
      choices={[
        ['ignore', $_('options.steamworksIgnore')],
        ['warning', $_('options.steamworksWarning')],
        ['error', $_('options.steamworksError')]
      ]}
    />
    {#if target === 'electron-mac'}
      <p class="warning">{$_('options.steamworksMacWarning')}</p>
    {/if}
  {:else}
    <p class="note">{$_('options.steamworksUnavailable')}</p>
    <ul class="small dim">
      {#each ['application-win64', 'application-mac', 'application-linux64'] as name}
        <li>{$_(`options.${name}`).replace('{type}', 'Electron')}</li>
      {/each}
    </ul>
    <p class="note">{$_('options.steamworksMacWarning')}</p>
  {/if}
  <p class="note"><a href="https://extensions.turbowarp.org/steamworks" target="_blank" rel="noopener noreferrer">{$_('options.steamworksDocumentation')}</a></p>
{/if}
