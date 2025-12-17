<script lang="ts">
  import { onMount } from 'svelte'
  import { createRpc } from '$lib/rpc'
  
  let results = $state<string[]>([])
  let loading = $state(true)
  
  onMount(async () => {
    const rpc = createRpc()
    
    const authedApi = rpc.authenticate('demo-token')
    const userIdPromise = authedApi.getUserId()
    const profilePromise = authedApi.getProfile()
    const sumPromise = authedApi.add(2, 3)
    
    const [userId, profile, sum] = await Promise.all([
      userIdPromise,
      profilePromise,
      sumPromise
    ])
    
    results = [
      `User ID: ${userId}`,
      `Profile: ${JSON.stringify(profile)}`,
      `2 + 3 = ${sum}`
    ]
    loading = false
  })
</script>

<h1>capnweb Promise Pipelining</h1>

<p>This demonstrates capnweb's promise pipelining. All three calls below execute in <strong>one HTTP request</strong>:</p>

<pre><code>{`const rpc = createRpc()

// authenticate() returns a promise, but we can immediately call methods on it!
const authedApi = rpc.authenticate('demo-token')

// These three calls are "pipelined" - they don't wait for authenticate()
const userIdPromise = authedApi.getUserId()
const profilePromise = authedApi.getProfile()
const sumPromise = authedApi.add(2, 3)

// ONE round trip resolves all of them
const [userId, profile, sum] = await Promise.all([
  userIdPromise, profilePromise, sumPromise
])`}</code></pre>

<h2>Results</h2>

{#if loading}
  <p>Loading...</p>
{:else}
  <ul>
    {#each results as result}
      <li>{result}</li>
    {/each}
  </ul>
{/if}

<style>
  pre {
    background: #f5f5f5;
    padding: 1rem;
    border-radius: 4px;
    overflow-x: auto;
    font-size: 0.85rem;
  }
  
  ul {
    background: #e8f5e9;
    padding: 1rem 1rem 1rem 2rem;
    border-radius: 4px;
  }
  
  li {
    padding: 0.25rem 0;
  }
</style>
