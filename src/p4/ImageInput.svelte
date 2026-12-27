<script>
  import ImagePicker from './ImagePicker.svelte';

  export let file;
  export let label;
</script>

<div class="row">
  <span>{label}</span>
  <ImagePicker bind:file />
</div>
