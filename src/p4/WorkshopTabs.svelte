<script>
  import {_} from '../locales';
  import Icon from './Icon.svelte';

  export let site;

  $: tabs = [
    ['palette', $_('site.themes'), '/themes'],
    ['puzzle', $_('site.extensions'), '/extensions'],
    ['book-open', $_('site.documentation'), '/docs/'],
    ['package', $_('site.packager'), '/package/']
  ];
</script>

<style>
  .workshop {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  nav {
    display: flex;
    gap: 22px;
    margin-top: 14px;
    box-shadow: inset 0 -1px 0 var(--border);
    overflow-x: auto;
    scrollbar-width: none;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 10px 1px;
    border-bottom: 2px solid transparent;
    color: var(--dim);
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
    text-decoration: none;
  }
  a:focus-visible {
    outline-offset: -2px;
  }
  a:hover, .current {
    color: var(--text);
  }
  .current {
    border-bottom-color: var(--accent-text);
  }
  @media (max-width: 760px) {
    .workshop, nav {
      display: none;
    }
  }
</style>

<p class="workshop">{$_('site.workshop')}</p>
<nav aria-label={$_('site.workshop')}>
  {#each tabs as [icon, text, path]}
    <a href={site + path} class:current={icon === 'package'} aria-current={icon === 'package' ? 'page' : undefined}><Icon name={icon} size={16} />{text}</a>
  {/each}
</nav>
