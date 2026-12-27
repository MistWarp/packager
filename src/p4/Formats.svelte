<script>
  import {_} from '../locales/';
  import Icon from './Icon.svelte';
  import {MAIN_FORMATS, OTHER_FORMATS, getOtherFormatName} from './formats';

  export let target;
  export let isPhone = false;

  let showOthers = false;
  $: if (!MAIN_FORMATS.some((format) => format.target === target)) showOthers = true;
</script>

<style>
  .main {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 10px;
    margin: 12px 0 6px;
  }
  label {
    position: relative;
    cursor: pointer;
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .main label {
    display: grid;
    align-content: start;
    gap: 3px;
    padding: 13px;
    border-radius: 12px;
    background: var(--card);
  }
  .main label:hover {
    background: var(--raised);
  }
  label > span {
    display: grid;
    min-width: 0;
  }
  .main .icon {
    margin-bottom: 5px;
    color: var(--dim);
  }
  .main .check {
    position: absolute;
    top: 13px;
    inset-inline-end: 12px;
  }
  .check {
    visibility: hidden;
  }
  .selected .check {
    visibility: visible;
  }
  .main .selected, .main .selected:hover {
    background: var(--accent-soft);
  }
  .selected .icon, .selected .check, .selected b {
    color: var(--accent-text);
  }
  label:has(input:focus-visible) {
    outline: 2px solid var(--accent-text);
    outline-offset: 2px;
  }
  .others label, .phone label {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 44px;
    padding: 6px 0;
    border-top: 1px solid var(--border);
  }
  .phone label {
    min-height: 60px;
  }
  .others label:first-of-type, .phone label:first-of-type {
    border-top: 0;
  }
  .others label > span, .phone label > span:not(.icon):not(.check) {
    flex: 1;
  }
  .others b {
    font-weight: 400;
  }
  .others .check {
    flex: none;
  }
  @media (min-width: 761px) and (max-width: 1100px) {
    .main {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>

<fieldset>
  <legend class:visually-hidden={isPhone}>{#if isPhone}{$_('package.format')}{:else}<h2>{$_('package.format')}</h2>{/if}</legend>
  <div class={isPhone ? 'phone' : 'main'}>
    {#each MAIN_FORMATS as format (format.target)}
      <label class:selected={target === format.target}>
        <input type="radio" name="format" value={format.target} bind:group={target}>
        <span class="icon"><Icon name={format.icon} size={22} /></span>
        <span><b>{$_(`formats.${format.key}`)}</b><span class="faint">{$_(`formats.${format.key}Help`)}</span></span>
        <span class="check"><Icon name="check" size={16} /></span>
      </label>
    {/each}
  </div>
  <button class="link" aria-expanded={showOthers} on:click={() => { showOthers = !showOthers; }}>
    {$_(showOthers ? 'package.fewerFormats' : 'package.moreFormats')}
    <Icon name={showOthers ? 'chevron-up' : 'chevron-down'} size={15} />
  </button>
  {#if showOthers}
    <div class="others">
      {#each OTHER_FORMATS as format (format.target)}
        <label class:selected={target === format.target}>
          <input type="radio" name="format" value={format.target} bind:group={target}>
          <span><b>{getOtherFormatName(format, $_)}</b></span>
          <span class="check"><Icon name="check" size={16} /></span>
        </label>
      {/each}
    </div>
  {/if}
</fieldset>
