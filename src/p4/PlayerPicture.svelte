<script>
  import Icon from './Icon.svelte';

  export let options;

  $: controls = options.controls;
  $: hasBar = controls.greenFlag.enabled || controls.stopAll.enabled || controls.pause.enabled;
  $: width = options.stageWidth || 480;
  $: height = options.stageHeight || 360;
</script>

<style>
  .player {
    position: relative;
    border-radius: 12px;
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 30px;
    padding: 0 9px;
  }
  .fullscreen {
    margin-inline-start: auto;
  }
  .corner {
    position: absolute;
    top: 8px;
    left: 8px;
  }
  .stage {
    display: grid;
    place-items: center;
    max-height: 340px;
    width: 100%;
    background: #fff;
  }
  .flag {
    display: grid;
    place-items: center;
    width: 74px;
    height: 74px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.72);
    color: #4cbf56;
  }
  .list {
    display: grid;
    gap: 6px;
    justify-self: start;
    align-self: start;
    padding: 10px;
  }
  .list i {
    display: block;
    width: 46px;
    height: 13px;
    border-radius: 4px;
  }
</style>

<div class="player" style:background-color={options.appearance.background} style:color={options.appearance.foreground} aria-hidden="true">
  {#if hasBar}
    <div class="bar">
      {#if controls.greenFlag.enabled}<span style:color="#4cbf56"><Icon name="flag" size={16} /></span>{/if}
      {#if controls.pause.enabled}<span style:color="#ffae00"><Icon name="pause" size={16} /></span>{/if}
      {#if controls.stopAll.enabled}<span style:color="#ec5959"><Icon name="octagon" size={16} /></span>{/if}
      {#if controls.fullscreen.enabled}<span class="fullscreen"><Icon name="maximize" size={15} /></span>{/if}
    </div>
  {/if}
  <div class="stage" style:aspect-ratio={`${width} / ${height}`}>
    {#if options.autoplay}
      <div class="list"><i style:background-color={options.monitors.variableColor}></i><i style:background-color={options.monitors.listColor}></i></div>
    {:else}
      <div class="flag"><Icon name="flag" size={34} /></div>
    {/if}
  </div>
  {#if !hasBar && controls.fullscreen.enabled}<span class="corner" style:color="#333"><Icon name="maximize" size={15} /></span>{/if}
</div>
