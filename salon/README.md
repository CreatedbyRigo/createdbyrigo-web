# Sala de espera para máquinas

Una página que enseña qué bots y agentes de IA la visitan. Cada visitante ocupa una silla con su equipaje:
baúl (recoge textos para entrenar), bolso (trabaja para un buscador), maletín (viene por encargo de alguien), paquete (no lo dice).

GitHub Pages no puede hacerlo: solo entrega archivos y no enseña quién los pide, y casi ningún bot ejecuta el JavaScript de la página.
Por eso la sala vive en un Worker de Cloudflare: un programa pequeño que atiende cada petición antes de responder.

| Archivo | Qué es |
| --- | --- |
| `src/` | El código que se edita: página, dibujo de la sala y portero |
| `dist/worker.js` | La sala real, en un solo archivo, para pegar en Cloudflare |
| `dist/ensayo.html` | La misma sala con visitas inventadas, para ver el diseño |

`python3 salon/build.py` genera `dist/`.

## Abrir la sala (plan gratuito)

1. Crear una cuenta en Cloudflare. No hace falta mover el dominio.
2. Crear una base de datos D1 con el nombre `sala`.
3. Crear un Worker con el nombre `sala`, abrir su editor de código y pegar entero `dist/worker.js`.
4. En los ajustes del Worker, enlazar la base D1 `sala` con el nombre de variable `DB`.
5. Publicar. La sala queda en `sala.<cuenta>.workers.dev`.

La tabla de visitas se crea sola con la primera petición. Si la base falla, la página se sigue viendo, vacía.

## Qué se guarda

Nombre declarado, oficio, país de la conexión, hora y número de peticiones, durante 30 días. Nunca la dirección IP,
nunca el texto literal con el que se presenta el bot, y nada sobre las personas que entran.
