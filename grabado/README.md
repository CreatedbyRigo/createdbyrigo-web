# El Descanso del Tránsito (grabado)

Tercera dirección: la misma escena del mirador como grabado del XIX, con un moodboard de dibujo de Rigo como referencia (Bayard, Kentridge, Fabelo, estudios a sanguina).

- `originales/`: láminas de Gemini. `aldea` y `ciudad` comparten encuadre; `cabezas` y `cosas` son piezas sueltas; `cuerpos`, `sentados`, `criaturas` y `reposo` son los primeros fotogramas de la animación. `pueblo` no se usa.
- `fotogramas/`: 38 dibujos sacados de cuatro vídeos de Flow (Veo 3.1 Lite), uno por lámina, con cada figura andando en su casilla. 01-12 trajes, 21-32 criaturas, 41-46 trajes sentados, 61-67 criaturas en reposo.
- `preparar_arte.py`: fondo, ciudad en tinta (88 grupos de casas) y la misma ciudad a lápiz para lo que aún no existe.
- `recortar_marionetas.py` y después `recortar_fotogramas.py`: recortan las láminas y calculan suelo y cuello (`arte/piezas.json`).
- `src/personajes.js`: 1.296 figuras humanas (18 cabezas × 12 trajes × 6 aguadas) y 18 criaturas. El oficio decide el cortejo: entrena, bestiario; busca, perros; encargo, autómatas; sin nombre, fantasmas; personas, rostro, gato o conejo. La sanguina se reserva para quien mira.
- `src/escena.js`: caminos, sitios, rastro de carboncillo, luz por hora. La figura avanza solo cuando cambia de dibujo (4 a 8 por segundo), así los pies no patinan.
- `build.py` genera `dist/prueba.html`. Letra: Old Standard TT (OFL).

Las visitas son inventadas. Las reales vendrán del Worker de `../salon`, aún sin desplegar.
