<script>
  import LearnMore from './LearnMore.svelte';

  export let label;
  export let value;
  export let choices;
  export let slug = '';
</script>

<label class="row">
  <span>{label}{#if slug} <LearnMore {slug} />{/if}</span>
  <select class="select wide" bind:value>
    {#each choices as [id, name] (id)}
      <option value={id}>{name}</option>
    {/each}
  </select>
</label>
