<script>
  import {createEventDispatcher, onDestroy} from 'svelte';
  import {_} from '../locales';
  import {createItems, unpackageItems} from './unpackage-files';
  import {PACKAGED_TYPES} from './open-files';
  import downloadURL, {createDownloadURL} from './download-url';
  import formatSize from './format-size';
  import Icon from './Icon.svelte';

  export let files;

  const dispatch = createEventDispatcher();
  const PROBLEMS = {
    'zip-needed': 'unpackage.zipNeeded',
    'saved-while-running': 'unpackage.savedWhileRunning'
  };

  let items = createItems(files);
  let working = false;
  let heading;
  let input;

  const start = async () => {
    working = true;
    while (items.some((item) => item.status === 'waiting')) {
      await unpackageItems(items, {
        onChange: () => {
          items = items;
        }
      });
    }
    working = false;
  };
  start();

  $: done = items.filter((item) => item.status === 'done');
  $: settled = items.filter((item) => item.status !== 'waiting' && item.status !== 'busy').length;
  $: if (working) {
    heading = $_('unpackage.working').replace('{done}', Math.min(settled + 1, items.length)).replace('{total}', items.length);
  } else if (!done.length) {
    heading = $_('unpackage.none');
  } else if (items.length === 1) {
    heading = $_('unpackage.oneReady');
  } else {
    heading = $_('unpackage.ready').replace('{done}', done.length).replace('{total}', items.length);
  }

  export const add = (chosen) => {
    items = [...items, ...createItems(Array.from(chosen))];
    if (!working) start();
  };

  const cancel = () => {
    items = items.map((item) => (item.status === 'waiting' ? Object.assign(item, {status: 'cancelled'}) : item));
  };

  const describe = (item) => {
    if (item.status === 'done') {
      return $_('unpackage.from').replace('{size}', formatSize(item.project.size)).replace('{name}', item.name);
    }
    if (item.status === 'failed') return $_(PROBLEMS[item.problem] || 'unpackage.noProject');
    if (item.status === 'project') return $_('unpackage.isProject');
    if (item.status === 'cancelled') return $_('unpackage.cancelled');
    return $_(item.status === 'busy' ? 'unpackage.busy' : 'unpackage.waiting');
  };

  const download = (item) => {
    const url = createDownloadURL(item.project);
    downloadURL(item.project.name, url);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const downloadAll = async () => {
    for (const item of done) {
      download(item);
      // Browsers drop downloads that start at the same moment.
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  };
  const choose = () => {
    input.value = '';
    input.click();
  };

  onDestroy(() => {
    cancel();
  });
</script>

<style>
  .unpackage {
    max-width: 860px;
    margin: 20px auto 0;
  }
  .head {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 14px;
  }
  h1 {
    flex: 1 1 240px;
  }
  .files {
    margin: 20px 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: 20px 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 14px 0;
    border-top: 1px solid var(--border);
  }
  li:first-child {
    border-top: 0;
  }
  li > div {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .ok {
    color: var(--ok);
  }
  .bad {
    color: var(--bad);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .permission {
    margin-top: 28px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }
  @media (max-width: 760px) {
    .unpackage {
      margin-top: 4px;
    }
    li {
      grid-template-columns: 20px 1fr;
    }
    .actions:not(:empty) {
      grid-column: 2;
    }
  }
</style>

<div class="unpackage">
  <div class="head">
    <h1 role="status">{heading}</h1>
    {#if working && items.length > 1}
      <button class="button" on:click={cancel}>{$_('start.cancel')}</button>
    {:else if !working}
      <button class="button" on:click={choose}>{$_('unpackage.add')}</button>
      {#if done.length > 1}
        <button class="button primary" on:click={downloadAll}><Icon name="download" size={18} />{$_('unpackage.downloadAll')}</button>
      {/if}
    {/if}
  </div>
  <input hidden type="file" multiple accept={PACKAGED_TYPES.join(',')} bind:this={input} on:change={(e) => add(e.target.files)}>

  <ul class="files">
    {#each items as item}
      <li>
        <span class:ok={item.status === 'done'} class:bad={item.status === 'failed'}>
          {#if item.status === 'done'}<Icon name="circle-check" />{:else if item.status === 'failed'}<Icon name="circle-alert" />{:else}<Icon name="file-code" />{/if}
        </span>
        <div>
          <b>{item.project ? item.project.name : item.name}</b>
          <p class="small dim">{describe(item)}</p>
        </div>
        <div class="actions">
          {#if item.status === 'done'}
            <button class="button" on:click={() => dispatch('package', item.project)}>{$_('unpackage.again')}</button>
            <button class="button" class:primary={done.length === 1} on:click={() => download(item)}>{$_('unpackage.download')}</button>
          {:else if item.status === 'project'}
            <button class="button" on:click={() => dispatch('package', item.file)}>{$_('unpackage.packageIt')}</button>
          {:else if item.problem === 'zip-needed'}
            <button class="button" on:click={choose}>{$_('unpackage.chooseZip')}</button>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
  <button class="link" on:click={() => dispatch('leave')}><Icon name="arrow-left" size={15} />{$_('package.back')}</button>
  <p class="faint permission">{$_('unpackage.permission')}</p>
</div>
