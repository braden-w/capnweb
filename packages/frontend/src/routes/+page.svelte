<script lang="ts">
  import { onMount } from 'svelte'
  import { createRpc } from '$lib/rpc'
  import { executeWorkflow, type ExecutionResult } from '$lib/executor'
  
  let pipelineResults = $state<string[]>([])
  let pipelineLoading = $state(true)
  
  const DEFAULT_CODE = `const searchResults = tools.searchGoogle('best restaurants NYC')
const topResult = tools.extractFirstResult(searchResults)
const details = tools.fetchRestaurantDetails(topResult.url)
const reservation = tools.bookTable(details.id, '7:00 PM', 2)
const confirmation = tools.sendConfirmationEmail(reservation.confirmationCode)

return await confirmation`

  let code = $state(DEFAULT_CODE)
  let executionResult = $state<ExecutionResult | null>(null)
  let isExecuting = $state(false)
  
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
    
    pipelineResults = [
      `User ID: ${userId}`,
      `Profile: ${JSON.stringify(profile)}`,
      `2 + 3 = ${sum}`
    ]
    pipelineLoading = false
  })
  
  async function runCode() {
    isExecuting = true
    executionResult = null
    executionResult = await executeWorkflow(code)
    isExecuting = false
  }
  
  function resetCode() {
    code = DEFAULT_CODE
    executionResult = null
  }
</script>

<h1>capnweb Promise Pipelining</h1>

<p>This demonstrates capnweb's promise pipelining. All three calls below execute in <strong>one HTTP request</strong>:</p>

<pre><code>{`const authedApi = rpc.authenticate('demo-token')
const userIdPromise = authedApi.getUserId()
const profilePromise = authedApi.getProfile()
const sumPromise = authedApi.add(2, 3)

const [userId, profile, sum] = await Promise.all([...])
// ONE round trip resolves all of them`}</code></pre>

<h2>Results</h2>

{#if pipelineLoading}
  <p>Loading...</p>
{:else}
  <ul class="results-list">
    {#each pipelineResults as result}
      <li>{result}</li>
    {/each}
  </ul>
{/if}

<hr />

<h1>TypeScript as Workflow DSL</h1>

<p>
  Write TypeScript that orchestrates server-side tools. Each line builds a promise pipeline;
  <strong>everything executes in one HTTP request</strong> when you await.
</p>

<p class="hint">
  Available: <code>tools.searchGoogle(query)</code>, <code>tools.extractFirstResult(results)</code>,
  <code>tools.fetchRestaurantDetails(url)</code>, <code>tools.bookTable(id, time, guests)</code>,
  <code>tools.sendConfirmationEmail(code)</code>
</p>

<div class="editor-container">
  <div class="editor-header">
    <span class="editor-label">workflow.ts</span>
    <button class="reset-btn" onclick={resetCode}>Reset</button>
  </div>
  <textarea
    class="code-editor"
    bind:value={code}
    spellcheck="false"
    autocomplete="off"
    autocorrect="off"
    autocapitalize="off"
  ></textarea>
</div>

<div class="actions">
  <button class="run-btn" onclick={runCode} disabled={isExecuting}>
    {isExecuting ? 'Executing...' : 'Run Workflow'}
  </button>
</div>

{#if executionResult}
  <div class="execution-result" class:success={executionResult.success} class:error={!executionResult.success}>
    <div class="result-header">
      {#if executionResult.success}
        <span class="status-icon">✓</span>
        <span>Completed in {executionResult.duration.toFixed(0)}ms</span>
      {:else}
        <span class="status-icon">✗</span>
        <span>Error</span>
      {/if}
    </div>
    <pre class="result-content">{#if executionResult.success}{JSON.stringify(executionResult.result, null, 2)}{:else}{executionResult.error}{/if}</pre>
  </div>
{/if}

<style>
  pre {
    background: #1e1e1e;
    color: #d4d4d4;
    padding: 1rem;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 0.85rem;
    font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  }
  
  code {
    font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  }
  
  .results-list {
    background: #e8f5e9;
    padding: 1rem 1rem 1rem 2rem;
    border-radius: 6px;
    list-style: none;
    padding-left: 1rem;
  }
  
  .results-list li {
    padding: 0.25rem 0;
  }
  
  .results-list li::before {
    content: '→ ';
    color: #2e7d32;
  }
  
  hr {
    margin: 2.5rem 0;
    border: none;
    border-top: 1px solid #e0e0e0;
  }
  
  .hint {
    font-size: 0.9rem;
    color: #666;
    background: #f5f5f5;
    padding: 0.75rem 1rem;
    border-radius: 6px;
    margin: 1rem 0;
  }
  
  .hint code {
    background: #e0e0e0;
    padding: 0.15rem 0.4rem;
    border-radius: 3px;
    font-size: 0.8rem;
  }
  
  .editor-container {
    border: 1px solid #333;
    border-radius: 6px;
    overflow: hidden;
    margin: 1rem 0;
  }
  
  .editor-header {
    background: #252526;
    padding: 0.5rem 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .editor-label {
    color: #888;
    font-size: 0.85rem;
    font-family: 'SF Mono', Monaco, monospace;
  }
  
  .reset-btn {
    background: transparent;
    border: 1px solid #555;
    color: #888;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-size: 0.75rem;
    cursor: pointer;
  }
  
  .reset-btn:hover {
    background: #333;
    color: #ccc;
  }
  
  .code-editor {
    width: 100%;
    min-height: 200px;
    padding: 1rem;
    background: #1e1e1e;
    color: #d4d4d4;
    border: none;
    font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
    font-size: 0.9rem;
    line-height: 1.5;
    resize: vertical;
    outline: none;
  }
  
  .actions {
    margin: 1rem 0;
  }
  
  .run-btn {
    background: #0e639c;
    color: white;
    border: none;
    padding: 0.75rem 2rem;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    font-weight: 500;
  }
  
  .run-btn:hover:not(:disabled) {
    background: #1177bb;
  }
  
  .run-btn:disabled {
    background: #094771;
    cursor: not-allowed;
    opacity: 0.7;
  }
  
  .execution-result {
    margin-top: 1rem;
    border-radius: 6px;
    overflow: hidden;
  }
  
  .execution-result.success {
    border: 1px solid #2e7d32;
  }
  
  .execution-result.error {
    border: 1px solid #c62828;
  }
  
  .result-header {
    padding: 0.5rem 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
  }
  
  .success .result-header {
    background: #1b5e20;
    color: #a5d6a7;
  }
  
  .error .result-header {
    background: #b71c1c;
    color: #ffcdd2;
  }
  
  .status-icon {
    font-weight: bold;
  }
  
  .result-content {
    margin: 0;
    border-radius: 0;
    background: #1e1e1e;
  }
  
  .error .result-content {
    color: #ff8a80;
  }
</style>
