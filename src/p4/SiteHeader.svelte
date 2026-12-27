<script>
  import {_} from '../locales';
  import Icon from './Icon.svelte';
  import logo from './logo.png';

  export let site;

  $: links = [
    ['gamepad-2', $_('site.projects'), '/explore'],
    ['users', $_('site.community'), '/posts'],
    ['hammer', $_('site.workshop'), '/themes']
  ];
</script>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 10;
    height: 50px;
    display: grid;
    grid-template-columns: 1fr minmax(0, 560px) 1fr;
    gap: 24px;
    padding: 0 16px;
    background: var(--bar);
    background-image: var(--bar-image);
    color: var(--accent-contrast);
    font-weight: 700;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  nav, .brand, nav a, .create, form {
    display: flex;
    align-items: center;
  }
  .brand {
    gap: 9px;
    padding-inline-end: 14px;
    font-size: 18px;
    letter-spacing: -0.02em;
  }
  img {
    width: 34px;
    height: 34px;
  }
  nav a:not(.brand) {
    align-self: stretch;
    gap: 8px;
    padding: 0 14px;
  }
  nav a:not(.brand):hover, nav a.current {
    background: rgba(0, 0, 0, 0.16);
  }
  :focus-visible {
    outline-color: currentColor;
    outline-offset: -3px;
  }
  form {
    position: relative;
  }
  form :global(svg) {
    position: absolute;
    inset-inline-start: 13px;
    pointer-events: none;
  }
  input {
    width: 100%;
    height: 36px;
    padding: 0 14px;
    padding-inline-start: 38px;
    border: 0;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.12);
    font-weight: 600;
  }
  input::placeholder {
    color: inherit;
    opacity: 1;
  }
  .create {
    place-self: center end;
    gap: 6px;
    height: 34px;
    padding: 0 14px 0 10px;
    border-radius: 8px;
    background: var(--accent-contrast);
    color: color-mix(in srgb, var(--accent) 84%, #000);
  }
  @media (max-width: 960px) {
    nav a:not(.brand) :global(svg) {
      display: none;
    }
    nav a:not(.brand) {
      padding: 0 9px;
    }
  }
  @media (max-width: 760px) {
    header {
      height: 56px;
      grid-template-columns: auto 1fr;
      gap: 8px;
      padding: 0 12px;
    }
    .brand span, nav a:not(.brand), .create {
      display: none;
    }
    .brand {
      padding: 0;
    }
    input {
      height: 40px;
      font-size: 16px;
    }
  }
</style>

<header>
  <nav>
    <a class="brand" href={`${site}/`} aria-label="MistWarp"><img src={logo} alt=""><span>MistWarp</span></a>
    {#each links as [icon, text, path]}
      <a href={site + path} class:current={icon === 'hammer'}><Icon name={icon} size={18} />{text}</a>
    {/each}
  </nav>
  <form role="search" action={`${site}/search`}>
    <Icon name="search" size={17} />
    <input name="q" autocomplete="off" placeholder={$_('site.search')} aria-label={$_('site.search')}>
  </form>
  <a class="create" href="https://editor.mistwarp.org/"><Icon name="plus" size={18} />{$_('site.create')}</a>
</header>
