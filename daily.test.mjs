import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {daily} from './daily.mjs'

const row=(utc,signature,action='Buyback',amountRaw='1')=>({utc,signature,action,amountRaw})
test('UTC midnight splits adjacent receipts, with empty days included',()=>{
  assert.deepEqual(daily([
    row('2026-12-24T00:00:00.000Z','d'),
    row('2026-12-22T00:00:00.000Z','c','Burn'),
    row('2026-12-21T23:59:59.999Z','b'),
    row('2026-12-21T23:59:59.998Z','a','Buyback','9007199254740993')
  ]),[
    {date:'2026-12-21',Buyback:9007199254740994n,Burn:0n},
    {date:'2026-12-22',Buyback:0n,Burn:1n},
    {date:'2026-12-23',Buyback:0n,Burn:0n},
    {date:'2026-12-24',Buyback:1n,Burn:0n}
  ])
})
test('prevents double counting and ambiguous dates',()=>{
  const a=row('2026-12-21T23:59:59.999Z','a')
  assert.throws(()=>daily([a,a]),/duplicate/)
  assert.throws(()=>daily([{...a,utc:'2026-12-21'}]),/UTC/)
  assert.deepEqual(daily([]),[])
})
test('the daily sums reconcile with totals.mjs',()=>{
  const {rows}=JSON.parse(readFileSync(new URL('./receipts.json',import.meta.url)))
  const output=execFileSync(process.execPath,[fileURLToPath(new URL('./totals.mjs',import.meta.url))],{encoding:'utf8'})
  const days=daily(rows)
  for (const action of ['Buyback','Burn']) {
    const line=output.split('\n').find(s=>s.startsWith(action+' '))
    const amount=BigInt(line.split(' ')[1].replace('.',''))
    assert.equal(days.reduce((n,d)=>n+d[action],0n),amount)
  }
})
