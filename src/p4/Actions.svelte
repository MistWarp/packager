<script>
  import {createEventDispatcher} from 'svelte';
  import {_} from '../locales/';
  import {progress, currentTask, error} from './stores';
  import {getJSZip} from '@packager/packager/packager';
  import downloadURL, {createDownloadURL} from './download-url';
  import {isChromeOS} from './environment';
  import formatSize from './format-size';
  import {isWebFormat} from './formats';
  import Icon from './Icon.svelte';
  import ProgressBar from './ProgressBar.svelte';
  import ErrorMessage from './ErrorMessage.svelte';

  export let result;
  export let target;
  export let isPhone = false;

  const dispatch = createEventDispatcher();

  $: note = isWebFormat(target) ? (target === 'html' ? '' : $_('notes.zip')) : $_('notes.app');
  $: doneText = $_(target === 'html' ? 'package.doneHtml' : isWebFormat(target) ? 'package.doneZip' : 'package.doneApp');

  let workaroundInProgress = false;
  const useAlternativeDownloadToBypassChromeOSBugs = async () => {
    // We've had a lot of bug reports about people on Chrome OS devices not being able to download
    // HTML files but being able to download zip files just fine. We're pretty sure that's not our
    // fault so we have to work around it (I want to blame whatever surveillance extensions
    // they're being forced to install).
    workaroundInProgress = true;
    try {
      const JSZip = await getJSZip();
      const zip = new JSZip();
      zip.file(result.filename, result.blob);
      const zippedBlob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE'
      });
      const blobURL = createDownloadURL(zippedBlob);
      downloadURL(result.filename.replace(/\.html$/, '.zip'), blobURL);
      setTimeout(() => URL.revokeObjectURL(blobURL), 4000);
    } catch (e) {
      $error = e;
    }
    workaroundInProgress = false;
  };
</script>

<style>
  .actions {
    display: grid;
    gap: 8px;
    margin-top: 14px;
  }
  .actions .button {
    min-height: 44px;
  }
  .result {
    display: flex;
    gap: 10px;
    margin-top: 14px;
    overflow-wrap: anywhere;
  }
  .result > span {
    color: var(--ok);
  }
  .result > div {
    min-width: 0;
  }
  .note {
    margin-top: 6px;
  }
  .phone {
    display: flex;
    flex-direction: column-reverse;
  }
  .phone .actions {
    margin: 0;
    grid-template-columns: 1fr 2fr;
  }
  .phone .actions.busy {
    grid-template-columns: 1fr;
  }
  .phone .primary {
    order: 1;
  }
  .phone .result, .phone :global([role="progressbar"]), .phone :global(.error) {
    margin: 0 0 12px;
  }
</style>

<div class:phone={isPhone}>
  <div class="actions" class:busy={$progress.visible}>
    {#if $progress.visible}
      <button class="button" on:click={() => currentTask.abort()}>{$_('import.cancel')}</button>
    {:else}
      <button class="button primary" on:click={() => dispatch('pack')}><Icon name="package" size={18} />{$_('options.package')}</button>
      <button class="button" on:click={() => dispatch('preview')}>{$_('options.preview')}</button>
    {/if}
  </div>
  <div>
    {#if $progress.visible}
      <ProgressBar progress={$progress.progress} text={$progress.text} />
    {/if}
    <ErrorMessage help={$_('package.keepSettings')} />
    <div aria-live="polite">
      {#if result}
        <div class="result">
          <span><Icon name="circle-check" /></span>
          <div>
            <b>{$_('package.done').replace('{name}', result.filename)}</b>
            <p class="small dim">{doneText.replace('{size}', formatSize(result.blob.size))}</p>
            <a class="link" href={result.url} download={result.filename}><Icon name="download" size={15} />{$_('package.downloadAgain')}</a>
            {#if isChromeOS && result.filename.endsWith('.html')}
              <button class="link" disabled={workaroundInProgress} on:click={useAlternativeDownloadToBypassChromeOSBugs}>{$_('downloads.useWorkaround')}</button>
            {/if}
          </div>
        </div>
      {/if}
    </div>
    {#if note && !isPhone && !result && !$progress.visible}<p class="note">{note}</p>{/if}
  </div>
</div>
