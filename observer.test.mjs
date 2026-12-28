import {test} from 'node:test'
import assert from 'node:assert/strict'
import {genesis, observer} from './observer.mjs'
function mock(replies) {
  return observer(async (_, {body}) => {
    const {method,id,params} = JSON.parse(body)
    const [name, result, slot] = replies.shift()
    assert.equal(method, name)
    if (method==='getBlock') assert.equal(params[0], slot)
    return Response.json({id,result})
  })
}
const identity = ['getGenesisHash', genesis]
test('rejects a valid-looking slot with a mismatched response ID', async () => {
  const client=observer(async (_, {body})=>{
    const {id,method}=JSON.parse(body)
    return Response.json(method==='getGenesisHash' ? {id,result:genesis} : {id:id+1,result:42})
  })
  await assert.rejects(client.snapshot(), /getSlot failed/)
})
test('a timed-out slot request never returns a snapshot', async () => {
  const client=observer(async (_, {body,signal})=>{
    const {id,method}=JSON.parse(body)
    if(method==='getGenesisHash')return Response.json({id,result:genesis})
    assert.ok(signal instanceof AbortSignal)
    throw new DOMException('The operation timed out','TimeoutError')
  })
  await assert.rejects(client.snapshot(), {name:'TimeoutError'})
})
const block = ['getBlock', {blockhash:'B', parentSlot:8, previousBlockhash:'A'}, 11]
test('accepts a gap between blocks', async () => {
  const client = mock([identity, ['getSlot',11],block,['getBlock',{blockhash:'A'},8]])
  assert.equal((await client.checkParent()).parentSlot,8)
})
test('rejects wrong network before reading slots', () => assert.rejects(mock([['getGenesisHash','other']]).snapshot(), /genesis/))
test('rejects unavailable block', () => assert.rejects(mock([identity,['getBlock',null,11]]).checkParent(11), /unavailable/))
test('rejects wrong parent hash', () => assert.rejects(mock([identity,block,['getBlock',{blockhash:'C'},8]]).checkParent(11), /mismatch/))
test('rejects invalid slot before calling RPC', () => assert.rejects(mock([]).checkParent(-1), /slot/))
test('rejects an invalid parent', () => assert.rejects(mock([identity,['getBlock',{blockhash:'B',parentSlot:11},11]]).checkParent(11), /Invalid parent/))
test('propagates HTTP errors', () => assert.rejects(observer(async()=>new Response('',{status:429})).snapshot(), /429/))
