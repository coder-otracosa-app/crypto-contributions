<!-- quantum-contribution
{
  "schema": 1,
  "title": "Vector: límites de recursos en transacciones V1",
  "network": "Solana",
  "upstream": "blueshift-gg/vector",
  "status": "pr_open",
  "updated": "2026-12-06",
  "summary": "El SDK conserva los límites predeterminados de cómputo y datos cuando el cliente pasa undefined. Los valores explícitos llegan al mensaje serializado.",
  "verification": "35 pruebas del SDK, verificación de tipos y compilación. Un Advance con firma ML-DSA-44 de prueba conservó el mismo digest de Vector con dos presupuestos de recursos.",
  "pq_relevance": "Vector usa el formato V1 para transportar claves y firmas ML-DSA-44 grandes. El cambio evita perder presupuestos necesarios para procesar esas transacciones.",
  "patch_url": "https://github.com/coder-otracosa-app/vector/commit/71ec2d7768056cba09a18fec696330c08a1be69d",
  "upstream_pr": "https://github.com/blueshift-gg/vector/pull/31"
}
-->

# Vector: límites de recursos en transacciones V1

**Submission** · Submitted as [Vector PR #31](https://github.com/blueshift-gg/vector/pull/31). The PR was open when checked on 6 December 2026.

| Item | Reference |
| --- | --- |
| Upstream | [blueshift-gg/vector](https://github.com/blueshift-gg/vector), target branch `master` |
| Reproduced baseline | [`4b31a5d`](https://github.com/blueshift-gg/vector/commit/4b31a5dab4fe52555e84c19fc89f53c31f3a1c5a) |
| Published branch | [`codex/vector-v1-resource-defaults`](https://github.com/coder-otracosa-app/vector/tree/codex/vector-v1-resource-defaults) |
| Exact patch | [`71ec2d7768056cba09a18fec696330c08a1be69d`](https://github.com/coder-otracosa-app/vector/commit/71ec2d7768056cba09a18fec696330c08a1be69d) by `coder-otracosa-app` |

## Requirement and bug

The TypeScript helper `createV1Transaction` promises **1,400,000 compute units and 64 MiB of loaded account data** by default. Each of those defaults should apply when a caller omits its field or passes `undefined`. Callers can override either field and set optional heap and priority-fee values. [Vector transaction documentation](https://github.com/blueshift-gg/vector/blob/4b31a5dab4fe52555e84c19fc89f53c31f3a1c5a/Readme.md#transactions)

The original helper spread `limits` over `DEFAULT_V1_LIMITS`. In JavaScript, an explicitly present `undefined` property replaces the earlier value. For example, passing `{ computeUnitLimit: undefined, loadedAccountsDataSizeLimit: undefined, priorityFeeLamports: 10_000n }` produced a serialized message containing only the fee. Solana treats omitted V1 compute and loaded-account-data budgets as zero. A zero account-data budget can cause rejection before any Vector instruction executes. [Solana V1 transaction guide](https://solana.com/upgrades/larger-transaction-sizes) · [Transaction pipeline](https://solana.com/developers/docs/core/transactions/transaction-pipeline)

## How the patch works

`createV1Transaction` resolves the two fields independently with destructuring defaults and passes the results to `compileToV1Message` along with the remaining options. An explicit override, including zero, is carried through to the wire. The Solana SDK still handles encoding and runtime validity. The regression tests serialize and decode the V1 message so their assertions cover the values a validator receives. [Implementation](https://github.com/coder-otracosa-app/vector/blob/71ec2d7768056cba09a18fec696330c08a1be69d/sdk/ts/src/transaction.ts#L62-L85) · [Regression tests](https://github.com/coder-otracosa-app/vector/blob/71ec2d7768056cba09a18fec696330c08a1be69d/sdk/ts/test/transaction.test.ts#L257-L293)

## Why this matters for post-quantum signing

Vector supports ML-DSA-44, a post-quantum signature scheme. Its **1,312-byte public key** and **2,420-byte signature** each exceed the **1,232-byte** legacy transaction limit before accounting for the rest of the transaction. Vector uses Solana's V1 format, which allows up to **4,096 bytes**, for registration and signed `Advance` transactions. Those messages also need their compute and account-data budgets on the wire. [Vector ML-DSA-44 design](https://github.com/blueshift-gg/vector/blob/4b31a5dab4fe52555e84c19fc89f53c31f3a1c5a/Readme.md#ml-dsa-44) · [NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final)

This contribution makes assembling those transactions more reliable. Vector's authorization digest covers the instructions, while the fee payer signs the outer Solana transaction containing the resource configuration. We signed and decoded two versions of the same synthetic ML-DSA-44 `Advance` with different resource budgets. Both verified offline against the same Vector digest. [Vector digest construction](https://github.com/blueshift-gg/vector/blob/4b31a5dab4fe52555e84c19fc89f53c31f3a1c5a/Readme.md#digest-construction)

## Test evidence

Windows, Node 24.16.0, Bun 1.2.23 (the version in Vector CI), locked `@solana/web3.js` 3.2.1, and Vitest 4.1.12.

| Check | Observed result |
| --- | --- |
| Upstream before the fix | 31 existing offline tests passed. The new regression failed against the original implementation because both limits disappeared from the serialized message. |
| Published commit, clean checkout | Frozen lockfile install, TypeScript checks, SDK build, and `git diff --check` passed. All **35 offline tests in six files** passed, including the four new serialization cases. |
| Exact baseline and patch compared | All six cases matched their expected wire configurations. The original dropped defaults in three cases. The patch covers omitted and empty options, both fields set to `undefined`, each explicit override independently, heap, fee, and explicit zero values. |
| Synthetic ML-DSA-44 registration | Three initialization instructions produced a signed **1,587-byte** V1 transaction with both defaults encoded. Serialization and deserialization agreed. |
| Synthetic ML-DSA-44 `Advance` | The **2,685-byte** signed V1 transaction retained both defaults with a 10,000-lamport priority fee. A second version preserved 500,000 compute units, 256 KiB of account data, a 64 KiB heap, and a zero priority fee. Offline verification returned the same Vector digest for both. |

The tests exercise the exact serialization defect and the SDK path that carries an ML-DSA-44 signature. That is sufficient coverage for reviewing this TypeScript patch. Rust/SBF and local-validator execution remain integration checks. This run did not have Agave and the SBF toolchain available, and the synthetic transactions were built and verified entirely offline. [Vector CI jobs](https://github.com/blueshift-gg/vector/blob/4b31a5dab4fe52555e84c19fc89f53c31f3a1c5a/.github/workflows/ci.yml#L27-L72)

## Reproduce the SDK checks

Use Bun 1.2.23. The following commands clone the public fork and pin the review commit.

```sh
git clone --branch codex/vector-v1-resource-defaults --single-branch https://github.com/coder-otracosa-app/vector.git vector-review
cd vector-review
git switch --detach 71ec2d7768056cba09a18fec696330c08a1be69d
bun install --frozen-lockfile --ignore-scripts
bun run typecheck
bun run test sdk/ts/test/transaction.test.ts -t createV1Transaction
bun run test
bun run build
git diff --check HEAD^ HEAD
```

During review, check that `undefined` requests the published default, explicit overrides reach the serialized message, and the two-file diff stays focused on the SDK builder and its tests.
