# El Descanso del Tránsito (grabado)

Tercera dirección: la misma escena del mirador como grabado del XIX, con un moodboard de dibujo de Rigo como referencia (Bayard, Kentridge, Fabelo, estudios a sanguina).

- `originales/`: láminas de Gemini. `aldea` y `ciudad` comparten encuadre; `cabezas`, `cuerpos`, `sentados` y `cosas` son las piezas del teatro de papel. `pueblo` no se usa.
- `preparar_arte.py`: fondo, ciudad en tinta (88 grupos de casas) y la misma ciudad a lápiz para lo que aún no existe.
- `recortar_marionetas.py`: recorta las láminas y calcula dónde encaja el cuello (`arte/piezas.json`).
- `src/personajes.js`: 18 cabezas × 12 trajes × 6 aguadas = 1.296 figuras. La sanguina se reserva para quien mira.
- `src/escena.js`: caminos, sitios, rastro de carboncillo, luz por hora.
- `build.py` genera `dist/prueba.html`. Letra: Old Standard TT (OFL).

Las visitas son inventadas. Las reales vendrán del Worker de `../salon`, aún sin desplegar.
