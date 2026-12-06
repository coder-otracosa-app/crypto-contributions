<!-- quantum-contribution
{
  "schema": 1,
  "title": "near-kit: activación de ML-DSA y versión estable del protocolo",
  "network": "NEAR",
  "upstream": "r-near/near-kit",
  "status": "pr_open",
  "updated": "2026-12-06",
  "summary": "La guía confundía el protocolo que activó ML-DSA (v85) con el que usa la versión estable nearcore 2.13.0 (v86). La corrección separa ambos datos sin cambiar el SDK.",
  "verification": "En la base y en el commit pasaron 1,798 pruebas, con una omisión condicional del proyecto. También pasaron compilación, tipos, lint, formato y la validación completa de Mintlify. No se probaron contratos en redes públicas.",
  "pq_relevance": "Distinguir activación y versión estable ayuda a elegir un entorno compatible para probar firmas poscuánticas ML-DSA. El cambio no modifica la implementación ni agrega compatibilidad.",
  "patch_url": "https://github.com/coder-otracosa-app/near-kit/commit/5592ee865024b5ae9c3db18d0d6b4d51791b0d34",
  "upstream_pr": "https://github.com/r-near/near-kit/pull/266"
}
-->

# near-kit: activación de ML-DSA y versión estable del protocolo

## Problema y cambio

La guía de gestión de claves indicaba «nearcore 2.13+ (protocolo v85)». El [PR #266](https://github.com/r-near/near-kit/pull/266) distingue la activación de ML-DSA en v85 del protocolo v86 de [nearcore 2.13.0 estable](https://github.com/near/nearcore/blob/2.13.0/core/primitives-core/src/version.rs#L567-L628). Véase también [NEAR DevEx #54](https://github.com/near/devex/issues/54).

## Pruebas y límites

Se comparó el [commit publicado](https://github.com/coder-otracosa-app/near-kit/commit/5592ee865024b5ae9c3db18d0d6b4d51791b0d34) con su base en Ubuntu 24.04 bajo WSL2, en un entorno aislado. En cada revisión, `bun run test` pasó 1,798 pruebas, con una sola omisión condicional del proyecto. También pasaron `bun run build`, `bun run typecheck`, `bun run lint`, la comprobación de formato de Biome y `mint validate --no-telemetry` con compilación del sitio. No se probaron contratos en redes públicas ni se usaron fondos reales.

## Relación con la preparación poscuántica

Precisar ambas versiones ayuda a elegir un entorno compatible y a interpretar los requisitos de ML-DSA. No cambia el comportamiento de firmas ni de consenso.
