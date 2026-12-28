# Public development roadmap

28 December 2026 – 27 March 2027 · UTC

These are engineering targets. Dates, scope and sequencing can change. A completed item needs a public artifact and a repeatable check. Changes to this document appear in Git history.

## 28 Dec – 26 Jan · Make the ledger easier to inspect

- [x] Publish the [read-only SDK](observer.mjs) and two examples. Run node --test and compare the parent hash for a finalized slot.
- [x] Document [contributor tasks](CONTRIBUTING.md) with acceptance criteria.
- [x] Publish [buyback and burn receipts](receipts.json) and the [classification rules](classify.mjs). Recalculate totals with node totals.mjs.
- [x] Test [RPC timeouts and mismatched response IDs](observer.test.mjs) offline. Run `node --test observer.test.mjs`. [#1](https://github.com/solanaleanapp/sollc-community/issues/1)

## 27 Jan – 25 Feb · Expand reproducible checks

- [x] Follow [five parent links](history.mjs) with [tests for gaps and broken history](history.test.mjs). Run `node history.mjs`. [#3](https://github.com/solanaleanapp/sollc-community/issues/3)
- [x] Group [daily receipts](daily.mjs) in UTC and [reconcile each action](daily.test.mjs) with the full record. Run `node daily.mjs`. [#2](https://github.com/solanaleanapp/sollc-community/issues/2)
- [ ] Pair a Lean tick-boundary example with a failing input and documented expected output.

## 26 Feb – 27 Mar · Document limits and recovery

- [ ] Publish an isolated test protocol with machine specs, duration, submission counts, finalized counts and failed requests.
- [ ] Document an observer restart and compare its last recorded block with the resumed history.
- [ ] Publish a retrospective linking delivered work and explaining anything postponed.

[Suggest a change](https://github.com/solanaleanapp/sollc-community/issues/new) with a concrete check and an example of who benefits.
