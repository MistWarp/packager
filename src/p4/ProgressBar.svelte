<script>
  export let progress = 0;
  export let text = '';
</script>

<style>
  .track {
    height: 6px;
    margin-top: 9px;
    border-radius: 99px;
    background: var(--raised);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    background: var(--accent-text);
  }
</style>

<div role="progressbar" aria-label={text} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress * 100)}>
  <div class="small dim">{text}</div>
  <div class="track"><div class="fill" style:width={`${progress * 100}%`}></div></div>
</div>
