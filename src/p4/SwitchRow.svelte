<script>
  import LearnMore from './LearnMore.svelte';

  export let label;
  export let description = '';
  export let checked;
  export let slug = '';
  export let help = '';
</script>

<label class="row">
  <span>
    {label}
    {#if slug || help}
      <LearnMore {slug} href={help || undefined} />
    {/if}
    {#if description}<span class="description">{description}</span>{/if}
  </span>
  <input type="checkbox" role="switch" class="switch" bind:checked on:change>
</label>
