<script>
  export let label;
  export let value;
</script>

<label class="row">
  <span>{label}</span>
  <span class="color">{value}<input type="color" bind:value></span>
</label>
