// Node.js 22+. Read-only access to Solana Lean Classic.
export const genesis = '8v1BASPP7BPrjjbzCxoNKMzoo3JtLK14ErtbWcP8EKoQ'
export const endpoint = 'https://rpc.solanalean.app'
function validSlot(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw Error('Invalid slot')
  return value
}
export function observer(request = globalThis.fetch) {
  let id = 0
  async function rpc(method, params = []) {
    const payload = {jsonrpc: '2.0', id: ++id, method, params}
    const res = await request(endpoint, {method: 'POST', headers: {'content-type': 'application/json'},
      body: JSON.stringify(payload), signal: AbortSignal.timeout(12000)})
    if (!res.ok) throw Error('HTTP ' + res.status)
    const data = await res.json()
    if (data.id !== payload.id || data.error || data.result == null) throw Error(method + ' failed or unavailable')
    return data.result
  }
  async function block(slot) {
    const b = await rpc('getBlock', [validSlot(slot), {commitment:'finalized', transactionDetails:'none', rewards:false, maxSupportedTransactionVersion:0}])
    if (typeof b.blockhash !== 'string' || !b.blockhash) throw Error('Missing block hash')
    return b
  }
  async function checkNetwork() {
    if (await rpc('getGenesisHash') !== genesis) throw Error('Unexpected genesis hash')
  }
  async function snapshot() {
    await checkNetwork()
    const slot = validSlot(await rpc('getSlot', [{commitment:'finalized'}]))
    return {genesis, slot}
  }
  async function checkParent(slot) {
    if (slot === undefined) slot = (await snapshot()).slot
    else {validSlot(slot); await checkNetwork()}
    const child = await block(slot)
    const parentSlot = validSlot(child.parentSlot)
    if (parentSlot >= slot) throw Error('Invalid parent')
    const parent = await block(parentSlot)
    if (parent.blockhash !== child.previousBlockhash) throw Error('Parent hash mismatch')
    return {slot, blockhash:child.blockhash, parentSlot, parentHash:parent.blockhash}
  }
  return {snapshot, checkParent}
}
