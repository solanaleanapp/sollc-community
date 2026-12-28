import {pathToFileURL} from 'node:url'
import {setTimeout as pause} from 'node:timers/promises'
import {observer} from './observer.mjs'

// Keep requests sequential and leave room for other readers on the public RPC.
function pacedObserver() {
  let first = true
  return observer(async (url, init) => {
    if (!first) await pause(1100, undefined, {signal:init.signal})
    first = false
    return fetch(url, init)
  })
}

// A parent is read twice. Compare the repeated block across adjacent calls.
export async function history(start, client = pacedObserver()) {
  let slot = start ?? (await client.snapshot()).slot
  if (!Number.isSafeInteger(slot) || slot < 1) throw Error('Expected a positive slot')
  const links = []
  while (links.length < 5 && slot > 0) {
    let link
    try {
      link = await client.checkParent(slot)
    } catch (cause) {
      throw Error('Checking slot ' + slot + ': ' + cause.message, {cause})
    }
    if (links.length && links.at(-1).parentHash !== link.blockhash)
      throw Error('Block changed between reads at slot ' + slot)
    links.push(link)
    slot = link.parentSlot
  }
  return links
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const input = process.argv[2]
    if (process.argv.length > 3 || (input !== undefined && !/^\d+$/.test(input)))
      throw Error('Usage: node history.mjs [slot]')
    const links = await history(input === undefined ? undefined : Number(input))
    console.log(JSON.stringify(links, null, 2))
  } catch (err) {
    console.error(err.message)
    process.exitCode = 1
  }
}
