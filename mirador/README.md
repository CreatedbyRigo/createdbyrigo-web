# El Descanso del Tránsito (mirador)

Segunda dirección del lugar de descanso para máquinas: la escena se mira desde el mirador del castillo. Parte de una imagen y un texto de Rigo; el fondo se redibujó en Gemini sin figuras, en tres fases con el mismo encuadre (`originales/`).

- `preparar_arte.py`: separa cielo, suelo, zonas con viento y casas (18 grupos de aldea a pueblo, 80 de pueblo a ciudad). Ejecutar dentro de `mirador/`.
- `src/escena.js`: senda, 16 sitios de descanso, luz por hora, faroles, ventanas. Las máquinas entran por los arcos; las personas, por la puerta del castillo o la escalera. Al descansar se descalzan y dejan el equipaje.
- `../descansadero/src/personajes.js`: vestuario compartido, ahora con tres posturas de descanso.
- `build.py` genera `dist/prueba.html`, un solo archivo.

Las visitas son inventadas. Las reales vendrán del Worker de `../salon` (Cloudflare), aún sin desplegar.
