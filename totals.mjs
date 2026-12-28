import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {mint,owner,account} from './classify.mjs'
const data=JSON.parse(readFileSync(new URL('./receipts.json',import.meta.url)))
assert.deepEqual([data.mint,data.owner,data.account,data.decimals],[mint,owner,account,6])
const seen=new Set(), totals={Burn:0n, Buyback:0n}
for(const {signature,action,amountRaw,slot} of data.rows) {
  assert(!seen.has(signature) && /^[1-9A-HJ-NP-Za-km-z]{85,88}$/.test(signature))
  assert(Object.hasOwn(totals,action) && /^[1-9][0-9]*$/.test(amountRaw))
  assert(slot>=data.firstSlot && slot<=data.lastSlot)
  seen.add(signature)
  totals[action]+=BigInt(amountRaw)
}
for(const [label,n] of Object.entries(totals))
  console.log(label, String(n/1000000n)+'.'+String(n%1000000n).padStart(6,'0'), 'SOLLC')
console.log(seen.size,'unique receipts')
