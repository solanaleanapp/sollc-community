import test from 'node:test'
import assert from 'node:assert/strict'
import {genesis, observer} from './observer.mjs'
import {history} from './history.mjs'

function fixture(change = () => {}) {
  const slots = [31, 29, 26, 21, 20, 15, 0]
  const reads = []
  const client = observer(async (_, {body}) => {
    const {method, id, params} = JSON.parse(body)
    let result
    if (method === 'getGenesisHash') result = genesis
    else if (method === 'getSlot') result = slots[0]
    else {
      assert.equal(method, 'getBlock')
      const slot = params[0], parentSlot = slots[slots.indexOf(slot) + 1]
      reads.push(slot)
      const block = {blockhash:'H'+slot, parentSlot, previousBlockhash:'H'+parentSlot}
      result = change(slot, block, reads) === false ? null : block
    }
    return Response.json({id, result})
  })
  return {client,reads}
}
test('follows five actual parent links across gaps', async () => {
  const {client,reads} = fixture()
  const links = await history(undefined,client)
  assert.deepEqual(links.map(l=>l.parentSlot),[29,26,21,20,15])
  assert.deepEqual(reads,[31,29,29,26,26,21,21,20,20,15])
})
test('stops at genesis', async () => {
  const {client,reads} = fixture()
  assert.equal((await history(15,client)).length,1)
  assert.deepEqual(reads,[15,0])
})
test('reports a broken link and stops', async () => {
  const {client,reads} = fixture((slot,b)=>{if(slot===26)b.previousBlockhash='wrong'})
  await assert.rejects(history(31,client), /slot 26: Parent hash mismatch/)
  assert.equal(reads.at(-1),21)
})
test('missing block identifies the affected link', async () => {
  const {client,reads} = fixture(slot=>slot!==26)
  await assert.rejects(history(31,client), /slot 29: getBlock failed/)
  assert.deepEqual(reads,[31,29,29,26])
})
test('two valid pairs cannot hide a changed middle block', async () => {
  const {client,reads} = fixture((slot,b,log)=>{if(log.length===3)b.blockhash='other'})
  await assert.rejects(history(31,client), /changed between reads at slot 29/)
  assert.equal(reads.length,4)
})
