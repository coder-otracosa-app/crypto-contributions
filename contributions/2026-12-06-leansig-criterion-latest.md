<!-- quantum-contribution
{
  "schema": 1,
  "title": "LeanSig: resultados de la última prueba de rendimiento",
  "network": "Ethereum",
  "upstream": "leanEthereum/leanSig",
  "status": "pr_open",
  "updated": "2026-12-06",
  "summary": "El informe de Criterion toma las estimaciones de la última ejecución. Los tiempos de referencia y los cambios relativos dejan de sobrescribir el resultado actual.",
  "verification": "Tres casos sintéticos pasaron con el parche y dos fallaban antes. Se comprobó el caso con varias referencias y el caso sin una ejecución actual.",
  "pq_relevance": "LeanSig investiga firmas poscuánticas para Ethereum. El cambio mejora la comparación de mediciones. El algoritmo y su rendimiento quedan fuera del parche.",
  "patch_url": "https://github.com/coder-otracosa-app/leanSig/commit/e57c99850319f71cdc38768ea36fd0b23cf372a7",
  "upstream_pr": "https://github.com/leanEthereum/leanSig/pull/68"
}
-->

# LeanSig: resultados de la última prueba de rendimiento

**Status:** tested in the cloud; submitted as [LeanSig PR #68](https://github.com/leanEthereum/leanSig/pull/68). Open; not merged.

- Upstream: [leanEthereum/leanSig](https://github.com/leanEthereum/leanSig), `main` at `c08a3bae74b0d85379cab72dcbefa4091546ecbb`.
- Fork: [coder-otracosa-app/leanSig](https://github.com/coder-otracosa-app/leanSig); branch `codex/criterion-latest-estimates`; [patch commit](https://github.com/coder-otracosa-app/leanSig/commit/e57c99850319f71cdc38768ea36fd0b23cf372a7).
- Scope: Python benchmark reporter and README only. No changes to Rust, cryptography, keys, consensus or production networks.
- Why: Criterion places timing estimates for the most recent run in `new/`, estimates for saved runs in baseline directories, and relative estimates in `change/`. The reporter reads every file named `estimates.json` into the same table cell. That can label old numbers or unitless changes as current timing. The filter only uses `new/estimates.json`.
- References: [Ethereum Foundation post-quantum roadmap](https://pq.ethereum.org/), [Criterion file layout](https://bheisler.github.io/criterion.rs/book/user_guide/plots_and_graphs.html). No rewards program or eligibility established.

## Verification

Python 3.12.16 and tabulate 0.9.0. Synthetic Criterion trees exercise the report with current-only data, current plus default/named baselines and relative changes, and a baseline without a current run. On the original code, two checks failed; on the patch all three passed. The mixed test fixes traversal order to reproduce the overwrite deterministically and checks confidence-interval output. Git whitespace checks pass. Full Rust and performance suites were not run and no performance gain is claimed.

The upstream base and overlapping issue and pull request searches were rechecked before publication. GitHub identity confirmed: `coder-otracosa-app`. AI assisted with investigation, implementation and test verification.
