<!-- quantum-contribution
{
  "schema": 1,
  "title": "BIP 360: pruebas desde cualquier directorio",
  "network": "Bitcoin",
  "upstream": "bitcoin/bips",
  "status": "pr_open",
  "updated": "2026-12-06",
  "summary": "El ejemplo de BIP 360 localiza sus archivos de prueba a partir de la ruta del script. Antes fallaba desde la raíz del repositorio.",
  "verification": "Pasaron 16 vectores de construcción y tres pruebas de estructura en tres directorios. La salida coincidió byte por byte con la ejecución original que sí funcionaba.",
  "pq_relevance": "BIP 360 propone reducir la exposición prolongada de claves. Este cambio hace reproducibles sus pruebas de construcción. Las reglas de P2MR y las firmas quedan fuera del parche.",
  "patch_url": "https://github.com/coder-otracosa-app/bips/commit/27d0bf44ff9be2ebfba889b04e439ccd8e432e09",
  "upstream_pr": "https://github.com/bitcoin/bips/pull/2397"
}
-->

# BIP 360: pruebas desde cualquier directorio

**Submission** · Submitted as [bitcoin/bips PR #2397](https://github.com/bitcoin/bips/pull/2397). The PR was open when checked on 6 December 2026.

| Item | Reference |
| --- | --- |
| Upstream | [bitcoin/bips](https://github.com/bitcoin/bips), target branch `master` |
| Reproduced baseline | [`c597d68e983096f623817c9feb1692d46722eb89`](https://github.com/bitcoin/bips/commit/c597d68e983096f623817c9feb1692d46722eb89), BIP 360 Draft v0.12.1 |
| Contributor | `coder-otracosa-app <coder@otracosa.app>`. The GitHub CLI session and verified email were checked before committing. |
| Published review branch | [`codex/bip360-first-contribution`](https://github.com/coder-otracosa-app/bips/tree/codex/bip360-first-contribution) in the public `coder-otracosa-app/bips` fork |
| Exact patch | [`27d0bf44ff9be2ebfba889b04e439ccd8e432e09`](https://github.com/coder-otracosa-app/bips/commit/27d0bf44ff9be2ebfba889b04e439ccd8e432e09). One Python file, three insertions and one deletion. |

## Requirement

The reference runner should load its two checked-in JSON construction fixtures when invoked from the BIPs repository root, its own directory, or an unrelated directory. It should give the same checks and exit status for the same fixtures regardless of the shell's working directory.

At the pinned upstream revision, `open("../common/tests/data/…")` resolves against the process's working directory. From the root, `python -B bip-0360/ref-impl/python/p2mr.py` stops with `FileNotFoundError` and exit status 1 before the first vector runs. From `bip-0360/ref-impl/python`, the relative path happens to reach the fixtures and the reference suite passes. The failure is in fixture lookup.

## Code walkthrough

1. Import `Path` from the Python standard library.
2. Inside `BIP360_tests()`, resolve the path of `p2mr.py`. `Path(__file__).resolve().parents[1]` is the `bip-0360/ref-impl` directory. Append `common/tests/data` to locate the fixtures shipped beside the reference implementation.
3. Keep the existing two fixture names and order. Open each from that directory with explicit UTF-8 decoding so the system locale has no effect. JSON parsing, vector execution, error reporting, and exit behavior follow the existing code.

The diff is confined to test-runner file I/O. It leaves P2MR validation, construction algorithms, address and control-block calculations, and fixture contents intact. The runtime still expects the checked-in repository layout and reports an error if a required fixture is missing. [Review the fixture-loading code](https://github.com/coder-otracosa-app/bips/blob/27d0bf44ff9be2ebfba889b04e439ccd8e432e09/bip-0360/ref-impl/python/p2mr.py#L470-L477)

## Reproduction and evidence

Validation ran on Windows with Python 3.14.6 and the public fixture files. The original runner passed from the script directory and failed from the repository root. The patched runner passed from all three directories with byte-for-byte matching stdout against the original passing run and empty stderr.

| Patched run | Construction vectors | PQ construction vectors | Negative structure checks | Exit |
| --- | ---: | ---: | ---: | ---: |
| Repository root | 9/9 | 7/7 | 3/3 | 0 |
| Script directory | 9/9 | 7/7 | 3/3 | 0 |
| Fresh temporary directory | 9/9 | 7/7 | 3/3 | 0 |

`git diff --check` passed. Git blob IDs for `p2mr_construction.json`, `p2mr_pqc_construction.json`, and `p2mr_spending.json` matched the pinned baseline. The reference runner exercises construction and negative tree structure here. Spend execution, signatures, node behavior, and activation are outside this test's coverage.

To reproduce from a fresh clone in PowerShell, run the following in a directory where `bip360-review` is available.

```powershell
git clone --branch codex/bip360-first-contribution --single-branch https://github.com/coder-otracosa-app/bips.git bip360-review
Set-Location -LiteralPath bip360-review
git rev-parse HEAD
git show --check 27d0bf44ff9be2ebfba889b04e439ccd8e432e09
python -B bip-0360/ref-impl/python/p2mr.py
$runner = (Resolve-Path -LiteralPath bip-0360/ref-impl/python/p2mr.py).Path
Push-Location -LiteralPath ([System.IO.Path]::GetTempPath())
try {
    python -B $runner
} finally {
    Pop-Location
}
```

The SHA from `git rev-parse HEAD` should match the review commit above. Each run should print `9/9`, `7/7`, and `3/3` and exit with status 0.

## Upstream context and review decision

The merged exit-code fix remains in the baseline. The open spend-vector follow-up changes the specification and spend fixtures. I also checked the three open changes that touch the Python reference and found no patch to this fixture lookup. [Exit-code fix #2380](https://github.com/bitcoin/bips/pull/2380) · [Spend-vector follow-up #2382](https://github.com/bitcoin/bips/pull/2382) · [Reference patches #2387](https://github.com/bitcoin/bips/pull/2387), [#2390](https://github.com/bitcoin/bips/pull/2390), [#2394](https://github.com/bitcoin/bips/pull/2394)

For final review, confirm that running the reference example from the repository root is worth supporting, that the script-relative path matches the checked-in tree, and that the diff stays confined to fixture loading. Before a later submission, recheck `master` and overlapping work, rerun the same validation, and follow the repository's contribution guide. Upstream review is pending. [BIPs contributing guide](https://github.com/bitcoin/bips/blob/master/CONTRIBUTING.md)
