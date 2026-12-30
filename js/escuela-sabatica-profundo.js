/**
 * Escuela Sabática · Sección "Análisis Profundo" (Modo Estudiante) | IASD Belén
 * 1° Trimestre 2027 · Lección 1: La interpretación de las profecías apocalípticas
 * Incluye: 4 paneles visuales con ilustraciones originales, 3 tablas comparativas,
 * citas del Espíritu de Profecía (Elena G. de White), síntesis académica del
 * Comentario Bíblico Adventista (CBA) y léxico en idiomas originales.
 * 100% autónomo en el navegador (cero modificaciones a Supabase).
 */
(function () {
    'use strict';

    const VISUAL_PANELS = [
        {
            img: 'img/es-profundo-1t27-l1/01-daniel-misterios.jpg',
            kicker: 'Fundamento 1 · Daniel 2:27-28',
            title: 'Profecía Clásica vs. Profecía Apocalíptica',
            p1: 'A diferencia de los profetas clásicos (como Isaías o Jeremías), cuyas advertencias solían incluir una condición de arrepentimiento local para Israel o Judá, las profecías apocalípticas de Daniel y Apocalipsis trazan el plan incondicional y soberano de Dios desde el tiempo del profeta hasta el establecimiento de Su reino eterno.',
            p2: 'Cuando Nabucodonosor soñó la estatua de metales, los sabios de Babilonia reconocieron su total incapacidad. Daniel elevó la mirada al cielo: el futuro no pertenece al azar ni a la astrología, sino al "Dios en los cielos, el cual revela los misterios" para dar certeza y esperanza a Su pueblo.',
            note: 'Clave teológica: La profecía apocalíptica revela que la historia avanza en línea recta hacia la victoria final de Dios, no en ciclos eternos sin sentido.'
        },
        {
            img: 'img/es-profundo-1t27-l1/02-jesus-y-profecia.jpg',
            kicker: 'Fundamento 2 · Mateo 24:15 · 2 Tes. 2:3-4',
            title: 'El Método Histórico de Jesús y el Apóstol Pablo',
            p1: 'En el sermón del Monte de los Olivos (Mateo 24:15), Jesús tomó el libro de Daniel, lo validó como profecía genuina y pidió a sus seguidores: "el que lee, entienda". Aplicó la señal de la abominación desoladora a un cumplimiento histórico concreto (la destrucción de Jerusalén en el año 70 d.C.) y la proyectó hasta el fin del mundo.',
            p2: 'De igual manera, cuando algunos creyentes en Tesalónica entraron en pánico pensando que el día del Señor ya había llegado, Pablo les recordó la secuencia histórica profetizada en Daniel (2 Tesalonicenses 2:3-8): primero vendría una gran apostasía y se manifestaría el "hombre de pecado" antes de la gloriosa venida de Cristo.',
            note: 'Clave hermenéutica: Tanto Jesús como Pablo interpretaron a Daniel históricamente —ni todo encerrado en el pasado ni todo empujado a un futuro lejano desconectado de la historia.'
        },
        {
            img: 'img/es-profundo-1t27-l1/03-simbolos-biblicos.jpg',
            kicker: 'Fundamento 3 · Daniel 7:17 · Apoc. 17:15',
            title: 'La Biblia Es Su Propio Intérprete de Símbolos',
            p1: 'Las profecías apocalípticas emplean un lenguaje simbólico vívido: metales, bestias híbridas, cuernos, vientos, mares, trompetas y mujeres. Este lenguaje protege el mensaje en tiempos de persecución y comunica verdades espirituales profundas de forma memorable.',
            p2: 'El error más frecuente al estudiar Daniel y Apocalipsis es inventar significados según titulares de prensa o especulaciones personales. La regla segura de la Reforma —Sola Scriptura y Tota Scriptura— nos enseña a buscar la definición del símbolo dentro de la misma Biblia, especialmente en el Antiguo Testamento y el Santuario.',
            note: 'Clave práctica: Antes de preguntar "¿qué creo que significa este símbolo?", pregunta siempre: "¿dónde explica la Biblia misma este símbolo?".'
        },
        {
            img: 'img/es-profundo-1t27-l1/04-cristo-centro-profecia.jpg',
            kicker: 'Fundamento 4 · Apocalipsis 1:1-3 · Lucas 24:27',
            title: 'Jesucristo: El Centro Absoluto de Toda Profecía',
            p1: 'En el camino a Emaús, Jesús comenzó desde Moisés y todos los profetas explicando lo que todas las Escrituras decían de Él (Lucas 24:27). Y el último libro de la Biblia abre con una declaración contundente: "La revelación de Jesucristo" (Apocalipsis 1:1).',
            p2: 'Estudiar profecías sin poner a Cristo en el centro las convierte en un calendario frío o en motivo de ansiedad. Pero cuando vemos a Jesús como la Piedra que destruye los reinos humanos (Daniel 2), el Hijo del Hombre que recibe el reino (Daniel 7) y el Cordero inmolado en el trono (Apocalipsis 5), toda profecía se transforma en buenas nuevas de salvación.',
            note: 'Clave devocional: Si un estudio profético te llena de miedo y te aleja de Jesús, está mal enfocado; la verdadera profecía siempre despierta paz, fe y adoración al Cordero.'
        }
    ];

    const EGW_QUOTES = [
        {
            book: 'Testimonios para los Ministros',
            ref: 'TM, p. 114',
            quote: '«Cuando comprendamos mejor los libros de Daniel y Apocalipsis, los creyentes tendrán una experiencia religiosa enteramente distinta. Recibirán tales vislumbres de las puertas abiertas del cielo, que el corazón y la mente serán impresionados con el carácter que todos deben desarrollar.»',
            context: 'Elena G. de White destaca que Daniel y Apocalipsis deben estudiarse juntos como libros hermanos, y que su propósito principal es transformar el carácter y fortalecer nuestra vida espiritual.'
        },
        {
            book: 'Profetas y Reyes',
            ref: 'PR, p. 366',
            quote: '«En los anales de la historia humana, el crecimiento de las naciones, el levantamiento y la caída de los imperios, parecen depender de la voluntad y las proezas del hombre... Pero en la Palabra de Dios se descorre el velo, y contemplamos encima, detrás y a través de todo, los agentes del Todopoderoso.»',
            context: 'Comentario clásico sobre Daniel 2 y la soberanía providencial de Dios: detrás de las crisis políticas y cambios mundiales, el Señor conduce fielmente la historia hacia Su reino eterno.'
        },
        {
            book: 'El Conflicto de los Siglos',
            ref: 'CS, p. 585 (cap. 37)',
            quote: '«La Biblia es su propio intérprete. Hay que comparar texto con texto. El estudiante debería aprender a considerar la Palabra como un todo y a ver la relación que existe entre sus partes.»',
            context: 'Principio hermenéutico esencial de la Lección 1: los símbolos proféticos de Daniel y Apocalipsis se descifran comparando las Escrituras con las Escrituras, jamás con especulación humana.'
        },
        {
            book: 'Hechos de los Apóstoles',
            ref: 'HAp, p. 466',
            quote: '«En el Apocalipsis se encuentran y terminan todos los libros de la Biblia... El nombre de Jesús resplandece en cada página como el centro vivo de la profecía y de la esperanza de la iglesia.»',
            context: 'Resume el tema del jueves ("La interpretación centrada en Cristo"): el Apocalipsis no es un libro sellado ni aterrador, sino la revelación gloriosa de Jesucristo a Su pueblo.'
        }
    ];

    const CBA_ENTRIES = [
        {
            vol: 'CBA · Tomo 4 · Daniel 2:27-28',
            title: '«Hay un Dios en los cielos que revela los misterios»',
            text: 'El Comentario Bíblico Adventista resalta el contraste deliberado de Daniel entre la impotencia de los sabios paganos y la omnisciencia del Dios verdadero. El término arameo "raz" (misterio) designa un propósito divino imposible de descubrir por inteligencia humana, pero revelado por gracia a Sus siervos. La frase "en los postreros días" abarca toda la secuencia profética desde Babilonia hasta el establecimiento del reino mesiánico eterno.'
        },
        {
            vol: 'CBA · Tomo 4 · Daniel 7:17, 23',
            title: 'Clave bíblica para interpretar bestias y reinos',
            text: 'Al analizar la visión de las cuatro bestias, el CBA subraya que el propio texto bíblico proporciona la clave interpretativa sin dejar espacio a conjeturas: las bestias simbolizan reinos políticos sucesivos en la historia humana (Babilonia, Medopersia, Grecia y Roma), y el principio de recapitulación muestra que Daniel 7 amplía Daniel 2 agregando la dimensión espiritual del juicio celestial y la vindicación de los santos.'
        },
        {
            vol: 'CBA · Tomo 5 · Mateo 24:15',
            title: 'Jesús valida la autoría y vigencia de Daniel',
            text: 'El CBA enfatiza que al citar explícitamente al "profeta Daniel", Jesucristo refuta la hipótesis crítica de que Daniel fuera un mero relato tardío sin valor predictivo. Además, la exhortación "el que lee, entienda" muestra que las profecías de Daniel fueron diseñadas para ser comprendidas y aplicadas por los creyentes en momentos decisivos de la historia.'
        },
        {
            vol: 'CBA · Tomo 7 · 2 Tesalonicenses 2:3-4',
            title: 'Pablo y la línea continua de la profecía histórica',
            text: 'Sobre la carta de Pablo a los tesalonicenses, el CBA señala cómo el apóstol toma el lenguaje de Daniel 7 y 11 ("el hombre de pecado" que se exalta contra Dios) para demostrar que la segunda venida de Cristo no ocurriría sin que antes se desarrollara un proceso histórico de apostasía dentro del cristianismo, confirmando el marco historicista de la iglesia primitiva.'
        },
        {
            vol: 'CBA · Tomo 7 · Apocalipsis 1:1-3',
            title: 'Apocalipsis: libro abierto centrado en Cristo',
            text: 'El CBA observa que la palabra griega "apokálypsis" significa literalmente "quitar el velo" o "descubrir". Lejos de ser un libro oscuro o cerrado, el Apocalipsis es la revelación que Dios entregó por medio de Jesucristo para bendecir ("bienaventurado el que lee") a quienes estudian y obedecen su mensaje de fidelidad.'
        }
    ];

    const LEXICON = [
        {
            lang: 'Arameo · Daniel 2:28',
            word: 'רָז',
            translit: 'raz (misterio)',
            desc: 'Secreto del consejo divino que ningún sabio humano puede adivinar, pero que Dios revela por gracia a Sus profetas.'
        },
        {
            lang: 'Griego · Apocalipsis 1:1',
            word: 'ἀποκάλυψις',
            translit: 'apokálypsis',
            desc: 'Significa literalmente "descorrer el velo" o "revelar": Dios abre el telón de la historia para mostrarnos a Jesucristo.'
        },
        {
            lang: 'Griego · Mateo 24:15',
            word: 'νοείτω',
            translit: 'noeíto (entienda)',
            desc: 'Imperativo de Jesús que llama a estudiar a Daniel con mente despierta, discernimiento espiritual y atención histórica.'
        },
        {
            lang: 'Griego · 2 Tesalonicenses 2:3',
            word: 'ἀποστασία',
            translit: 'apostasía',
            desc: 'Abandono deliberado de la verdad bíblica previamente conocida; pieza clave en la línea histórica profética que enseña Pablo.'
        }
    ];

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function mountAnalisisProfundo() {
        const mount = document.getElementById('esAnalisisProfundoMount');
        if (!mount) return;

        mount.innerHTML = `
            <section class="es-deep-section" id="analisisProfundo" aria-label="Análisis Profundo de la Lección 1">
                <div class="es-deep-banner">
                    <img src="img/es-profundo-1t27-l1/04-cristo-centro-profecia.jpg" alt="Análisis Profundo de las Grandes Profecías Apocalípticas" loading="lazy" />
                    <div class="es-deep-banner-scrim"></div>
                    <div class="es-deep-banner-inner">
                        <span class="es-badge" style="margin-bottom:0.25rem;"><i class="fas fa-microscope"></i> Estudio Avanzado · Lección 1 (1° Trimestre 2027)</span>
                        <h2>Análisis Profundo: La Interpretación de las Profecías Apocalípticas</h2>
                        <p>Estudio teológico completo para el estudiante que desea ir más allá: fundamentos hermenéuticos ilustrados, 3 tablas comparativas, citas del Espíritu de Profecía, síntesis del Comentario Bíblico Adventista (CBA) y palabras clave en idiomas originales.</p>
                    </div>
                </div>

                <!-- Pestañas de navegación del Análisis Profundo -->
                <div class="es-deep-tabs" role="tablist" aria-label="Filtrar secciones de Análisis Profundo">
                    <button type="button" class="es-deep-tab active" data-deep-filter="all"><i class="fas fa-layer-group"></i> Ver Todo</button>
                    <button type="button" class="es-deep-tab" data-deep-filter="exegesis"><i class="fas fa-images"></i> Pilares Ilustrados</button>
                    <button type="button" class="es-deep-tab" data-deep-filter="tablas"><i class="fas fa-table"></i> 3 Tablas Clave</button>
                    <button type="button" class="es-deep-tab" data-deep-filter="egw"><i class="fas fa-feather-alt"></i> Elena G. de White</button>
                    <button type="button" class="es-deep-tab" data-deep-filter="cba"><i class="fas fa-book-bible"></i> Comentario Bíblico (CBA)</button>
                    <button type="button" class="es-deep-tab" data-deep-filter="idiomas"><i class="fas fa-language"></i> Arameo y Griego</button>
                </div>

                <!-- BLOQUE 1: 4 Pilares Ilustrados -->
                <div class="es-deep-block" data-deep-block="exegesis">
                    <div class="es-deep-block-head">
                        <h3><i class="fas fa-compass"></i> 1. Fundamentos Hermenéuticos Ilustrados</h3>
                        <span class="es-deep-pill-meta">4 Ejes · Con Arte Original</span>
                    </div>
                    <div class="es-deep-cards-grid">
                        ${VISUAL_PANELS.map(p => `
                            <article class="es-deep-visual-card">
                                <div class="es-deep-card-media">
                                    <img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy" />
                                    <div class="es-deep-card-media-scrim"></div>
                                    <div class="es-deep-card-media-caption">
                                        <span>${esc(p.kicker)}</span>
                                        <h4>${esc(p.title)}</h4>
                                    </div>
                                </div>
                                <div class="es-deep-card-body">
                                    <p>${esc(p.p1)}</p>
                                    <p>${esc(p.p2)}</p>
                                    <div class="es-deep-card-note">
                                        <i class="fas fa-lightbulb" style="color:#c99d3b; margin-right:0.3rem;"></i> ${esc(p.note)}
                                    </div>
                                </div>
                            </article>
                        `).join('')}
                    </div>
                </div>

                <!-- BLOQUE 2: 3 Tablas Comparativas -->
                <div class="es-deep-block" data-deep-block="tablas">
                    <div class="es-deep-block-head">
                        <h3><i class="fas fa-table"></i> 2. Tablas Comparativas y Diccionario de Símbolos</h3>
                        <span class="es-deep-pill-meta">3 Tablas de Referencia</span>
                    </div>

                    <!-- Tabla 1 -->
                    <div class="es-deep-table-card">
                        <div class="es-deep-table-head">
                            <h4><i class="fas fa-balance-scale"></i> Tabla 1 · Escuelas de Interpretación Profética</h4>
                            <span class="es-deep-table-hint">Desliza horizontalmente en celular →</span>
                        </div>
                        <div class="es-deep-table-scroll">
                            <table class="es-deep-table">
                                <thead>
                                    <tr>
                                        <th>Método</th>
                                        <th>¿Cuándo se cumplen las profecías?</th>
                                        <th>Base y Representantes</th>
                                        <th>Evaluación Bíblica</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr class="is-highlight">
                                        <td><strong>Historicismo</strong><br><span class="es-deep-badge-ok"><i class="fas fa-check"></i> Método Bíblico / IASD</span></td>
                                        <td>En una línea continua desde los días del profeta (Babilonia / s. I) hasta el reino eterno de Cristo.</td>
                                        <td>Usado en el propio libro de Daniel, por Jesús (Mat. 24), Pablo (2 Tes. 2), los Reformadores y la IASD.</td>
                                        <td>Respeta el texto, el principio día por año y muestra a Dios guiando cada siglo de la historia hasta Su venida.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Preterismo</strong><br><span class="es-deep-badge-warn">Solo pasado</span></td>
                                        <td>Afirma que casi todas las profecías ya se cumplieron en el pasado (Antíoco IV o Roma del siglo I).</td>
                                        <td>Popularizado en el siglo XVI (Luis de Alcázar) y en la crítica histórica moderna.</td>
                                        <td>Ignora que Jesús citó a Daniel como futuro (Mat. 24:15) y vacía las profecías de relevancia para el tiempo del fin.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Futurismo</strong><br><span class="es-deep-badge-warn">Solo futuro lejano</span></td>
                                        <td>Desplaza casi todo Daniel y Apocalipsis a un futuro período literal de 7 años justo antes del fin.</td>
                                        <td>Impulsado en el siglo XVI (Francisco Ribera) y adoptado por el dispensacionalismo moderno.</td>
                                        <td>Crea una "brecha" artificial de casi 2.000 años que no existe en la secuencia continua de Daniel 2 y 7.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Idealismo</strong><br><span class="es-deep-badge-warn">Solo simbólico</span></td>
                                        <td>Ve las profecías únicamente como símbolos atemporales de la lucha entre el bien y el mal, sin historia concreta.</td>
                                        <td>Escuelas alegóricas antiguas y algunos comentaristas contemporáneos.</td>
                                        <td>Rescata principios morales, pero pierde el ancla histórica real de los imperios y de la obra de Cristo en el tiempo.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Tabla 2 -->
                    <div class="es-deep-table-card">
                        <div class="es-deep-table-head">
                            <h4><i class="fas fa-key"></i> Tabla 2 · Diccionario Bíblico de Símbolos Apocalípticos</h4>
                            <span class="es-deep-table-hint">La Biblia explica sus propios símbolos</span>
                        </div>
                        <div class="es-deep-table-scroll">
                            <table class="es-deep-table">
                                <thead>
                                    <tr>
                                        <th>Símbolo Profético</th>
                                        <th>Significado Bíblico</th>
                                        <th>Texto Clave que lo Interpreta</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><strong>Bestias</strong></td>
                                        <td>Reyes, imperios o poderes político-religiosos en la historia.</td>
                                        <td><span class="es-deep-verse-chip">Daniel 7:17, 23</span></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Cuernos</strong></td>
                                        <td>Reyes, reinos o divisiones de poder político.</td>
                                        <td><span class="es-deep-verse-chip">Daniel 7:24 · 8:21</span></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Aguas / Mar</strong></td>
                                        <td>Pueblos, muchedumbres, naciones y lenguas.</td>
                                        <td><span class="es-deep-verse-chip">Apocalipsis 17:15</span></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Vientos</strong></td>
                                        <td>Guerras, conmociones y conflictos entre naciones.</td>
                                        <td><span class="es-deep-verse-chip">Jeremías 49:36-37 · Dan. 7:2</span></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Mujer pura / infiel</strong></td>
                                        <td>Iglesia fiel de Dios (pura) frente a iglesia apóstata (infiel).</td>
                                        <td><span class="es-deep-verse-chip">Efesios 5:25-27 · Apoc. 12 y 17</span></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Día profético</strong></td>
                                        <td>Principio bíblico de 1 día profético = 1 año literal en profecía simbólica.</td>
                                        <td><span class="es-deep-verse-chip">Números 14:34 · Ezequiel 4:6</span></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Piedra no cortada con mano</strong></td>
                                        <td>El reino eterno de Jesucristo que reemplaza todo reino humano.</td>
                                        <td><span class="es-deep-verse-chip">Daniel 2:34, 44-45</span></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Tabla 3 -->
                    <div class="es-deep-table-card">
                        <div class="es-deep-table-head">
                            <h4><i class="fas fa-calendar-week"></i> Tabla 3 · Mapa Teológico de la Semana (Domingo a Jueves)</h4>
                            <span class="es-deep-table-hint">Síntesis estructurada día por día</span>
                        </div>
                        <div class="es-deep-table-scroll">
                            <table class="es-deep-table">
                                <thead>
                                    <tr>
                                        <th>Día</th>
                                        <th>Tema Oficial</th>
                                        <th>Pasaje Clave</th>
                                        <th>Principio y Enfoque en Cristo</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><strong>Domingo</strong></td>
                                        <td>Un resumen histórico</td>
                                        <td><span class="es-deep-verse-chip">Daniel 2:27-45</span></td>
                                        <td>Dios conduce la secuencia continua de los imperios hasta establecer el reino eterno de Cristo.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Lunes</strong></td>
                                        <td>El método de interpretación de Jesús</td>
                                        <td><span class="es-deep-verse-chip">Mateo 24:15</span></td>
                                        <td>Jesús confirma la historicidad y vigencia de Daniel, llamándonos a leer con discernimiento.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Martes</strong></td>
                                        <td>La interpretación de los símbolos</td>
                                        <td><span class="es-deep-verse-chip">Daniel 7:17 · Apoc. 17:15</span></td>
                                        <td>La Biblia es su propio diccionario de símbolos; evitamos toda especulación fuera de la Escritura.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Miércoles</strong></td>
                                        <td>La opinión de Pablo acerca de la profecía</td>
                                        <td><span class="es-deep-verse-chip">2 Tes. 2:1-8</span></td>
                                        <td>Pablo enseña sobriedad y secuencia histórica profética frente a rumores y falsas alarmas.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Jueves</strong></td>
                                        <td>La interpretación centrada en Cristo</td>
                                        <td><span class="es-deep-verse-chip">Apoc. 1:1-3 · Luc. 24:27</span></td>
                                        <td>Jesucristo —Cordero, Sumo Sacerdote y Rey— es el corazón y sentido último de toda profecía.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- BLOQUE 3: Citas de Elena G. de White -->
                <div class="es-deep-block" data-deep-block="egw">
                    <div class="es-deep-block-head">
                        <h3><i class="fas fa-feather-alt"></i> 3. Voces del Espíritu de Profecía (Elena G. de White)</h3>
                        <span class="es-deep-pill-meta">4 Citas Seleccionadas</span>
                    </div>
                    <div class="es-egw-grid">
                        ${EGW_QUOTES.map((q, idx) => `
                            <article class="es-egw-card">
                                <div class="es-egw-top">
                                    <span class="es-egw-book"><i class="fas fa-book-open"></i> ${esc(q.book)}</span>
                                </div>
                                <p class="es-egw-quote">${esc(q.quote)}</p>
                                <p class="es-egw-context">${esc(q.context)}</p>
                                <div class="es-egw-foot">
                                    <span class="es-egw-ref">— Elena G. de White, ${esc(q.ref)}</span>
                                    <button type="button" class="es-egw-copy" data-egw-copy="${idx}">
                                        <i class="far fa-copy"></i> Copiar cita
                                    </button>
                                </div>
                            </article>
                        `).join('')}
                    </div>
                </div>

                <!-- BLOQUE 4: Síntesis del Comentario Bíblico Adventista (CBA) -->
                <div class="es-deep-block" data-deep-block="cba">
                    <div class="es-deep-block-head">
                        <h3><i class="fas fa-book-bible"></i> 4. Síntesis del Comentario Bíblico Adventista (CBA)</h3>
                        <span class="es-deep-pill-meta">Tomos 4, 5 y 7 · Referencia Exegética</span>
                    </div>
                    <div class="es-cba-grid">
                        ${CBA_ENTRIES.map(c => `
                            <article class="es-cba-card">
                                <span class="es-cba-vol"><i class="fas fa-bookmark"></i> ${esc(c.vol)}</span>
                                <h4>${esc(c.title)}</h4>
                                <p>${esc(c.text)}</p>
                            </article>
                        `).join('')}
                    </div>
                </div>

                <!-- BLOQUE 5: Idiomas Originales -->
                <div class="es-deep-block" data-deep-block="idiomas">
                    <div class="es-deep-block-head">
                        <h3><i class="fas fa-language"></i> 5. Palabras Clave en Idiomas Originales</h3>
                        <span class="es-deep-pill-meta">Arameo y Griego Bíblico</span>
                    </div>
                    <div class="es-lex-grid">
                        ${LEXICON.map(l => `
                            <article class="es-lex-card">
                                <span class="es-lex-lang">${esc(l.lang)}</span>
                                <div class="es-lex-word">${esc(l.word)}</div>
                                <div class="es-lex-translit">${esc(l.translit)}</div>
                                <p class="es-lex-desc">${esc(l.desc)}</p>
                            </article>
                        `).join('')}
                    </div>
                </div>
            </section>
        `;

        // Filtrado interactivo por pestañas
        const tabs = Array.from(mount.querySelectorAll('[data-deep-filter]'));
        const blocks = Array.from(mount.querySelectorAll('[data-deep-block]'));
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.getAttribute('data-deep-filter') || 'all';
                tabs.forEach(t => t.classList.toggle('active', t === tab));
                blocks.forEach(b => {
                    const key = b.getAttribute('data-deep-block');
                    b.classList.toggle('is-hidden', target !== 'all' && key !== target);
                });
            });
        });

        // Copiar citas de Elena G. de White
        mount.querySelectorAll('[data-egw-copy]').forEach(btn => {
            btn.addEventListener('click', () => {
                const q = EGW_QUOTES[parseInt(btn.getAttribute('data-egw-copy'), 10)];
                if (!q) return;
                const txt = `${q.quote}\n— Elena G. de White, ${q.book} (${q.ref})`;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(txt).then(() => {
                        const orig = btn.innerHTML;
                        btn.innerHTML = '<i class="fas fa-check"></i> ¡Copiada!';
                        setTimeout(() => { btn.innerHTML = orig; }, 1600);
                    });
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', mountAnalisisProfundo);
})();
