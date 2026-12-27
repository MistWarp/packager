<script>
  import {_} from '../locales/';
  import Icon from './Icon.svelte';

  export let slug = '';
  export let href = `https://docs.turbowarp.org/${slug}`;
</script>

<style>
  a {
    display: inline-flex;
    padding: 6px;
    margin: -6px 0;
    vertical-align: middle;
    color: var(--faint);
  }
  a:hover {
    color: var(--accent-text);
  }
</style>

<a {href} title={$_('options.learnMore')} aria-label={$_('options.learnMore')} target="_blank" rel="noopener noreferrer"><Icon name="circle-help" size={15} /></a>
