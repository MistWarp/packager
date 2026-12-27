<script>
  import {_} from '../locales';
  import {onDestroy} from 'svelte';

  const ACCEPT = ['.png', '.jpg', '.jpeg', '.bmp', '.svg', '.ico', '.gif'];

  export let file;
  export let buttonText = '';
  let url = null;

  const release = () => {
    if (url) URL.revokeObjectURL(url);
    url = null;
  };
  $: {
    release();
    if (file) url = URL.createObjectURL(file);
  }
  onDestroy(release);

  const setFile = (chosen) => {
    if (chosen && ACCEPT.some((ext) => chosen.name.toLowerCase().endsWith(ext))) {
      file = chosen;
    }
  };

  let input;
  const choose = () => {
    input.value = '';
    input.click();
  };
  const handleDrop = (e) => {
    if (e.dataTransfer.files.length) {
      e.preventDefault();
      e.stopPropagation();
      setFile(e.dataTransfer.files[0]);
    }
  };
</script>

<style>
  .image {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
  }
  img {
    width: 40px;
    height: 40px;
    object-fit: contain;
    border-radius: 8px;
    background: var(--field);
  }
</style>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<span class="image" on:drop={handleDrop}>
  {#if url}
    <img src={url} alt={$_('fileInput.selected').replace('{file}', file.name || '')}>
    <button class="button" on:click={() => { file = null; }}>{$_('fileInput.clear')}</button>
  {/if}
  <button class="button" on:click={choose}>{buttonText || $_('fileInput.select')}</button>
  <input hidden type="file" accept={ACCEPT.join(',')} bind:this={input} on:change={(e) => setFile(e.target.files[0])}>
</span>
