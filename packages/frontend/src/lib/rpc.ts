import { newHttpBatchRpcSession, type RpcStub } from 'capnweb'
import type { PublicApi } from '@app/shared'

export function createRpc(): RpcStub<PublicApi> {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8787'
  return newHttpBatchRpcSession<PublicApi>(`${baseUrl}/rpc`)
}
