<script>
  import {createEventDispatcher} from 'svelte';
  import {_} from '../locales';
  import {currentTask, error, progress} from './stores';
  import {PACKAGED_TYPES, PROJECT_TYPES} from './open-files';
  import ErrorMessage from './ErrorMessage.svelte';
  import Icon from './Icon.svelte';
  import ProgressBar from './ProgressBar.svelte';

  export let unpackaging;
  export let packageHref;
  export let initialLink;
  export let rememberedFile;
  export let dropping;

  const dispatch = createEventDispatcher();
  let link = initialLink;
  let input;

  $: accept = unpackaging ? PACKAGED_TYPES : [...PROJECT_TYPES, ...PACKAGED_TYPES];

  const choose = () => {
    input.value = '';
    input.click();
  };
  const submitLink = () => {
    if (link.trim()) {
      dispatch('link', link);
    }
  };
</script>

<style>
  .start {
    max-width: 760px;
    margin: 30px auto 0;
  }
  h1 {
    font-size: 28px;
  }
  .lead {
    margin-top: 6px;
  }
  .drop {
    width: 100%;
    margin-top: 22px;
    padding: 46px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    border-radius: 16px;
    background: var(--card);
    text-align: center;
  }
  button.drop:hover, .dropping {
    background: var(--raised);
  }
  .dropping {
    outline: 2px solid var(--accent-text);
  }
  .drop > :global(svg) {
    margin-bottom: 6px;
    color: var(--accent-text);
  }
  .drop strong {
    font-size: 18px;
  }
  .drop .button {
    margin-top: 12px;
  }
  .loading {
    width: min(360px, 100%);
  }
  form {
    display: flex;
    gap: 10px;
    margin-top: 14px;
  }
  form .input {
    flex: 1;
  }
  .about {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    margin-top: 34px;
  }
  .about h2 {
    margin-bottom: 4px;
    font-size: 16px;
  }
  .supported {
    margin: 20px 0 8px;
  }
  .promise {
    margin-top: 28px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }
  .touch {
    display: none;
  }
  @media (max-width: 760px) {
    .start {
      margin-top: 6px;
    }
    h1 {
      font-size: 22px;
    }
    .drop {
      margin-top: 16px;
      padding: 30px 18px;
    }
    form {
      margin-top: 10px;
    }
    form .input {
      height: 44px;
    }
    .about {
      grid-template-columns: 1fr;
      gap: 18px;
      margin-top: 24px;
    }
    .pointer {
      display: none;
    }
    .touch {
      display: inline;
    }
  }
</style>

<div class="start">
  <h1>{$_(unpackaging ? 'start.unpackageTitle' : 'start.title')}</h1>
  <p class="dim lead">{$_(unpackaging ? 'start.unpackageIntro' : 'start.lead')}</p>

  {#if $progress.visible}
    <div class="drop">
      <div class="loading"><ProgressBar progress={$progress.progress} text={$progress.text} /></div>
      <button class="button" on:click={() => currentTask.abort()}>{$_('start.cancel')}</button>
    </div>
  {:else}
    <!-- TurboWarp Desktop looks for the file-input-option class for special handling, so be careful when modifying this. -->
    <button class="drop file-input-option" class:dropping on:click={choose}>
      <Icon name="file-up" size={40} />
      <strong>
        <span class="pointer">{$_(unpackaging ? 'start.dropPackaged' : 'start.drop')}</span>
        <span class="touch">{$_(unpackaging ? 'start.openPackaged' : 'start.open')}</span>
      </strong>
      <span class="dim">
        {unpackaging ? $_('start.packagedTypes') : $_('start.types').replace('{project}', PROJECT_TYPES.join(', ')).replace('{packaged}', '.html, .zip')}
      </span>
      <span class="button primary">{$_(unpackaging ? 'start.chooseFiles' : 'start.choose')}</span>
    </button>
    {#if rememberedFile && !unpackaging}
      <p><button class="link" on:click={() => dispatch('files', [rememberedFile])}><Icon name="file-up" size={15} />{rememberedFile.name}</button></p>
    {/if}
  {/if}
  <input hidden type="file" multiple accept={accept.join(',')} bind:this={input} on:change={(e) => dispatch('files', e.target.files)}>
  <ErrorMessage />

  {#if unpackaging}
    <p class="small dim supported">{$_('start.supported')}</p>
    {#if packageHref}
      <a class="link" href={packageHref}>{$_('start.packageInstead')}</a>
    {/if}
  {:else}
    <form on:submit|preventDefault={submitLink}>
      <input class="input" type="text" inputmode="url" spellcheck="false" autocomplete="off" bind:value={link} on:input={() => { $error = null; }} placeholder={$_('start.link')} aria-label={$_('start.link')}>
      <button class="button" disabled={$progress.visible}>{$_('start.load')}</button>
    </form>
    <div class="about">
      <div>
        <h2>{$_('start.packageHeading')}</h2>
        <p class="small dim">{$_('start.packageLead')}</p>
      </div>
      <div>
        <h2>{$_('start.unpackageHeading')}</h2>
        <p class="small dim">{$_('start.unpackageLead')}</p>
      </div>
    </div>
  {/if}
  <p class="faint promise">{$_('start.private')} {$_('start.permission')}</p>
</div>
