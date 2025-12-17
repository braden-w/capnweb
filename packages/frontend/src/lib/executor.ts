import { transform } from 'sucrase'
import { createRpc } from './rpc'

export type ExecutionResult = {
  success: true
  result: unknown
  duration: number
} | {
  success: false
  error: string
  duration: number
}

const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor

export async function executeWorkflow(code: string): Promise<ExecutionResult> {
  const start = performance.now()
  
  try {
    const transpiled = transform(code, {
      transforms: ['typescript'],
      disableESTransforms: true,
    }).code
    
    const wrappedCode = `
      const tools = rpc.getWorkflow().getTools()
      ${transpiled}
    `
    
    const fn = new AsyncFunction('rpc', wrappedCode)
    const rpc = createRpc()
    const result = await fn(rpc)
    
    return {
      success: true,
      result,
      duration: performance.now() - start,
    }
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : String(e),
      duration: performance.now() - start,
    }
  }
}
