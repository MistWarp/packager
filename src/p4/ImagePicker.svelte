<script>
  import {_} from '../locales';
  import {readAsURL} from '@packager/common/readers';

  const ACCEPT = ['.png', '.jpg', '.jpeg', '.bmp', '.svg', '.ico', '.gif'];

  export let file;
  export let buttonText = '';
  let url = null;

  // A data: address, because an SVG opened from a blob: address could run code on this site.
  const showPicture = async (picture) => {
    url = null;
    if (!picture) return;
    const read = await readAsURL(picture);
    if (picture === file) url = read;
  };
  $: showPicture(file);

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
