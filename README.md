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

## Inglés

`python3 tools/translate_en.py` genera `en/index.html` y `en/gallery-case.html` desde las páginas en español.
Cada texto visible tiene su traducción en el script; si cambias una frase en español y no su traducción,
el script se detiene y dice cuál falta, para que nada salga a medio traducir.

## Webflow

`index.html` es la fuente única. Para Webflow, `python3 tools/build_webflow.py` genera `dist/` para las cuatro páginas (ES y EN):
un `.css`, un `.js`, un `-embed.html` y un `-head.html` por página, que cargan desde jsDelivr un commit fijo del repo.
El contenido de `dist/embed.html` va en un Code Embed de una página de Webflow (necesita un plan de pago:
el plan gratuito Starter no admite código personalizado). Cada cambio: editar la página, `translate_en.py`, `build_webflow.py`, commit y push, otra vez `build_webflow.py`
(ahora los embeds apuntan a ese commit), commit y push, y pegar el embed nuevo en Webflow.
