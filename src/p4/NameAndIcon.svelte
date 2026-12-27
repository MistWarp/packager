<script>
  import {_} from '../locales/';
  import ImagePicker from './ImagePicker.svelte';

  export let name;
  export let icon;
</script>

<style>
  .name-and-icon {
    display: flex;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 14px 18px;
    margin-top: 22px;
  }
  label {
    flex: 1 1 190px;
    display: grid;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
  }
  input {
    font-weight: 400;
  }
</style>

<div class="name-and-icon">
  <label>
    {$_('options.pageTitle')}
    <input class="input" type="text" bind:value={name}>
  </label>
  <ImagePicker bind:file={icon} buttonText={$_('package.changeIcon')} />
</div>
