# Contribute to Solana Lean Classic

Choose a task below. Check [open issues](https://github.com/solanaleanapp/sollc-community/issues) first, then comment or open an issue with your approach. A fork and a pull request are enough to contribute.

## Starter tasks

### RPC error tests
Add offline tests for a mismatched JSON-RPC id and a request timeout. Assert that neither yields a success message. Use the injected request function in observer.mjs and avoid real delays.

### Daily receipt totals
Group receipts by UTC day and action. Use integer amounts and check that the sum of daily totals matches totals.mjs. Include a midnight boundary and an empty day in the tests.

### Parent history
Build an example that follows up to five parent links using checkParent. Stop on a missing block or a mismatch. Include a fixture with skipped slots and one with a broken link.

## Review checklist

1. Describe the issue and expected behavior. Keep one change per pull request.
2. Run `node --test` offline on Node.js 22 or newer. Include test output and the version used.
3. Include a small reproducible example. Redact tokens, private keys and personal data. Never request signatures, transfer funds or load-test public RPCs.
4. Link the issue and state what the check cannot establish.

For sensitive reports, email contact@solanalean.app privately. For record corrections include a public Solscan transaction URL and the field in dispute. Participation is voluntary. No token purchase is required.
