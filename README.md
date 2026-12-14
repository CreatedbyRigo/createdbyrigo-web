# Created by Rigo · web

Código de la web de [Created by Rigo](https://createdbyrigo.com): automatización con ojo crítico, sistemas diseñados para durar.

## Qué hay aquí

| Archivo | Qué es |
| --- | --- |
| `index.html` | Página principal: portada con la bandada de estorninos sobre el campo (el cielo sigue la hora local del visitante), y debajo Proyectos, Sobre mí e Ideas con scroll y parallax |
| `caso-galeria.html` | Caso 01: la web y el contenido de una galería de arte, contado en seis etapas con pinned scroll |
| `glosario/` | Glosario de efectos web con demostraciones en vivo |
| `fonts/` | Fuentes alojadas en la propia web (Instrument Serif, Inter, Josefin Sans, Roboto Slab) |
| `campo-*.webp` | Fondos de la portada: día, amanecer, atardecer y noche (versión de escritorio y de móvil) |
| `estornino.png`, `figura.png` | Hojas de sprites de los pájaros y de la figura que camina |

## Créditos

- Paso de la figura: captura de movimiento de la base de datos de Carnegie Mellon (sujeto 07, «walk»). The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Fuentes: Instrument Serif, Inter, Josefin Sans y Roboto Slab, con licencia SIL Open Font License.

## Cómo se publica

La web final vive en Webflow. Este repositorio guarda las versiones del código; la animación de la portada se cargará en Webflow desde aquí a través de jsDelivr.

## Webflow

`index.html` es la fuente única. Para Webflow, `python3 tools/build_webflow.py vX.Y` genera `dist/`:
`app.css`, `app.js` y `embed.html`, que cargan desde jsDelivr la versión etiquetada `vX.Y` del repo.
El contenido de `dist/embed.html` va en un Code Embed de una página de Webflow (necesita un plan de pago:
el plan gratuito Starter no admite código personalizado). Cada cambio: editar `index.html`, construir con
una etiqueta nueva, commit, `git tag vX.Y`, push con etiquetas, y cambiar la etiqueta en el embed.
