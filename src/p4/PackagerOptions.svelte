<script>
  import {createEventDispatcher, onDestroy, tick} from 'svelte';
  import {_} from '../locales/';
  import writablePersistentStore from './persistent-store';
  import fileStore from './file-store';
  import {progress, currentTask, error} from './stores';
  import Preview from './preview';
  import deepClone from './deep-clone';
  import Packager from '@packager/packager/web/export';
  import {UserError} from '@packager/common/errors';
  import Task from './task';
  import downloadURL, {createDownloadURL} from './download-url';
  import {recursivelySerializeBlobs, recursivelyDeserializeBlobs} from './blob-serializer';
  import {readAsText} from '@packager/common/readers';
  import merge from './merge';
  import cleanOptions from '@packager/settings/clean-options';
  import formatSize from './format-size';
  import {APP_NAME} from '../packager/brand';
  import {assignCloudServer, getCloudId, keepOwnCloudId} from './cloud-assignment';
  import Icon from './Icon.svelte';
  import NameAndIcon from './NameAndIcon.svelte';
  import Formats from './Formats.svelte';
  import {getFormatName, isWebFormat} from './formats';
  import findInvalidTab from './invalid-settings';
  import PlayerPicture from './PlayerPicture.svelte';
  import Actions from './Actions.svelte';
  import LookOptions from './LookOptions.svelte';
  import PlayingOptions from './PlayingOptions.svelte';
  import ControlOptions from './ControlOptions.svelte';
  import CloudOptions from './CloudOptions.svelte';
  import AppOptions from './AppOptions.svelte';
  import AdvancedOptions from './AdvancedOptions.svelte';

  export let projectData;
  export let title;

  const dispatch = createEventDispatcher();

  const cloudVariables = projectData.project.analysis.stageVariables
    .filter(i => i.isCloud)
    .map(i => i.name);

  const defaultOptions = Packager.DEFAULT_OPTIONS();
  defaultOptions.projectId = projectData.projectId || `p4-${projectData.uniqueId}`;
  defaultOptions.custom.csp = defaultOptions.custom.csp || "default-src * 'self' 'unsafe-inline' 'unsafe-eval' data: blob:";
  for (const variable of cloudVariables) {
    defaultOptions.cloudVariables.custom[variable] = 'ws';
  }
  // Without its own option for the cloud ID, the packaging engine would send the file name to our server.
  const cloudAssignment = 'projectId' in defaultOptions.cloudVariables ?
    assignCloudServer(projectData) :
    {cloudHost: defaultOptions.cloudVariables.cloudHost, id: null};
  defaultOptions.cloudVariables.cloudHost = cloudAssignment.cloudHost;
  defaultOptions.app.packageName = Packager.getDefaultPackageNameFromFileName(projectData.title);
  defaultOptions.app.windowTitle = Packager.getWindowTitleFromFileName(projectData.title);
  defaultOptions.extensions = projectData.project.analysis.extensions;
  const options = writablePersistentStore(`PackagerOptions.${projectData.uniqueId}`, defaultOptions);

  cleanOptions($options, defaultOptions);
  // Compatibility with https://github.com/TurboWarp/packager/commit/f66199abd1c896c11aa69247275a1594fdfc95b8
  $options.extensions = $options.extensions.map(i => {
    if (typeof i === 'object' && i) return i.url || '';
    return i;
  });

  const hasMagicComment = (magic) => projectData.project.analysis.stageComments.find(
    (text) => text.split('\n').find((line) => line.endsWith(magic))
  );
  const hasSettingsStoredInProject = hasMagicComment(' // _twconfig_');

  let result = null;
  let previewer = null;
  const resetResult = () => {
    previewer = null;
    if (result) {
      URL.revokeObjectURL(result.url);
    }
    result = null;
  };
  $: if (previewer) {
    previewer.setProgress($progress.progress, $progress.text);
  }
  $: $options, resetResult(), currentTask.abort(), error.set(null);

  const icon = fileStore.writableFileStore(`PackagerOptions.icon.${projectData.uniqueId}`);
  $: $options.app.icon = $icon;

  const customCursorIcon = fileStore.writableFileStore(`PackagerOptions.customCursorIcon.${projectData.uniqueId}`);
  $: $options.cursor.custom = $customCursorIcon;

  const loadingScreenImage = fileStore.writableFileStore(`PackagerOptions.loadingScreenImage.${projectData.uniqueId}`);
  $: $options.loadingScreen.image = $loadingScreenImage;

  $: title = $options.app.windowTitle;

  const setOptions = (newOptions) => {
    $options = newOptions;
    $icon = $options.app.icon;
    $customCursorIcon = $options.cursor.custom;
    $loadingScreenImage = $options.loadingScreen.image;
  };

  const runPackager = async (task, options) => {
    const packager = new Packager();
    packager.options = options;
    packager.project = projectData.project;

    task.addEventListener('abort', () => {
      packager.abort();
    });

    task.setProgressText($_('progress.loadingScripts'));

    packager.addEventListener('fetch-extensions', ({detail}) => {
      task.setProgressText($_('progress.downloadingExtensions'));
      task.setProgress(detail.progress);
    });
    packager.addEventListener('large-asset-fetch', ({detail}) => {
      let thing;
      if (detail.asset.startsWith('nwjs-')) {
        thing = 'NW.js';
      } else if (detail.asset.startsWith('electron-')) {
        thing = 'Electron';
      } else if (detail.asset === 'webview-mac') {
        thing = 'WKWebView';
      } else if (detail.asset === 'steamworks.js') {
        thing = 'Steamworks.js';
      }
      if (thing) {
        task.setProgressText($_('progress.loadingLargeAsset').replace('{thing}', thing));
      }
      task.setProgress(detail.progress);
    });
    packager.addEventListener('zip-progress', ({detail}) => {
      task.setProgressText($_('progress.compressingProject'));
      task.setProgress(detail.progress);
    });

    const result = await packager.package();
    result.blob = new Blob([result.data], {
      type: result.type
    });
    result.url = createDownloadURL(result.blob);
    return result;
  };

  const hasInvalidSettings = async () => {
    const invalidTab = findInvalidTab($options, cloudVariables.length > 0);
    if (!invalidTab) return false;
    if (isPhone) {
      page = invalidTab;
    } else {
      tabId = invalidTab;
    }
    await tick();
    const field = root.querySelector('input:invalid');
    if (field) field.focus();
    return true;
  };

  const startTask = () => {
    resetResult();
    $error = null;
    return new Task();
  };
  const getPackagingOptions = () => {
    const optionsClone = deepClone($options);
    optionsClone.csp = optionsClone.custom.csp;
    optionsClone.cloudVariables.projectId = getCloudId(cloudAssignment, optionsClone, defaultOptions);
    return optionsClone;
  };

  const pack = async () => {
    if (await hasInvalidSettings()) {
      $error = new UserError($_('package.invalid'));
      return;
    }
    const task = startTask();
    try {
      result = await task.do(runPackager(task, getPackagingOptions()));
      task.done();
    } catch (e) {
      // The task already reported this.
      return;
    }
    // Some browsers (notably Safari) may block downloads triggered after an async operation
    // because the original user gesture no longer counts as active.
    // In that case, the download link will still work.
    try {
      downloadURL(result.filename, result.url);
    } catch (e) {
      console.warn('Automatic download failed; use the download link.', e);
    }
  };

  const preview = async () => {
    const task = startTask();
    let opened;
    try {
      opened = new Preview();
    } catch (e) {
      task.error(new UserError($_('package.previewBlocked')));
      return;
    }
    previewer = opened;
    try {
      const {blob, url} = await task.do(runPackager(task, {...getPackagingOptions(), target: 'html'}));
      URL.revokeObjectURL(url);
      task.done();
      opened.setContent(blob);
    } catch (e) {
      opened.close();
    }
  };

  const resetOptions = (properties) => {
    for (const key of properties) {
      let current = $options;
      let defaults = defaultOptions;
      const parts = key.split('.');
      const lastPart = parts.pop();
      for (const i of parts) {
        current = current[i];
        defaults = defaults[i];
      }
      current[lastPart] = deepClone(defaults[lastPart]);
    }
    $options = $options;
  };

  const resetAll = () => {
    if (confirm($_('reset.confirmAll'))) {
      resetOptions(Object.keys($options));
      $icon = null;
      $customCursorIcon = null;
      $loadingScreenImage = null;
    }
  };

  const resetTab = ({reset}) => {
    if (confirm($_('reset.confirm'))) {
      if (reset.includes('loadingScreen')) $loadingScreenImage = null;
      if (reset.includes('cursor')) $customCursorIcon = null;
      resetOptions(reset);
    }
  };

  const exportOptions = async () => {
    const exported = await recursivelySerializeBlobs($options);
    const blob = new Blob([JSON.stringify(exported)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const formattedAppName = APP_NAME
      .replace(/[^a-z0-9 ]/gi, '')
      .replace(/ /g, '-')
      .toLowerCase();
    downloadURL(`${formattedAppName}-settings.json`, url);
    URL.revokeObjectURL(url);
  };

  export const importOptionsFromFile = async (file) => {
    $error = null;
    let parsed;
    try {
      parsed = JSON.parse(await readAsText(file));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Not an object');
    } catch (e) {
      $error = new UserError($_('package.badSettings'));
      return;
    }
    try {
      const usesAutomaticId = Boolean(parsed.cloudVariables && parsed.cloudVariables.projectId);
      const deserialized = recursivelyDeserializeBlobs(parsed);
      const copiedDefaultOptions = deepClone(defaultOptions);
      const mergedWithDefaults = merge(deserialized, copiedDefaultOptions);

      cleanOptions(mergedWithDefaults, defaultOptions);
      keepOwnCloudId(mergedWithDefaults, usesAutomaticId, $options);

      const isUnsafe = Packager.usesUnsafeOptions(mergedWithDefaults);
      if (!isUnsafe || confirm($_('options.confirmImportUnsafe'))) {
        setOptions(mergedWithDefaults);
      }
    } catch (e) {
      $error = e;
    }
  };
  let settingsInput;
  const importOptions = () => {
    settingsInput.value = '';
    settingsInput.click();
  };

  $: showsApp = !isWebFormat($options.target) || projectData.project.analysis.usesSteamworks;
  $: tabs = [
    {
      id: 'look',
      name: $_('package.look'),
      help: $_('package.lookHelp'),
      component: LookOptions,
      reset: ['loadingScreen', 'appearance', 'monitors']
    },
    {
      id: 'playing',
      name: $_('package.playing'),
      help: $_('package.playingHelp')
        .replace('{fps}', $options.framerate)
        .replace('{width}', $options.stageWidth)
        .replace('{height}', $options.stageHeight),
      component: PlayingOptions,
      reset: [
        'autoplay', 'turbo', 'framerate', 'interpolation', 'highQualityPen', 'maxClones', 'fencing', 'miscLimits',
        'stageWidth', 'stageHeight', 'resizeMode', 'username', 'closeWhenStopped'
      ]
    },
    {
      id: 'controls',
      name: $_('package.controls'),
      help: $_('package.controlsHelp'),
      component: ControlOptions,
      reset: ['controls', 'cursor', 'chunks']
    },
    {
      id: 'cloud',
      name: $_('options.cloudVariables'),
      help: $_(cloudVariables.length ? 'package.cloudHelp' : 'package.cloudNone'),
      component: CloudOptions,
      reset: cloudVariables.length ? ['cloudVariables'] : []
    },
    ...(showsApp ? [{
      id: 'app',
      name: $_('package.app'),
      help: $_('package.appHelp').replace('{version}', $options.app.version),
      component: AppOptions,
      reset: [
        'app.packageName', 'app.version', 'app.windowMode', 'app.escapeBehavior', 'app.windowControls', 'steamworks'
      ]
    }] : []),
    {
      id: 'advanced',
      name: $_('package.advanced'),
      help: $_('package.advancedHelp'),
      component: AdvancedOptions,
      reset: [
        'compiler', 'extensions', 'bakeExtensions', 'custom', 'projectId', 'packagedRuntime', 'maxTextureDimension'
      ]
    }
  ];

  const phoneMedia = window.matchMedia('(max-width: 760px)');
  let isPhone = phoneMedia.matches;
  const updateLayout = () => {
    isPhone = phoneMedia.matches;
  };
  phoneMedia.addListener(updateLayout);

  let root;
  let tabId = 'look';
  let page = '';
  $: tab = tabs.find(({id}) => id === (isPhone ? page : tabId)) || (isPhone ? null : tabs[0]);
  $: if (page && !['format', 'saved'].includes(page) && !tabs.some(({id}) => id === page)) page = '';
  $: if (!tabs.some(({id}) => id === tabId)) tabId = 'look';
  $: optionProps = {options, defaultOptions, cloudVariables, cloudAssignment, projectData};

  const openPage = async (id) => {
    const previous = page;
    page = id;
    await tick();
    window.scrollTo(0, 0);
    const target = root.querySelector(id ? '.back' : `[data-page="${previous}"]`);
    if (target) target.focus();
  };

  const moveBetweenTabs = async (e) => {
    const step = {ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (!step) return;
    e.preventDefault();
    const direction = getComputedStyle(root).direction === 'rtl' ? -step : step;
    const index = tabs.findIndex(({id}) => id === tabId);
    tabId = tabs[(index + direction + tabs.length) % tabs.length].id;
    await tick();
    root.querySelector('[role="tab"][aria-selected="true"]').focus();
  };

  let menuOpen = false;
  let menu;
  const closeMenu = (e) => {
    if (menuOpen && !(menu && menu.contains(e.target))) menuOpen = false;
  };
  const closeMenuWithKey = (e) => {
    if (menuOpen && e.key === 'Escape') {
      menuOpen = false;
      if (menu) menu.querySelector('button').focus();
    }
  };
  $: savedSettingsActions = [
    [$_('options.export'), exportOptions],
    [$_('options.import'), importOptions],
    [$_('options.resetAll'), resetAll]
  ];

  $: formatName = getFormatName($options.target, $_);
  $: fileDetails = `${projectData.uniqueId.startsWith('@') ? `${projectData.uniqueId.substring(1)}, ` : ''}${formatSize(projectData.size)}`;

  onDestroy(() => {
    phoneMedia.removeListener(updateLayout);
    if (result) {
      URL.revokeObjectURL(result.url);
    }
  });
</script>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .head > div:first-child {
    flex: 1;
    min-width: 0;
  }
  .menu {
    position: relative;
  }
  .menu-items {
    position: absolute;
    inset-inline-end: 0;
    top: calc(100% + 6px);
    z-index: 5;
    min-width: 200px;
    padding: 6px;
    border-radius: 12px;
    background: var(--card);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  }
  .menu-items button {
    display: block;
    width: 100%;
    padding: 10px 12px;
    border-radius: 8px;
    font-weight: 600;
  }
  .menu-items button:hover {
    background: var(--raised);
  }
  .columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    align-items: start;
    gap: 44px;
    margin-top: 26px;
  }
  .settings-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 14px;
    margin-top: 30px;
  }
  .tabs {
    display: flex;
    gap: 22px;
    box-shadow: inset 0 -1px 0 var(--border);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tabs button {
    padding: 10px 1px;
    border-bottom: 2px solid transparent;
    color: var(--dim);
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
  }
  .tabs button:focus-visible {
    outline-offset: -2px;
  }
  .tabs button:hover, .tabs button[aria-selected="true"] {
    color: var(--text);
  }
  .tabs button[aria-selected="true"] {
    border-bottom-color: var(--accent-text);
  }
  .stored {
    margin-top: 14px;
  }
  aside {
    position: sticky;
    top: 70px;
  }
  .pages {
    margin-top: 12px;
  }
  .pages button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 58px;
    padding: 8px 0;
    border-top: 1px solid var(--border);
  }
  .pages button:first-child {
    border-top: 0;
  }
  .pages span {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .pages b {
    font-size: 15px;
    font-weight: 600;
  }
  .back {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    font-size: 20px;
    font-weight: 700;
  }
  .phone {
    padding-bottom: 200px;
  }
  .saved {
    display: grid;
    gap: 10px;
    margin-top: 12px;
  }
  .bar {
    position: fixed;
    inset: auto 0 0;
    z-index: 5;
    padding: 12px 14px calc(14px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--border);
    background: var(--card);
    max-height: 60vh;
    overflow-y: auto;
  }
  @media (min-width: 761px) and (max-width: 980px) {
    .columns {
      grid-template-columns: minmax(0, 1fr) 260px;
      gap: 26px;
    }
  }
</style>

<svelte:window on:click={closeMenu} on:keydown={closeMenuWithKey} />

<input hidden type="file" accept=".json" bind:this={settingsInput} on:change={(e) => e.target.files[0] && importOptionsFromFile(e.target.files[0])}>

<div bind:this={root}>
  {#if isPhone}
    <div class="phone">
      {#if page}
        <div class="head">
          <button class="back" on:click={() => openPage('')}>
            <Icon name="arrow-left" />
            {page === 'format' ? $_('package.format') : page === 'saved' ? $_('package.savedSettings') : tab ? tab.name : ''}
            <span class="visually-hidden">{$_('package.back')}</span>
          </button>
          {#if tab && tab.reset.length}
            <button class="link" on:click={() => resetTab(tab)}>{$_('reset.reset')}</button>
          {/if}
        </div>
        {#if page === 'format'}
          <Formats bind:target={$options.target} isPhone />
        {:else if page === 'saved'}
          <div class="saved">
            {#each savedSettingsActions as [name, action]}
              <button class="button" on:click={action}>{name}</button>
            {/each}
          </div>
        {:else if tab}
          <svelte:component this={tab.component} {...optionProps} loadingScreenImage={loadingScreenImage} cursorIcon={customCursorIcon} />
        {/if}
      {:else}
        <div class="head">
          <div>
            <h1>{$_('package.title').replace('{name}', $options.app.windowTitle)}</h1>
            <p class="small dim">{fileDetails}</p>
          </div>
          <button class="button" on:click={() => dispatch('leave')}>{$_('package.another')}</button>
        </div>
        <NameAndIcon bind:name={$options.app.windowTitle} bind:icon={$icon} />
        {#if hasSettingsStoredInProject}<p class="warning stored">{$_('options.storedWarning')}</p>{/if}
        <div class="pages">
          {#each [{id: 'format', name: $_('package.format'), help: formatName}, ...tabs, {id: 'saved', name: $_('package.savedSettings'), help: $_('package.savedSettingsHelp')}] as {id, name, help}}
            <button data-page={id} on:click={() => openPage(id)}>
              <span><b>{name}</b><span class="small dim">{help}</span></span>
              <Icon name="chevron-right" />
            </button>
          {/each}
        </div>
      {/if}
    </div>
    <div class="bar">
      <Actions {result} target={$options.target} isPhone on:pack={pack} on:preview={preview} />
    </div>
  {:else}
    <div class="head">
      <div>
        <h1>{$_('package.title').replace('{name}', $options.app.windowTitle)}</h1>
        <p class="small dim">{fileDetails}</p>
      </div>
      <button class="button" on:click={() => dispatch('leave')}>{$_('package.another')}</button>
      <div class="menu" bind:this={menu}>
        <button class="button" aria-expanded={menuOpen} aria-label={$_('package.more')} title={$_('package.more')} on:click={() => { menuOpen = !menuOpen; }}>
          <Icon name="ellipsis" size={18} />
        </button>
        {#if menuOpen}
          <div class="menu-items">
            {#each savedSettingsActions as [name, action]}
              <button on:click={() => { menuOpen = false; action(); }}>{name}</button>
            {/each}
          </div>
        {/if}
      </div>
    </div>
    <div class="columns">
      <div>
        <Formats bind:target={$options.target} />
        <NameAndIcon bind:name={$options.app.windowTitle} bind:icon={$icon} />
        <div class="settings-head">
          <h2>{$_('package.settings')}</h2>
          {#if tab.reset.length}
            <button class="link" on:click={() => resetTab(tab)}>{$_('package.resetTab').replace('{name}', tab.name.toLowerCase())}</button>
          {/if}
        </div>
        <!-- svelte-ignore a11y-interactive-supports-focus -->
        <div class="tabs" role="tablist" aria-label={$_('package.settings')} on:keydown={moveBetweenTabs}>
          {#each tabs as {id, name}}
            <button role="tab" id={`tab-${id}`} aria-controls="tab-panel" aria-selected={id === tab.id} tabindex={id === tab.id ? 0 : -1} on:click={() => { tabId = id; }}>{name}</button>
          {/each}
        </div>
        {#if hasSettingsStoredInProject}<p class="warning stored">{$_('options.storedWarning')}</p>{/if}
        <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${tab.id}`}>
          <svelte:component this={tab.component} {...optionProps} loadingScreenImage={loadingScreenImage} cursorIcon={customCursorIcon} />
        </div>
      </div>
      <aside>
        <PlayerPicture options={$options} />
        <Actions {result} target={$options.target} on:pack={pack} on:preview={preview} />
      </aside>
    </div>
  {/if}
</div>
