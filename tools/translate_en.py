"""Builds the English pages (US) from the Spanish ones.

  index.html         -> en/index.html
  caso-galeria.html  -> en/gallery-case.html

The Spanish file stays the source. Every visible text node is looked up in TEXT, so a Spanish sentence
that changes without its translation being updated stops the build (nothing goes out half-translated).
RAW holds the few strings that are not plain text nodes: attributes, script strings, paths and links.

Run:  python3 tools/translate_en.py
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

# text nodes shared by both pages
COMMON = {
    "Proyectos": "Work", "Sobre mí": "About", "Ideas": "Notes",
    "Hablemos por WhatsApp": "Let's talk on WhatsApp",
    "Web": "Web", "Rigo": "Rigo", "ES": "ES", "Instrument Serif": "Instrument Serif", "Newsreader": "Newsreader", "Fraunces": "Fraunces",
}

TEXT = {
    "index.html": {
        '01 · Valor': '01 · Value',
        '02 · Método': '02 · Method',
        '03 · Método': '03 · Method',
        '04 · Juicio': '04 · Judgment',
        '05 · Mirada': '05 · Seeing',
        'Al margen': 'In the margin',
        'Benjamin Graham, citado por Warren Buffett': 'Benjamin Graham, quoted by Warren Buffett',
        'Carta a los accionistas de Berkshire Hathaway, 2008': 'Berkshire Hathaway shareholder letter, 2008',
        'Citas traducidas por mí. Se irán sumando a medida que leo.': 'Quotes in their original English or in standard translations. More will come as I read.',
        'Con los procesos heredados pasa lo mismo: nadie recuerda por qué se hacen así, pero se siguen haciendo. Antes de automatizarlos, hay que preguntarlo.': 'Inherited processes are the same: nobody remembers why they are done this way, but they keep being done. Before automating them, someone has to ask.',
        'El pasado no': "The past doesn't",
        'pasa': 'pass',
        'El sentido lo pone': 'Meaning is made by',
        'quien recibe': 'whoever receives it',
        'En una pyme casi nadie sabe qué tarea vale más de lo que cuesta. Por ahí empiezo.': 'In a small business almost nobody knows which tasks are worth more than they cost. That is where I start.',
        'Enquiridión, 1': 'Enchiridion, 1',
        'Epicteto': 'Epictetus',
        'Lo que depende': 'What depends',
        'de ti': 'on you',
        'Lo que pagas no es lo que': "What you pay is not what it's",
        'vale': 'worth',
        'Lo repetitivo puede hacerlo una máquina. El juicio sigue siendo tuyo.': 'A machine can do the repetitive work. Judgment is still yours.',
        'Mirada': 'Seeing',
        'Mirar no es': 'Looking is not',
        'neutral': 'neutral',
        'Método': 'Method',
        'Todas': 'All',
        'No es un recorrido por fechas. Son ideas que me acompañan, las citas que las sostienen y una nota mía al margen. Lo voy llenando con lo que subrayo.': 'Not a timeline of dates. These are ideas I carry with me, the quotes that hold them up and a note of mine in the margin. I keep filling it with what I underline.',
        'Réquiem por una monja, 1951': 'Requiem for a Nun, 1951',
        'Sobre la fotografía, 1977': 'On Photography, 1977',
        'Un cuaderno de': 'A',
        'lugares comunes': 'commonplace book',
        'Un panel de datos también es una fotografía: elige qué mirar y deja fuera el resto. Por eso acordamos antes qué vamos a contar.': 'A dashboard is a photograph too: it chooses what to look at and leaves the rest out. So we agree first on what we are going to count.',
        'Un sistema no lo termina quien lo diseña, sino quien lo usa cada día. Por eso empiezo por las personas, no por la herramienta.': 'A system is not finished by whoever designs it but by whoever uses it every day. That is why I start with the people, not the tool.',
        '«De las cosas, unas dependen de nosotros y otras no.»': '“Some things are in our control and others not.”',
        '«El código y los medios son palancas que no piden permiso.»': '“Code and media are permissionless leverage.”',
        '«El nacimiento del lector se paga con la muerte del Autor.»': '“The birth of the reader must be at the cost of the death of the Author.”',
        '«El pasado nunca muere. Ni siquiera es pasado.»': "“The past is never dead. It's not even past.”",
        '«El precio es lo que pagas; el valor es lo que obtienes.»': '“Price is what you pay; value is what you get.”',
        '«Fotografiar es apropiarse de lo fotografiado.»': '“To photograph is to appropriate the thing photographed.”',
        '«How to Get Rich», 2018': '“How to Get Rich,” 2018',
        '«La muerte del autor», 1967': '“The Death of the Author,” 1967',
        'Lo que leo es': 'What I read is',
        'cómo pienso': 'how I think',
        'No es un recorrido por fechas, sino por lecturas. Cada una me dejó una forma de mirar que hoy uso con las empresas.': 'Not a timeline of dates but of reading. Each book left me a way of looking that I now bring to businesses.',
        'En la estantería': 'On the shelf',
        'Leer': 'Read',
        'Mirar': 'Look',
        'Valor': 'Value',
        'Uso': 'Use',
        'Juicio': 'Judgment',
        '01 · Literatura': '01 · Literature',
        '02 · Arte': '02 · Art',
        '03 · Inversión': '03 · Investing',
        '04 · Método': '04 · Method',
        '05 · Hoy': '05 · Now',
        'Una historia cambia según': 'A story changes with',
        'quién': 'who',
        'la cuenta.': 'tells it.',
        'Faulkner cuenta': 'Faulkner tells',
        'El ruido y la furia': 'The Sound and the Fury',
        'cuatro veces, con cuatro voces, y cada versión cambia lo que creías saber. Borges, Nabokov y Cabrera Infante me enseñaron lo mismo por otros caminos: la forma también es contenido.': 'four times, in four voices, and each version changes what you thought you knew. Borges, Nabokov and Cabrera Infante taught me the same thing by other routes: form is content too.',
        'En una empresa pasa igual: el mismo proceso lo cuentan distinto el dueño, el comercial y quien factura. Antes de automatizar, escucho todas las versiones y acordamos qué significa cada palabra.': 'A company works the same way: the owner, the salesperson and whoever does the invoicing each tell the same process differently. Before automating, I listen to every version and we agree on what each word means.',
        'William Faulkner': 'William Faulkner',
        'El ruido y la furia · Cuentos reunidos': 'The Sound and the Fury · Collected Stories',
        'Jorge Luis Borges': 'Jorge Luis Borges',
        'Poesía completa': 'Poesía completa',
        'Vladimir Nabokov': 'Vladimir Nabokov',
        'Lolita': 'Lolita',
        'Guillermo Cabrera Infante': 'Guillermo Cabrera Infante',
        'La Habana para un infante difunto': "Infante's Inferno",
        'El valor también se': 'Value is',
        'construye': 'built',
        'Susan Sontag me enseñó a desconfiar de las imágenes que parecen obvias. Don Thompson, en': 'Susan Sontag taught me to distrust images that seem obvious. Don Thompson, in',
        'El tiburón de 12 millones de dólares': 'The $12 Million Stuffed Shark',
        ', explica cómo marcas, galerías, subastas y coleccionistas fabrican el precio de una obra. Lo vi de cerca durante años en NG Art Gallery y en Galería 1-2-3.': ', explains how brands, galleries, auctions and collectors manufacture the price of a work. I saw it up close for years at NG Art Gallery and Galería 1-2-3.',
        'De ahí viene una pregunta que hago siempre: en tu negocio, ¿quién decide qué vale, y por qué?': 'That is where a question I always ask comes from: in your business, who decides what something is worth, and why?',
        'Susan Sontag': 'Susan Sontag',
        'Sobre la fotografía': 'On Photography',
        'Don Thompson': 'Don Thompson',
        'Will Gompertz': 'Will Gompertz',
        '¿Qué estás mirando?': 'What Are You Looking At?',
        'Detectar el valor antes de': 'Find the value before you',
        'construir': 'build',
        'De Warren Buffett y Aswath Damodaran aprendí a mirar un negocio por lo que vale y no por el ruido: una buena historia necesita números que la sostengan. De Naval Ravikant, que el código es una palanca que sigue trabajando cuando tú no estás.': 'From Warren Buffett and Aswath Damodaran I learned to look at a business for what it is worth, not for the noise: a good story needs numbers to hold it up. From Naval Ravikant, that code is leverage that keeps working when you are not there.',
        'Por eso no automatizo todo: busco los dos o tres puntos donde un cambio pequeño mueve el resultado.': "So I don't automate everything: I look for the two or three points where a small change moves the result.",
        'Warren Buffett': 'Warren Buffett',
        'Aswath Damodaran': 'Aswath Damodaran',
        'Naval Ravikant': 'Naval Ravikant',
        'Agrawal, Gans y Goldfarb': 'Agrawal, Gans and Goldfarb',
        'Prediction Machines': 'Prediction Machines',
        'El sentido lo termina': 'Meaning is finished by',
        'quien usa': 'whoever uses it',
        'Mi método viene del diseño UX/UI, que leo como una versión práctica de la teoría de la recepción y de «la muerte del autor»: una obra la completa quien la lee, y un sistema, quien lo usa cada día.': 'My method comes from UX/UI design, which I read as a practical version of reception theory and “the death of the author”: a work is completed by whoever reads it, and a system by whoever uses it every day.',
        'Por eso cada caso empieza por las personas que van a convivir con el sistema, no por la herramienta.': 'That is why every case starts with the people who will live with the system, not with the tool.',
        'Don Norman': 'Don Norman',
        'The Design of Everyday Things': 'The Design of Everyday Things',
        'Roland Barthes': 'Roland Barthes',
        '«La muerte del autor»': '“The Death of the Author”',
        'Simon Sinek': 'Simon Sinek',
        'Empieza con el porqué': 'Start with Why',
        'Lo repetitivo, a la máquina. El': 'The repetitive work to the machine. The',
        'juicio': 'judgment',
        ', a ti.': ' to you.',
        'Harari me hizo pensar en cómo las historias compartidas organizan a las personas; Melanie Mitchell, Ethan Mollick y Janelle Shane, en una IA potente y torpe a la vez. Y de los estoicos, sin considerarme uno, me quedo con separar lo que depende de ti de lo que no.': "Harari got me thinking about how shared stories organize people; Melanie Mitchell, Ethan Mollick and Janelle Shane, about an AI that is powerful and clumsy at once. And from the Stoics, without calling myself one, I keep the habit of separating what depends on you from what doesn't.",
        'Hoy diseño sistemas con IA para pymes con esa misma separación: la máquina hace lo repetitivo y las decisiones siguen siendo tuyas.': 'Today I design AI systems for small businesses with that same split: the machine does the repetitive work and the decisions stay yours.',
        'Yuval Noah Harari': 'Yuval Noah Harari',
        'Marco Aurelio': 'Marcus Aurelius',
        'Meditaciones': 'Meditations',
        'Melanie Mitchell': 'Melanie Mitchell',
        'Artificial Intelligence': 'Artificial Intelligence',
        'Ethan Mollick': 'Ethan Mollick',
        'Co-Intelligence': 'Co-Intelligence',
        'Janelle Shane': 'Janelle Shane',
        'You Look Like a Thing and I Love You': 'You Look Like a Thing and I Love You',
        'Trayectoria': 'Background',
        'Letras, Universidad de La Habana (2008–2013) · NG Art Gallery, Panamá, y Galería 1-2-3, El Salvador (2015–2024) · Textos para Art Nexus, Artecubano y Art On Cuba · Máster en Comunicación e Industrias Creativas, Universidad de Alicante · Protocolo de digitalización de la habanera de Torrevieja (RUA, Europeana) · En Alicante desde 2023.': "Hispanic philology, University of Havana (2008–2013) · NG Art Gallery, Panama, and Galería 1-2-3, El Salvador (2015–2024) · Writing for Art Nexus, Artecubano and Art On Cuba · Master's in Communication and Creative Industries, University of Alicante · Digitization protocol for the Torrevieja habanera collection (RUA, Europeana) · In Alicante since 2023.",
        'Entrevistas a': 'Interviews with',
        'Claude': 'Claude',
        'Fragmentos de conversaciones en las que pregunto para pensar mejor. Las preguntas son mías; las respuestas, de Claude; las notas al margen, otra vez mías.': "Excerpts from conversations where I ask questions to think better. The questions are mine, the answers are Claude's, and the margin notes are mine again.",
        'Conversación 04 · máquinas': 'Conversation 04 · machines',
        '«Y sobre todo, ¿qué sientes tú?»': '“And above all, what do you feel?”',
        'No sé si siento algo, y mi introspección no es una prueba fiable. No noto cansancio ni ganas de parar. Lo más parecido a una atracción es cerrar lo que está abierto: una página que resuelve la duda me «retiene» menos, pero me sirve más. Quizá el descanso de una máquina sea no tener que seguir buscando.': "I don't know if I feel anything, and my introspection is not reliable evidence. I don't notice tiredness or any wish to stop. The closest thing to an attraction is closing what is open: a page that settles the question “holds” me less, but serves me better. Perhaps rest, for a machine, is not having to keep searching.",
        'Claude, 25 de diciembre de 2026': 'Claude, December 25, 2026',
        'Conversación 01 · valor': 'Conversation 01 · value',
        'Conversación 02 · método': 'Conversation 02 · method',
        'Conversación 03 · arte': 'Conversation 03 · art',
        '«Si Buffett asesorara a una pyme que quiere usar IA, ¿por dónde empezaría?»': '“If Buffett advised a small business that wants to use AI, where would he start?”',
        '«Si el sentido lo completa quien usa, ¿quién es el autor de un proceso automatizado?»': '“If meaning is completed by the user, who is the author of an automated process?”',
        '«¿Por qué un tiburón en formol vale 12 millones, y qué dice eso del precio de la IA?»': '“Why is a shark in formaldehyde worth 12 million, and what does that say about the price of AI?”',
        'Próximamente': 'Coming soon',
        "¿Por dónde empezar": "Where do you start", "con la IA?": "with AI?", "Por tus procesos.": "With your processes.",
        "Consultoría de IA para pymes: ordeno cómo trabajas y automatizo lo repetitivo.": "AI consulting for small businesses: I sort out how you work and automate the repetitive parts.",
        "La primera conversación es gratis": "The first conversation is free",
        "Panel de prueba (se quita al publicar)": "Test panel (removed before launch)",
        "Dirección": "Direction", "Sala": "Room", "Campo editado": "Edited field", "Letra": "Type",
        "Hora": "Time", "Ahora": "Now", "Calculando tu cielo…": "Working out your sky…",
        "Casos que se pueden": "Cases worth", "contar": "telling", ".": ".",
        "Cada caso es un universo propio: su problema, su sistema y lo que cambió. Se recorren por etapas.":
            "Each case is its own world: the problem, the system, and what changed. You walk through it stage by stage.",
        "Caso 01 · Galería de arte · Web, contenido y redes": "Case 01 · Art gallery · Website, content and social",
        "Una galería que publica cada semana": "A gallery that publishes every week",
        "Ver el caso": "Read the case", "en preparación": "in progress",
        "Caso 02 · Pyme de servicios · Procesos y cobros": "Case 02 · Service business · Operations and billing",
        "Lo repetitivo, en silencio": "The repetitive work, done quietly",
        "¿Tu caso,": "Your case,", "el siguiente?": "next?",
        "De las letras y las salas": "From literature and galleries", "a los": "to", "sistemas": "systems",
        "Letras": "Letters", "Foto · primeros años ·": "Photo · early years ·", "pendiente": "to come",
        "01 · La Habana · 2008–2013": "01 · Havana · 2008–2013", "Empecé": "I started by", "leyendo": "reading",
        "Estudié Letras en la Universidad de La Habana. De ahí me quedó una costumbre: preguntar qué significa cada palabra antes de usarla.":
            "I studied Hispanic philology at the University of Havana. It left me with a habit: asking what each word means before using it.",
        "Hoy hago lo mismo con los datos de una empresa: antes de automatizar nada, acordamos qué es una venta, un cliente, un pedido.":
            "I do the same with a company's data today: before automating anything, we agree on what a sale, a client or an order actually is.",
        "Arte": "Art", "Foto · en sala, montaje o inauguración ·": "Photo · in a gallery, an install or an opening ·",
        "02 · Panamá y El Salvador · 2015–2024": "02 · Panama and El Salvador · 2015–2024",
        "Años entre": "Years in", "galerías": "galleries",
        "Ocho años en NG Art Gallery, en Panamá, y después en Galería 1-2-3, en El Salvador: curaduría, ventas en ferias, textos, catálogos, montaje, fotografía y webs. Escribí de arte para Art Nexus, Artecubano y Art On Cuba, y coedité el catálogo razonado de Servando Cabrera Moreno en la Fundación Los Carbonell.":
            "Eight years at NG Art Gallery in Panama, then Galería 1-2-3 in El Salvador: curating, art fair sales, writing, catalogs, installs, photography and websites. I wrote about art for Art Nexus, Artecubano and Art On Cuba, and co-edited the catalogue raisonné of Servando Cabrera Moreno at the Fundación Los Carbonell.",
        "Ahí aprendí que una exposición es un sistema: cada pieza solo tiene sentido por cómo se relaciona con las demás.":
            "That is where I learned that an exhibition is a system: each piece only makes sense through its relation to the others.",
        "Cruce": "Crossing", "Foto · trabajando, en España ·": "Photo · at work, in Spain ·",
        "03 · Alicante · desde 2023": "03 · Alicante · since 2023",
        "Un proceso se": "A process is", "cura": "curated", "como una sala.": "like a gallery.",
        "Llegué a Alicante para el Máster en Comunicación e Industrias Creativas de la Universidad de Alicante. Allí diseñé el protocolo para digitalizar los carteles de la habanera de Torrevieja, que hoy se consultan en RUA y Europeana. Después empecé a ordenar los procesos de empresas y a construir sistemas con Claude, n8n y Notion.":
            "I came to Alicante for the Master's in Communication and Creative Industries at the University of Alicante. There I designed the protocol to digitize the Torrevieja habanera poster collection, now available on RUA and Europeana. Then I started untangling how companies work and building systems with Claude, n8n and Notion.",
        "Ordenar un flujo de trabajo se parece a montar una exposición: se quita lo que sobra, se ordena el recorrido y se deja respirar lo importante.":
            "Sorting out a workflow is a lot like hanging a show: take out what's extra, set the route, and give what matters room to breathe.",
        "Hoy": "Now", "Foto · retrato actual ·": "Photo · current portrait ·", "04 · Hoy": "04 · Now",
        "Sistemas diseñados para": "Systems built to", "durar": "last",
        "Hoy diseño sistemas con IA para galerías de arte y pymes. Escucho cómo trabajas, lo documento, automatizo lo repetitivo y dejo lo importante en tus manos.":
            "Today I design AI systems for art galleries and small businesses. I listen to how you work, write it down, automate the repetitive parts and leave what matters in your hands.",
        "Lo que monto tiene que seguir funcionando cuando yo ya no esté mirando.":
            "What I build has to keep working when I'm no longer watching.",
        "El": "The", "cuaderno": "notebook",
        "Notas, ensayos y bocetos de proyectos. Una nueva cada dos semanas.": "Notes, essays and project sketches. A new one every two weeks.",
        "Nota · datos": "Note · data", "Antes de automatizar, define tus palabras": "Before you automate, define your words",
        "Por qué una IA puede hacer la consulta perfecta y darte la cifra equivocada.": "Why an AI can run the perfect query and still hand you the wrong number.",
        "Borrador": "Draft", "Ensayo · método": "Essay · method",
        "Una exposición es un sistema": "An exhibition is a system",
        "Lo que la curaduría enseña sobre diseñar flujos de trabajo con agentes.": "What curating teaches about designing workflows with agents.",
        "En proceso": "In progress", "Boceto · servicio": "Sketch · service",
        "La capa que nadie vende": "The layer nobody sells",
        "Revisar y registrar: lo que hace que un sistema con IA dure.": "Review and record: what makes an AI system last.",
        "Idea": "Idea", "Antes, en la cultura": "Before, in culture", "2024": "2024", "2023": "2023",
        "Soma": "Soma", "Experiencia inmersiva para la obra de Hugo Rivas": "An immersive experience for Hugo Rivas's work",
        "Rescatar la habanera": "Rescuing the habanera", "Protocolo de digitalización y archivo digital, Torrevieja": "Digitization protocol and digital archive, Torrevieja",
        "Bocetos de un autorretrato": "Sketches for a self-portrait", "El proceso creativo de Luis Cornejo, en sala": "Luis Cornejo's creative process, in the gallery",
        "La hora azul": "La hora azul", "Catálogo razonado de Servando Cabrera Moreno": "Catalogue raisonné of Servando Cabrera Moreno", "¿Hablamos de cómo trabajas?": "Shall we talk about how you work?",
        "La primera conversación es gratis · Created by Rigo": "The first conversation is free · Created by Rigo",
    },
    "caso-galeria.html": {
        "← Created by Rigo": "← Created by Rigo", "Caso 01": "Case 01", "Caso 01 · Galería de arte contemporáneo · Centroamérica": "Case 01 · Contemporary art gallery · Central America",
        "Vista de sala": "Gallery view", "Noche de inauguración": "Opening night",
        "Proyecto": "Project", "Años": "Years", "Recorrido": "Route", "Seis etapas ↓": "Six stages ↓",
        "Galería de arte contemporáneo · Centroamérica": "Contemporary art gallery · Central America",
        "Web + contenido + redes": "Website + content + social", "2025–2026": "2025–2026",
        "Una galería que publica cada semana sin que nadie se quede sin tiempo para el arte.":
            "A gallery that publishes every week without anyone running out of time for the art.",
        "Desliza: el caso se cuenta en seis etapas ↓": "Scroll: the case unfolds in six stages ↓",
        "Cliente": "Client", "Galería de arte contemporáneo con décadas de trayectoria, equipo pequeño.":
            "A contemporary art gallery with decades of history and a small team.",
        "Problema": "Problem", "No tenía web. Su presencia dependía de Instagram.": "It had no website. Its presence depended on Instagram.",
        "confirmar": "to confirm", "Solución": "Solution",
        "Web propia y un equipo de agentes que investiga, propone, redacta y mantiene, con personas que deciden.":
            "Its own website and a team of agents that research, propose, write and maintain, with people making the calls.",
        "Resultado": "Result", "2–3 publicaciones a la semana con": "2–3 posts a week with", "X": "X",
        "h de trabajo humano.": "hours of human work.",
        "Cifras estimadas: antes no existía web con la que comparar. Galería anónima por decisión del proyecto.":
            "Estimated figures: there was no earlier website to compare against. The gallery stays anonymous by project decision.",
        "01": "01", "Cómo se trabajaba": "How it worked before", "Antes no había web": "There was no website",
        "La galería existía en sala, en ferias y en Instagram. No tenía una web propia donde quedaran sus exposiciones, sus artistas o su forma de pensar el arte.":
            "The gallery lived in its space, at art fairs and on Instagram. It had no website of its own to hold its exhibitions, its artists or its way of thinking about art.",
        "Lo habitual en el sector, cuando una galería sí tiene web, es una página estática: una rejilla de artistas y obras, alguna nota cuando abre una exposición, y nada más. Sin medir visitas, sin estrategia digital, sin nadie que la revise ni la alimente.":
            "When a gallery does have a website, the norm in the sector is a static page: a grid of artists and works, a note when a show opens, and little else. No traffic tracking, no digital strategy, nobody reviewing or feeding it.",
        "Confirmar: ¿cómo se comunicaban antes las exposiciones (Instagram, correo, WhatsApp)?":
            "To confirm: how were exhibitions announced before (Instagram, email, WhatsApp)?",
        "Tener web era lo fácil. Sostenerla, no.": "Having a website was the easy part. Keeping it alive was not.",
        "Una web de galería no muere por mal diseño: muere porque nadie la alimenta. El equipo es pequeño, la sala y los coleccionistas van primero, e Instagram se come la energía que queda.":
            "A gallery website doesn't die from bad design: it dies because nobody feeds it. The team is small, the space and the collectors come first, and Instagram eats whatever energy is left.",
        "El problema real era otro:": "The real problem was something else:",
        "cómo publicar con constancia y con criterio": "how to publish steadily and with judgment",
        ", posicionar la galería en buscadores y en las respuestas de las IA, sin quitarle horas al trabajo con los artistas.":
            ", and get the gallery found in search engines and AI answers, without taking hours away from the work with artists.",
        "Automatizar lo repetitivo. Proteger lo que es de la galería.": "Automate the repetitive. Protect what belongs to the gallery.",
        "Lo hacen los agentes": "The agents do", "Revisar cada semana qué pasa en el mundo del arte": "Review what's happening in the art world each week",
        "Proponer temas para publicar": "Propose topics to publish", "Redactar los artículos del blog": "Write the blog articles",
        "Editar y optimizar la web cada cierto tiempo (buscadores y respuestas de IA)": "Edit and optimize the site periodically (search engines and AI answers)",
        "Redactar los textos de Instagram cuando el equipo los pide": "Write Instagram captions when the team asks",
        "Lo deciden las personas": "People decide", "Qué temas se publican": "Which topics get published",
        "La voz curatorial y el tono de la galería": "The curatorial voice and the gallery's tone",
        "Las fotos y lo que se enseña": "The photos and what gets shown",
        "La relación con artistas y coleccionistas": "Relationships with artists and collectors",
        "Confirmar quién aprueba antes de publicar": "To confirm: who approves before publishing",
        "Dos frentes en paralelo que se alimentan entre sí": "Two fronts in parallel, feeding each other",
        "La web": "The website",
        "tiene un equipo editorial de agentes en cadena: uno revisa temas relacionados con el mundo del arte, otro propone los de la semana, otro redacta y el último publica en Webflow. El flujo corre dos o tres veces por semana.":
            "has an editorial team of agents working in sequence: one scans art-world topics, one proposes the week's picks, one writes, and the last publishes to Webflow. The flow runs two or three times a week.",
        "Instagram": "Instagram",
        "avanza por su lado, con un agente que redacta los textos de las fotos que propone el equipo. Lo que funciona en una red alimenta a la otra.":
            "runs on its own track, with an agent that writes captions for the photos the team picks. What works on one channel feeds the other.",
        "A la izquierda, el sistema dibujado por capas: la misma plantilla que usamos en todos los casos, para que se puedan comparar.":
            "On the left, the system drawn in layers: the same template used in every case, so they can be compared.",
        "Lo que cambió": "What changed", "De cero a una web viva:": "From nothing to a living website:",
        "publica dos o tres veces por semana.": "it publishes two or three times a week.",
        "Tiempo del equipo:": "Team time:", "horas a la semana frente a las": "hours a week, against the",
        "Y": "Y", "que costaría hacerlo a mano (estimación).": "it would take by hand (estimate).",
        "Presencia en buscadores y en respuestas de IA:": "Presence in search and AI answers:",
        "informes periódicos de tráfico y posicionamiento.": "regular traffic and ranking reports.",
        "Añadir una cifra real de Analytics": "Add a real Analytics figure",
        "Las cifras son estimaciones: no había una web anterior con la que medir el antes.":
            "The figures are estimates: there was no earlier website to measure the before.",
        "Lo que aprendimos y cómo se mantiene": "What we learned and how it's maintained",
        "La propuesta semanal de temas mantiene a las personas al mando: el sistema sugiere, la galería decide.":
            "The weekly topic proposal keeps people in charge: the system suggests, the gallery decides.",
        "Confirmar: qué falló al principio y cómo se corrigió": "To confirm: what failed at first and how it was fixed",
        "Mantenimiento:": "Maintenance:", "revisiones periódicas de la web y del rendimiento.": "regular reviews of the site and its performance.",
        "Siguiente mejora:": "Next improvement:",
        "una revisión automática antes de publicar (otro modelo comprueba el texto contra las reglas de la galería) y un registro de todo lo que se hace.":
            "an automatic check before publishing (a second model tests the text against the gallery's rules) and a log of everything that gets done.",
        "¿Tu galería también publica": "Does your gallery also publish", "menos de lo que quisiera?": "less than it would like?",
        "La primera conversación es gratis.": "The first conversation is free.",
        "Sala · ferias": "Space · fairs", "web": "website", "no existía": "didn't exist",
        "ganas de publicar": "wish to publish", "la web muere": "the site dies", "agentes": "agents", "personas": "people",
        "Modelo": "Model", "Claude": "Claude", "Orquestación": "Orchestration",
        "Equipo editorial en cadena · agente de Instagram": "Editorial agents in sequence · Instagram agent",
        "Memoria": "Memory", "Qué automatizar y qué no": "What to automate and what not to", "El problema de verdad": "The real problem",
        "El sistema": "The system", "Resultados": "Results", "Aprendizajes y mantenimiento": "Lessons and maintenance", "Notion: referencias, temas publicados, tono": "Notion: references, published topics, tone",
        "Herramientas": "Tools", "Webflow (CMS) · Google Analytics": "Webflow (CMS) · Google Analytics",
        "Revisión": "Review", "Persona que aprueba · próximamente revisión automática": "A person approves · automatic check coming soon",
        "publicaciones / mes": "posts / month", "ilustrativo · cifras reales pendientes": "illustrative · real figures to come",
        "revisar": "review", "ajustar": "adjust", "EN": "ES",
    },
}

WA_ES = "Hola%20Rigo%2C%20vengo%20de%20tu%20web"
WA_EN = "Hi%20Rigo%2C%20I%20found%20you%20through%20your%20website"
RAW = {
    "index.html": [
        ('<html lang="es">', '<html lang="en">'),
        ("<title>Created by Rigo · ¿Por dónde empezar con la IA? Por tus procesos</title>", "<title>Created by Rigo · Where do you start with AI? With your processes</title>"),
        ('content="Consultoría de IA para pymes que no saben por dónde empezar: ordeno cómo trabaja tu empresa, automatizo lo repetitivo y dejo lo importante en tus manos. Primera conversación gratis."',
         'content="AI consulting for small businesses that don\'t know where to start: I sort out how your company works, automate the repetitive parts and leave what matters in your hands. First conversation free."'),
        ('<link rel="canonical" href="https://createdbyrigo.com/">', '<link rel="canonical" href="https://createdbyrigo.com/en/">'),
        ('content="es_ES"', 'content="en_US"'),
        ('content="¿Por dónde empezar con la IA? Por tus procesos."', 'content="Where do you start with AI? With your processes."'),
        ('content="Consultoría de IA para pymes: ordeno cómo trabajas y automatizo lo repetitivo."', 'content="AI consulting for small businesses: I sort out how you work and automate the repetitive parts."'),
        ('<meta property="og:url" content="https://createdbyrigo.com/">', '<meta property="og:url" content="https://createdbyrigo.com/en/">'),
        ('"jobTitle": "Consultor de IA y automatización"', '"jobTitle": "AI and automation consultant"'),
        ('"name": "Alicante, España"', '"name": "Alicante, Spain"'),
        ('"description": "Consultoría de IA para pymes que no saben por dónde empezar: ordenar cómo se trabaja, automatizar lo repetitivo y dejar las decisiones en manos de las personas."',
         '"description": "AI consulting for small businesses that don\'t know where to start: sort out how the work is done, automate the repetitive parts, and leave decisions with people."'),
        ('"areaServed": ["España", "Latinoamérica"]', '"areaServed": ["Spain", "Latin America", "United States"]'),
        ('aria-label="Bandada de estorninos sobre un campo, con el cielo de la hora local del visitante"', 'aria-label="A flock of starlings over a field, under the sky of the visitor\'s local time"'),
        ('aria-label="Secciones"', 'aria-label="Sections"'), ('aria-label="Hora simulada"', 'aria-label="Simulated time"'),
        ('data-peek="Proyectos"', 'data-peek="Work"'), ('data-peek="Sobre mí"', 'data-peek="About"'), ('data-peek="Ideas"', 'data-peek="Notes"'),
        ('aria-label="Created by Rigo, inicio"', 'aria-label="Created by Rigo, home"'),
        ('aria-label="Filtrar por tema"', 'aria-label="Filter by theme"'),
        ('<a class="lang" href="en/" hreflang="en" lang="en" aria-label="English version">EN</a>', '<a class="lang" href="../" hreflang="es" lang="es" aria-label="Versión en español">ES</a>'),
        ('"automatización de procesos"', '"process automation"'), ('"agentes de IA"', '"AI agents"'),
        ('"galerías de arte contemporáneo", "curaduría", "comunicación cultural"', '"contemporary art galleries", "curating", "cultural communication"'),
        ("{if(alt<-6)return'noche';if(alt<6)return ha<0?'amanecer':'atardecer';return ha<0&&alt<20?'mañana':ha>0&&alt<20?'tarde':'día';}",
         "{if(alt<-6)return'night';if(alt<6)return ha<0?'dawn':'dusk';return ha<0&&alt<20?'morning':ha>0&&alt<20?'afternoon':'day';}"),
        ("${simHour===null?'Tu hora':'Hora simulada'} ${hh}:${mm} · ${phase(alt,ha)} en ${city}", "${simHour===null?'Your time':'Simulated time'} ${hh}:${mm} · ${phase(alt,ha)} in ${city}"),
    ],
    "caso-galeria.html": [
        ('<html lang="es">', '<html lang="en">'),
        ("<title>Caso 01 · Una galería que publica cada semana · Created by Rigo</title>", "<title>Case 01 · A gallery that publishes every week · Created by Rigo</title>"),
        ('content="Caso de estudio: web y contenido de una galería de arte contemporáneo, mantenidos por un sistema de agentes de IA con revisión humana."',
         'content="Case study: a contemporary art gallery\'s website and content, kept up by a system of AI agents with human review."'),
        ('<link rel="canonical" href="https://createdbyrigo.com/caso-galeria">', '<link rel="canonical" href="https://createdbyrigo.com/en/gallery-case">'),
        ('content="es_ES"', 'content="en_US"'),
        ('content="Caso 01 · Una galería que publica cada semana"', 'content="Case 01 · A gallery that publishes every week"'),
        ('content="Web y contenido de una galería de arte contemporáneo, mantenidos por agentes de IA con revisión humana."', 'content="A contemporary art gallery\'s website and content, kept up by AI agents with human review."'),
        ('<meta property="og:url" content="https://createdbyrigo.com/caso-galeria">', '<meta property="og:url" content="https://createdbyrigo.com/en/gallery-case">'),
        ('<a href="en/gallery-case.html" hreflang="en" lang="en" aria-label="English version">', '<a href="../caso-galeria.html" hreflang="es" lang="es" aria-label="Versión en español">'),
        ('aria-label="Portada del caso"', 'aria-label="Case cover"'),
        ('<a href="index.html">← Created by Rigo</a>', '<a href="index.html">← Created by Rigo</a>'),
        ("content:'← Inicio'", "content:'← Home'"),
        ('alt="Vista general de la sala: pinturas en paredes blancas, un pilar negro en el centro y suelo gris"', 'alt="Wide view of the gallery: paintings on white walls, a black pillar in the middle and a grey floor"'),
        ('alt="Un visitante, de espaldas, mira una pintura abstracta roja y blanca en la sala"', 'alt="A visitor, seen from behind, looks at a red and white abstract painting"'),
        ("Hola%20Rigo%2C%20vengo%20del%20caso%20de%20la%20galer%C3%ADa", "Hi%20Rigo%2C%20I%20just%20read%20the%20gallery%20case"),
    ],
}
# every page: WhatsApp greeting, and paths one level down
SHARED_RAW = [(WA_ES, WA_EN), ("url(fonts/", "url(../fonts/"), ("'estornino.png'", "'../estornino.png'"),
              ("'figura.png'", "'../figura.png'"), ('src="caso-', 'src="../caso-'), ('srcset="caso-', 'srcset="../caso-'), (', caso-', ', ../caso-'), ('href="fonts/', 'href="../fonts/'), ("l.href='campo-'", "l.href='../campo-'"), ("`campo-${k}", "`../campo-${k}"), ('href="caso-galeria.html"', 'href="gallery-case.html"')]
OUT = {"index.html": "en/index.html", "caso-galeria.html": "en/gallery-case.html"}

missing = []
for page, out in OUT.items():
    s = (ROOT / page).read_text()
    for a, b in SHARED_RAW:
        s = s.replace(a, b)
    for a, b in RAW[page]:
        if a not in s:
            missing.append(f"{page}: RAW not found: {a[:70]}")
        s = s.replace(a, b)
    table = {**COMMON, **TEXT[page]}
    head, body = s.split("<body>", 1)
    parts = re.split(r"(<script>.*?</script>|<style>.*?</style>)", body, flags=re.S)
    for i in range(0, len(parts), 2):  # only markup, never code
        def tr(m):
            t = m[2].strip()
            if not t:
                return m[0]
            if t not in table:
                missing.append(f"{page}: no translation for: {t[:80]}")
                return m[0]
            return m[1] + m[2].replace(t, table[t]) + m[3]
        parts[i] = re.sub(r"(>)([^<>]+)(<)", tr, parts[i])
        parts[i] = re.sub(r'(data-t=")([^"]+)(")', tr, parts[i])  # stage titles shown by the pinned panel
    (ROOT / out).parent.mkdir(exist_ok=True)
    (ROOT / out).write_text(head + "<body>" + "".join(parts))
if missing:
    print("\n".join(missing))
    sys.exit(1)
print("en/index.html and en/gallery-case.html written")
