<script>
  import {CannotAccessProjectError, OutdatedPackagerError, UnknownNetworkError, UserError} from '@packager/common/errors';
  import {error} from './stores';
  import {FEEDBACK_PRIMARY} from '../packager/brand';
  import {_} from '../locales/';
  import ComplexMessage from './ComplexMessage.svelte';
  import Icon from './Icon.svelte';

  export let help = '';

  $: if ($error && !($error instanceof UserError)) console.error($error);
</script>

<style>
  .error {
    display: flex;
    gap: 10px;
    margin-top: 14px;
    text-align: start;
    overflow-wrap: anywhere;
  }
  .icon {
    color: var(--bad);
  }
  .body {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  summary {
    cursor: pointer;
    color: var(--accent-text);
    font-weight: 600;
  }
</style>

<div role="alert">
  {#if $error}
    <div class="error">
      <span class="icon"><Icon name="circle-alert" /></span>
      <div class="body small">
        {#if $error instanceof UserError}
          <p>{$error.message}</p>
        {:else if $error instanceof UnknownNetworkError}
          <p>
            <ComplexMessage
              message={$_('p4.networkError')}
              values={{url: {text: $error.url, href: $error.url, newTab: true}}}
            />
          </p>
        {:else if $error instanceof OutdatedPackagerError}
          <p>{$_('p4.outdated')}</p>
          <p><button class="link" on:click={() => location.reload()}>{$_('p4.refresh')}</button></p>
        {:else if $error instanceof CannotAccessProjectError}
          <p>{$_('p4.cannotAccessProject')}</p>
          <p>{$_('select.unsharedProjectsWorkaround')}</p>
          <p>{$_('p4.cannotAccessProjectCaching')}</p>
        {:else}
          <b>{$_('package.unknownError')}</b>
          <details>
            <summary>{$_('package.showDetails')}</summary>
            <p>{$error}</p>
            <p><a href={FEEDBACK_PRIMARY.link}>{$_('p4.reportBug')}</a></p>
          </details>
        {/if}
        {#if help && !($error instanceof UserError)}<p class="dim">{help}</p>{/if}
      </div>
    </div>
  {/if}
</div>
