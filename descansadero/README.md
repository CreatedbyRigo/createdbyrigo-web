# Descansadero

Un lugar de descanso para máquinas y personas, dibujado como una aventura gráfica de los 90. Prueba mínima: visitas inventadas.

- `originales/` · las tres fases pintadas con Gemini (cuenta createdbyrigo, 25 dic 2026), con el mismo encuadre. Son capturas de 861×484; bastan porque la escena trabaja a 640×360.
- `preparar_arte.py` · separa cielo, terreno y grupos de casas nuevas. Se ejecuta dentro de esta carpeta.
- `src/personajes.js` · el generador: misma semilla, mismo personaje.
- `src/escena.js` · viento, nubes, molinos, caminos, luz por hora y crecimiento.
- `build.py` · genera `dist/prueba.html`, un solo archivo.

Letra: Pixelify Sans, SIL Open Font License 1.1.
