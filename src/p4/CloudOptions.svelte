<script>
  import {_} from '../locales/';
  import SwitchRow from './SwitchRow.svelte';
  import SelectRow from './SelectRow.svelte';
  import {TURBOWARP_SERVER, getCloudId} from './cloud-assignment';

  export let options;
  export let defaultOptions;
  export let cloudVariables;
  export let cloudAssignment;

  $: choices = [
    ['ws', $_('options.cloudVariables-ws')],
    ['local', $_('options.cloudVariables-local')],
    ['', $_('options.cloudVariables-ignore')]
  ];
  $: mode = $options.cloudVariables.mode;
</script>

{#if cloudVariables.length > 0}
  <SelectRow
    label={$_('options.mode')}
    bind:value={$options.cloudVariables.mode}
    choices={[...choices, ['custom', $_('options.cloudVariables-custom')]]}
  />
  <p class="note">{$_(`options.cloudVariables-${mode || 'ignore'}-help`)}</p>
  {#if mode === 'custom'}
    {#each cloudVariables as variable (variable)}
      <SelectRow label={variable} bind:value={$options.cloudVariables.custom[variable]} {choices} />
    {/each}
  {/if}
  {#if mode === 'ws' || mode === 'custom'}
    <label class="row">
      <span>{$_('options.cloudVariablesHost')}</span>
      <!-- Examples of valid values: -->
      <!-- wss://clouddata.turbowarp.org -->
      <!-- ws:localhost:8080 -->
      <input class="input wide" type="text" required bind:value={$options.cloudVariables.cloudHost} pattern="wss?:.*">
    </label>
    {#if getCloudId(cloudAssignment, $options, defaultOptions)}
      <p class="note">{$_('options.cloudSharing-help')} {$_('options.cloudSharing-page')}</p>
      <p class="note">{$_('options.cloudSharing-earlier')}</p>
      <button class="button" on:click={() => { $options.cloudVariables.cloudHost = TURBOWARP_SERVER; }}>{$_('options.cloudSharing-useTurboWarp')}</button>
    {:else}
      <p class="note">{$_('options.cloudSharing-id').replace('{id}', $options.projectId)}</p>
    {/if}
    <p class="note">{$_('options.cloudSharing-privacy').replace('{server}', $options.cloudVariables.cloudHost.replace(/^wss?:\/\//, ''))}</p>
  {/if}
  <SwitchRow
    label={$_('options.specialCloudBehaviors')}
    slug="packager/special-cloud-behaviors"
    bind:checked={$options.cloudVariables.specialCloudBehaviors}
  />
  <SwitchRow
    label={$_('options.unsafeCloudBehaviors')}
    slug="packager/special-cloud-behaviors#eval"
    bind:checked={$options.cloudVariables.unsafeCloudBehaviors}
  />
  {#if $options.cloudVariables.unsafeCloudBehaviors}
    <p class="warning">{$_('options.unsafeCloudBehaviorsWarning')}</p>
  {/if}
  <p class="note">{$_('options.implicitCloudHint').replace('{cloud}', '☁')}</p>
{:else}
  <p class="note">{$_('options.noCloudVariables')}</p>
{/if}
