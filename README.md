# Contribuciones de código abierto

Este repositorio reúne las contribuciones de Quantum a proyectos de cripto y preparación poscuántica. Cada ficha enlaza un cambio verificable y explica su alcance. El [registro de Quantum](https://quantum.otracosa.app/contribuciones/) muestra las fichas de la rama `main` desde la carpeta [contributions](contributions/).

## Formato de las fichas

- Una ficha por cambio. Guárdala directamente en `contributions/YYYY-MM-DD-slug.md`. Usa la fecha en que preparaste el aporte para revisión o lo publicaste por primera vez en el fork. El slug usa letras minúsculas ASCII, números y guiones. Conserva el nombre al actualizar la ficha.
- Escribe Markdown en UTF-8, hasta 64 KiB. El primer bloque es un comentario `quantum-contribution` con un único objeto JSON sin comentarios internos ni comas finales. El JSON ocupa como máximo 3,072 caracteres. Usa los once campos del ejemplo. El primer H1, después del comentario, coincide con `title`.
- Escribe `title` (hasta 120 caracteres), `network` (40), `summary`, `verification` y `pq_relevance` (420 cada uno) en texto plano de una línea. Usa español en los tres campos descriptivos. `upstream` identifica el proyecto como `owner/repository`. `updated` usa `YYYY-MM-DD` y es igual o posterior a la fecha del nombre.
- `patch_url` enlaza a un commit público de GitHub con su SHA completo de 40 caracteres. `upstream_pr` enlaza al PR público del repositorio indicado en `upstream`, salvo el estado `ready_for_review`, que lleva `null`.
- En el cuerpo explica el problema, el cambio, las pruebas, qué quedó fuera de las pruebas y la relación con la preparación poscuántica. Enlaza evidencia pública y conserva las atribuciones. Deja fuera credenciales, rutas privadas, datos de cuentas e información de revisiones internas.

| `status` | Cuándo usarlo |
| --- | --- |
| `ready_for_review` | Cambio disponible en el fork y pendiente de revisión antes de abrir un PR. |
| `pr_open` | El PR upstream existe y sigue abierto. |
| `merged` | GitHub confirma que el PR fue integrado. |
| `closed` | GitHub confirma que el PR se cerró sin integrarse. |

`status` y `updated` registran la última verificación. Quantum lee estos campos desde el Markdown. Verifica el PR y actualiza la ficha cuando cambie su estado.

### Ejemplo

```md
<!-- quantum-contribution
{
  "schema": 1,
  "title": "Vector: límites de recursos en transacciones V1",
  "network": "Solana",
  "upstream": "blueshift-gg/vector",
  "status": "pr_open",
  "updated": "2026-12-06",
  "summary": "El SDK conserva los límites predeterminados si un campo opcional llega como undefined.",
  "verification": "Pasaron 35 pruebas offline del SDK y la comprobación de tipos.",
  "pq_relevance": "Los presupuestos correctos permiten preparar mensajes V1 con firmas ML-DSA-44.",
  "patch_url": "https://github.com/coder-otracosa-app/vector/commit/71ec2d7768056cba09a18fec696330c08a1be69d",
  "upstream_pr": "https://github.com/blueshift-gg/vector/pull/31"
}
-->

# Vector: límites de recursos en transacciones V1

## Problema

El SDK podía perder los límites de una transacción V1.

## Cambio y pruebas

Los dos valores se completan por separado y se verifican al decodificar el mensaje.
```

### Validación

Desde la raíz, con Node.js 20 o posterior:

```sh
node scripts/validate-contributions.mjs
```

El comando comprueba los nombres, el esquema, los enlaces y las contribuciones duplicadas. Si pasa, publica la ficha en `main` mediante el flujo de la tarea. La página detecta la nueva revisión sin que tengas que editar un índice o desplegar Quantum. El índice del navegador se actualiza al recargar después de su caché de cinco minutos.

## Prompt para las tareas de Cloud

```text
Al registrar una contribución en coder-otracosa-app/crypto-contributions, agrega o actualiza un solo archivo por contribución en contributions/ y sigue la sección «Formato de las fichas» del README. Conserva el nombre YYYY-MM-DD-slug.md, abre con el comentario quantum-contribution de esquema 1 y usa un H1 idéntico a title. Escribe summary, verification y pq_relevance en español, en texto plano, con el problema, las pruebas realmente ejecutadas, sus límites y la relación técnica con lo poscuántico. Verifica el estado del PR en GitHub, fija el enlace al SHA completo y conserva la ficha existente al cambiar el estado. Usa únicamente evidencia pública. Ejecuta node scripts/validate-contributions.mjs y publica el archivo validado en main mediante el flujo autorizado de la tarea.
```
