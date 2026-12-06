<!-- quantum-contribution
{
  "schema": 1,
  "title": "Sui: reparación del build de la referencia gRPC",
  "network": "Sui",
  "upstream": "MystenLabs/sui-docs",
  "status": "pr_open",
  "updated": "2026-12-06",
  "summary": "El generador interpretaba los tipos genéricos con comas como etiquetas MDX y detenía la compilación del sitio. El cambio los muestra como texto en las descripciones de campos.",
  "verification": "El build oficial falló en la base y pasó con el cambio exacto en Ubuntu 24.04 bajo WSL2. El compilador reprodujo el fallo en la fila original; la fila corregida y la página renderizada pasaron. Se verificaron campos ordinarios y oneof con datos sintéticos.",
  "pq_relevance": "Desbloquea la compilación de la documentación de Sui, incluida la guía de criptografía donde se documenta la preparación para ML-DSA. Es una mejora de reproducibilidad: no incorpora ML-DSA ni cambia el protocolo.",
  "patch_url": "https://github.com/coder-otracosa-app/sui-docs/commit/4c4297df8cac7602413958458e7894815f7af0a4",
  "upstream_pr": "https://github.com/MystenLabs/sui-docs/pull/1013"
}
-->

# Sui: reparación del build de la referencia gRPC

## Problema y cambio

Una descripción del esquema público gRPC incluye un tipo genérico con comas. El generador lo emitía como si fuera una etiqueta válida de MDX y Docusaurus dejaba de compilar la página de mensajes. El [PR #1013](https://github.com/MystenLabs/sui-docs/pull/1013) corrige la presentación en campos ordinarios y variantes `oneof`, preservando el código en línea y los enlaces. No cambia el esquema gRPC ni el comportamiento del protocolo.

## Pruebas y límites

Con Node 24.22.3 y pnpm 9.15.9 en Ubuntu 24.04 bajo WSL2, el `pnpm build` oficial falló en la [base sin cambios](https://github.com/MystenLabs/sui-docs/commit/e12f38a25ae2a2893285645f2786d74fefecb2b8) y pasó con el [commit publicado](https://github.com/coder-otracosa-app/sui-docs/commit/4c4297df8cac7602413958458e7894815f7af0a4). La prueba con el compilador MDX fijado reprodujo el fallo de la fila original y compiló la corregida. Se verificaron las dos rutas del generador con datos sintéticos, el texto literal en la página renderizada y `git diff --check`. No se probaron transacciones, firmas ni redes en vivo.

## Relación con la preparación poscuántica

Restaurar el build hace reproducible el trabajo en el sitio que aloja la [guía de criptografía de Sui](https://docs.sui.io/develop/cryptography/). El cambio de contenido sobre ML-DSA es independiente y no forma parte de este PR.
