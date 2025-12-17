<script lang="ts">
  let { children } = $props()
</script>

<div class="app">
  {@render children()}
</div>

<style>
  .app {
    font-family: system-ui, -apple-system, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 2rem;
  }
</style>
