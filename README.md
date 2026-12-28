# Solana Lean Classic · Developer Program

Start with a read-only check of the Solana Lean Classic ledger. Then choose a task or reproduce a public result. No wallet, funds, API key or third-party packages are required.

[90-day roadmap](ROADMAP.md) · [Contributor guide](CONTRIBUTING.md) · [Transaction records](receipts.json)

## Run the examples

Use Node.js 22 or later and Git.

```sh
git clone https://github.com/solanaleanapp/sollc-community.git
cd sollc-community
node --test
node snapshot.mjs
node check-parent.mjs
```

The tests run offline. The two examples use https://rpc.solanalean.app. The first prints the genesis hash and a finalized slot. The second follows the parent slot reported by the block and compares its hash with the child’s previousBlockhash. To retry a specific slot, pass its number to check-parent.mjs. A skipped or unavailable block returns an error.

### JavaScript SDK

```js
import { observer } from './observer.mjs'
const client = observer()
const { slot } = await client.snapshot()
const result = await client.checkParent(slot)
console.log(result.parentSlot, result.parentHash)
```

Both methods verify the configured genesis hash before reading blocks. This is a consistency check within one RPC endpoint. It cannot independently establish consensus, finality or operator independence.

## Reproduce the SOLLC record

This dataset describes the SOLLC **token on Solana**, on a different ledger from the SDK examples. Read [the dashboard](https://solanalean.app/transparency) for the exact scope. Run `node totals.mjs` to add integer amounts locally. Each record links to https://solscan.io/tx/ followed by the full signature.

To check a row, use a Solana mainnet-beta archive RPC. Match its signature and slot against the finalized getSignaturesForAddress history of the token account in receipts.json. Fetch getTransaction with jsonParsed encoding, finalized commitment and support for the transaction version. Pass the matching entry and parsed transaction to classify(entry, tx) in [classify.mjs](classify.mjs).

A buyback requires a signed creator transaction, a PumpSwap buy log and a matching Token-2022 transfer into the creator account under the swap program. A burn requires a matching burn instruction, authority and decrease in balance. The launch purchase, failed transactions and standalone transfers do not qualify. Amounts are gross, measured separately. No funding source, use of a particular purchase or future activity is implied.

## Further reading

- [Mainnet Observer](https://github.com/solanaleanapp/sollc-mainnet-observer) for longer block history checks
- [Lean examples](https://github.com/solanaleanapp/sollc-lean-examples) for small executable examples
- [Hermes tools](https://github.com/solanaleanapp/hermes-solana-tools) for Solana message inspection and stake analysis
