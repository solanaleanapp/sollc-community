import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

export function daily(rows) {
  const seen = new Set(), groups = new Map()
  for (const {utc,action,amountRaw,signature} of rows) {
    if (!signature || seen.has(signature)) throw Error('Invalid or duplicate receipt')
    seen.add(signature)
    if (!['Burn','Buyback'].includes(action) || typeof amountRaw !== 'string' || !/^[1-9]\d*$/.test(amountRaw))
      throw Error('Invalid action or amount')
    if (typeof utc !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(utc) ||
        new Date(utc).toISOString() !== utc) throw Error('Expected a canonical UTC timestamp')
    const key = utc.slice(0,10)
    if (!groups.has(key)) groups.set(key, {Burn:0n, Buyback:0n})
    groups.get(key)[action] += BigInt(amountRaw)
  }
  const days = [...groups.keys()].sort()
  const result = []
  if (!days.length) return result
  for (let t=Date.parse(days[0]); t<=Date.parse(days.at(-1)); t+=86400000) {
    const date = new Date(t).toISOString().slice(0,10)
    result.push({date,Burn:0n,Buyback:0n,...groups.get(date)})
  }
  return result
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const data=JSON.parse(readFileSync(new URL('./receipts.json',import.meta.url)))
  if (data.decimals !== 6) throw Error('Expected six decimal places')
  const format = n => String(n/1000000n)+'.'+String(n%1000000n).padStart(6,'0')
  console.log('UTC day,Buyback SOLLC,Burn SOLLC')
  for (const row of daily(data.rows)) console.log([row.date,format(row.Buyback),format(row.Burn)].join(','))
}
