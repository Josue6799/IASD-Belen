/**
 * Escuela Sabática · Módulo 4: Modo Maestro Pro | IASD Belén
 * - Recursos exclusivos del Maestro (Folleto Maestros + Notas Elena G. de White)
 * - Banco interactivo de preguntas de la Lección (dinámico desde Supabase)
 * - Lista privada de oración de la clase (localStorage)
 * - Modo Dar Clase en pantalla completa (Cronómetro + Preguntas + Apuntes en letra grande)
 */
(function () {
    'use strict';

    const FALLBACK_PREGUNTAS_L01 = [
        {
            dia: 'Sábado / Introducción',
            categoria: 'Rompehielos',
            pregunta: 'Cuando escuchas la palabra "apocalíptico" en las noticias o películas, suele asociarse con miedo o destrucción. ¿Cómo cambia esa idea al leer Daniel 2:27-28 y descubrir que hay un Dios en los cielos que revela los misterios?',
            versiculo: 'Daniel 2:27-28',
            pista: 'Invite a la clase a compartir qué esperan aprender este nuevo trimestre sobre Daniel y Apocalipsis, subrayando que la profecía bíblica existe para dar esperanza, no pánico.'
        },
        {
            dia: 'Domingo',
            categoria: 'Un resumen histórico',
            pregunta: 'En el método historicista, las profecías de Daniel recorren la historia de forma continua desde el tiempo del profeta hasta el reino eterno de Dios. ¿Por qué esta visión lineal de la historia fortalece nuestra confianza en el control soberano de Dios?',
            versiculo: 'Daniel 2:31-45',
            pista: 'Destaque cómo el cumplimiento exacto de los imperios pasados (Babilonia, Medopersia, Grecia, Roma) nos da certeza absoluta de la promesa final: el reino de Cristo permanecerá para siempre.'
        },
        {
            dia: 'Lunes',
            categoria: 'El método de Jesús',
            pregunta: 'En Mateo 24:15 Jesús citó directamente al profeta Daniel y dijo: "el que lee, entienda". ¿Qué nos enseña la forma en que Jesús leyó e interpretó a Daniel para nuestro propio estudio bíblico?',
            versiculo: 'Mateo 24:15; Lucas 24:25-27',
            pista: 'Resalte que Jesús trató las profecías de Daniel como historia real y vigente, nunca como mitos, y enseñó que toda la Escritura da testimonio de Su obra redentora.'
        },
        {
            dia: 'Martes',
            categoria: 'La interpretación de los símbolos',
            pregunta: 'Muchos se confunden o especulan al leer sobre bestias, cuernos y aguas en Daniel y Apocalipsis. ¿Cómo nos protege el principio de que "la Biblia es su propio intérprete" al estudiar símbolos proféticos?',
            versiculo: 'Daniel 7:17, 23; Apocalipsis 17:15',
            pista: 'Muestre ejemplos concretos donde la propia Biblia define sus símbolos (bestias = reinos, aguas = pueblos/naciones) y anime a comparar Escritura con Escritura antes de consultar opiniones externas.'
        },
        {
            dia: 'Miércoles',
            categoria: 'La opinión de Pablo acerca de la profecía',
            pregunta: 'En 2 Tesalonicenses 2:1-8 el apóstol Pablo corrigió malentendidos sobre el regreso de Cristo señalando eventos históricos que ocurrirían primero. ¿Cómo nos ayuda su ejemplo a mantener un equilibrio sobrio frente a rumores sensacionalistas?',
            versiculo: '2 Tesalonicenses 2:1-8',
            pista: 'Enfatice que Pablo usó el mismo marco histórico de Daniel para evitar que los creyentes se dejaran perturbar por falsas alarmas o fechas inventadas.'
        },
        {
            dia: 'Jueves',
            categoria: 'La interpretación centrada en Cristo',
            pregunta: 'El Apocalipsis comienza diciendo: "La revelación de Jesucristo" (Apocalipsis 1:1). ¿Qué diferencia práctica hace leer las profecías buscando conocer más a Jesús en lugar de buscar solo titulares políticos?',
            versiculo: 'Apocalipsis 1:1-3; 5:5-10',
            pista: 'Subraye que cada símbolo, juicio y promesa en Daniel y Apocalipsis revela a Jesús como Cordero inmolado, Sumo Sacerdote y Rey victorioso.'
        },
        {
            dia: 'Viernes',
            categoria: 'Para estudiar y meditar',
            pregunta: '¿Qué consejo práctico darías a un amigo o nuevo creyente que siente temor o confusión al abrir por primera vez los libros de Daniel y Apocalipsis?',
            versiculo: 'Apocalipsis 1:3; Daniel 2:28',
            pista: 'Resuma las tres reglas clave de la semana: orar pidiendo al Espíritu Santo, dejar que la Biblia interprete sus símbolos y mantener siempre a Cristo en el centro.'
        },
        {
            dia: 'Cierre y Decisión',
            categoria: 'Compromiso',
            pregunta: 'Al comenzar este nuevo trimestre y nuevo año, ¿qué hábito concreto establecerás cada mañana para estudiar la lección con tu Biblia abierta y compartir esta esperanza con alguien más?',
            versiculo: 'Daniel 2:27-28; Apocalipsis 1:3',
            pista: 'Cierre orando por la clase para que el Espíritu Santo ilumine el estudio de las Grandes Profecías Apocalípticas durante todo el trimestre.'
        }
    ];

    const PRAYER_KEY = 'iasd_belen_es_oracion_clase_2026';
    const NOTES_KEY = 'iasd_belen_es_apuntes_2026';

    const MSTATE = {
        preguntas: FALLBACK_PREGUNTAS_L01.slice(),
        qIndex: 0,
        showHint: false,
        prayers: [],
        fsOpen: false,
        fsFontScale: 1.0,
        fsDark: true
    };

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getSemana() {
        if (window.ESCUELA_SABATICA && typeof window.ESCUELA_SABATICA.getState === 'function') {
            return window.ESCUELA_SABATICA.getState().semana || {};
        }
        return {};
    }

    function loadPrayers() {
        try {
            const raw = JSON.parse(localStorage.getItem(PRAYER_KEY) || '[]');
            MSTATE.prayers = Array.isArray(raw) ? raw : [];
        } catch (e) {
            MSTATE.prayers = [];
        }
    }

    function savePrayers() {
        try {
            localStorage.setItem(PRAYER_KEY, JSON.stringify(MSTATE.prayers));
        } catch (e) { }
    }

    function buildMaestroShell() {
        const mount = document.getElementById('esMaestroProMount');
        if (!mount) return;

        mount.innerHTML = `
            <!-- 0. Resumen Pedagógico Dirigido al Maestro (con imágenes) -->
            <section class="es-section" id="resumenMaestro">
                <div class="es-section-head">
                    <span id="esResumenMaeKicker" class="es-kicker">Guía Rápida del Maestro · Lección 1</span>
                    <h2 class="es-section-title">Resumen Pedagógico para Dirigir la Clase</h2>
                    <p class="es-section-sub">Panorama visual diseñado exclusivamente para maestros: qué enfatizar, qué aclarar y cómo cerrar con un llamado práctico.</p>
                </div>

                <div class="es-maestro-brief-showcase">
                    <div class="es-maestro-brief-body">
                        <span class="es-maestro-brief-pill"><i class="fas fa-chalkboard-teacher"></i> Enfoque del Maestro</span>
                        <h3 id="esResumenMaeTitulo">Cómo enseñar "La interpretación de las profecías apocalípticas"</h3>
                        <p id="esResumenMaeTexto" class="es-maestro-brief-text">
                            Objetivo de la clase: Sentar bases bíblicas sólidas al comenzar el trimestre «Grandes profecías apocalípticas» (Daniel 2:27-28), ayudando a la clase a comprender por qué el método historicista, la interpretación bíblica de los símbolos y el enfoque cristocéntrico nos protegen de la especulación y fortalecen nuestra esperanza.
                        </p>
                    </div>
                    <div class="es-maestro-brief-photo">
                        <img src="https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/anuncios/1795373887517-e668e964.jpg"
                            alt="Biblia abierta para preparación del maestro" />
                    </div>
                </div>

                <div class="es-brief-grid">
                    <div class="es-brief-card">
                        <h4><i class="fas fa-bullseye" style="color:var(--gold);"></i> Objetivo Central</h4>
                        <p>Establecer principios bíblicos claros para interpretar Daniel y Apocalipsis sin especulación (Daniel 2:27-28).</p>
                    </div>
                    <div class="es-brief-card">
                        <h4><i class="fas fa-bible" style="color:var(--blue-accent);"></i> Énfasis Teológico</h4>
                        <p>Mostrar el método historicista usado por Jesús (Mat. 24:15) y Pablo (2 Tes. 2), dejando que la Biblia interprete sus símbolos.</p>
                    </div>
                    <div class="es-brief-card">
                        <h4><i class="fas fa-exclamation-circle" style="color:#d97706;"></i> Punto a Aclarar</h4>
                        <p>Recordar que las profecías apocalípticas no buscan infundir miedo ni fijar fechas, sino revelar a Jesucristo (Apoc. 1:1).</p>
                    </div>
                    <div class="es-brief-card">
                        <h4><i class="fas fa-praying-hands" style="color:#16a34a;"></i> Llamado Final</h4>
                        <p>Animar a toda la clase a iniciar el 1° Trimestre 2027 con estudio diario y oración confiada en el Dios que guía la historia.</p>
                    </div>
                </div>
            </section>

            <!-- 1. Recursos Oficiales del Maestro (#1) -->
            <section class="es-section" id="recursosMaestro">
                <div class="es-section-head">
                    <span class="es-kicker">Material Exclusivo · Edición Maestros</span>
                    <h2 class="es-section-title">Biblioteca del Maestro para Esta Semana</h2>
                    <p class="es-section-sub">Accede directamente al Folleto de Maestros, Notas de Elena G. de White y al Modo Dar Clase sin distracciones.</p>
                </div>

                <div class="es-maestro-res-grid">
                    <a id="esLinkFolletoPorDias" href="https://files.recursos-biblicos.com/Escuela%20Sabatica/Leccion/1er2027/Leccion%2001%20Primer%20Trimestre%202027.pdf" class="es-mres-card es-mres-featured">
                        <div class="es-mres-icon"><i class="fas fa-book-open"></i></div>
                        <span id="esDiasPdfPill" class="es-mres-pill">Estudio Diario · Lección 1</span>
                        <h3>Folleto de la Lección por Días (Sábado a Viernes)</h3>
                        <p>Texto oficial completo día por día de la Lección 1 (1° Trimestre 2027 · 26 dic a 2 ene) listo para repasar y enseñar.</p>
                        <span class="es-mres-cta">Leer Lección 1 por Días <i class="fas fa-book-open"></i></span>
                    </a>

                    <a id="esLinkFolletoMaestro" href="https://files.recursos-biblicos.com/Escuela%20Sabatica/Maestros/1er2027/01%20-%20La%20interpretaci%C3%B3n%20de%20las%20profec%C3%ADas%20apocal%C3%ADpticas.pdf" class="es-mres-card">
                        <div class="es-mres-icon"><i class="fas fa-chalkboard-teacher"></i></div>
                        <span id="esMaePdfPill" class="es-mres-pill">Guía Didáctica · Lección 1</span>
                        <h3>Comentarios del Maestro</h3>
                        <p>Parte I: Panorama General, Parte II: Comentario profundo y Parte III: Aplicación a la vida para dirigir la clase del sábado.</p>
                        <span class="es-mres-cta">Leer Comentarios (Lección 1) <i class="fas fa-book-open"></i></span>
                    </a>

                    <a id="esLinkNotasEgw" href="https://files.recursos-biblicos.com/Escuela%20Sabatica/NotasElena/1er2027/01%20-%20La%20interpretaci%C3%B3n%20de%20las%20profec%C3%ADas%20apocal%C3%ADpticas.pdf" class="es-mres-card">
                        <div class="es-mres-icon"><i class="fas fa-feather-alt"></i></div>
                        <span id="esEgwPdfPill" class="es-mres-pill">Espíritu de Profecía · Lección 1</span>
                        <h3>Notas de Elena G. de White</h3>
                        <p>Citas inspiradas día por día seleccionadas específicamente para la Lección 1 (La interpretación de las profecías apocalípticas).</p>
                        <span class="es-mres-cta">Leer PDF de Notas (Lección 1) <i class="fas fa-book-open"></i></span>
                    </a>

                    <div class="es-mres-card es-mres-live">
                        <div class="es-mres-icon"><i class="fas fa-expand-arrows-alt"></i></div>
                        <span class="es-mres-pill">Sábado por la Mañana</span>
                        <h3>Modo "Dar Clase" en Pantalla Completa</h3>
                        <p>Vista limpia en letra grande con tu cronómetro, las preguntas de la lección y tus apuntes listos para enseñar.</p>
                        <button type="button" id="esBtnOpenDarClase" class="es-btn-gold" style="margin-top:0.55rem; width:fit-content; padding:0.68rem 1.25rem; font-size:0.86rem;">
                            <i class="fas fa-tv"></i> Abrir Modo Dar Clase
                        </button>
                    </div>
                </div>
            </section>

            <!-- 2. Banco Interactivo de Preguntas de la Lección (#2) -->
            <section class="es-section" id="bancoPreguntasMaestro">
                <div class="es-section-head">
                    <span id="esQBankKicker" class="es-kicker">Dinámica Participativa · Lección 1</span>
                    <h2 class="es-section-title">Banco de Preguntas para Dirigir la Clase</h2>
                    <p class="es-section-sub">Preguntas diseñadas para despertar el diálogo bíblico en jóvenes y adultos. Usa el botón para pasar a la siguiente.</p>
                </div>

                <div class="es-qbank-card">
                    <div class="es-qbank-top">
                        <div class="es-qbank-tags">
                            <span id="esQDiaBadge" class="es-q-tag-dia">Sábado</span>
                            <span id="esQCatBadge" class="es-q-tag-cat">Rompehielos</span>
                        </div>
                        <span id="esQCounter" class="es-q-counter">Pregunta 1 de 8</span>
                    </div>

                    <div id="esQText" class="es-q-question"></div>

                    <div class="es-q-meta-row">
                        <span id="esQVerse" class="es-q-verse"><i class="fas fa-bible"></i> Daniel 2:27-28</span>
                        <button type="button" id="esBtnToggleHint" class="es-q-hint-toggle">
                            <i class="far fa-lightbulb"></i> Ver pista pedagógica
                        </button>
                    </div>

                    <div id="esQHintBox" class="es-q-hint-box" style="display:none;"></div>

                    <div class="es-qbank-actions">
                        <button type="button" id="esBtnPrevQ" class="es-q-btn-sec">
                            <i class="fas fa-chevron-left"></i> Anterior
                        </button>
                        <button type="button" id="esBtnNextQ" class="es-btn-gold" style="padding:0.7rem 1.45rem; font-size:0.88rem;">
                            <i class="fas fa-dice"></i> Siguiente pregunta
                        </button>
                        <button type="button" id="esBtnRandQ" class="es-q-btn-sec">
                            <i class="fas fa-random"></i> Aleatoria
                        </button>
                        <button type="button" id="esBtnCopyQ" class="es-q-btn-sec">
                            <i class="far fa-copy"></i> Copiar
                        </button>
                    </div>

                    <div id="esQQuickPills" class="es-q-pills"></div>
                </div>
            </section>

            <!-- 3. Lista Privada de Oración de la Clase (#3) -->
            <section class="es-section" id="listaOracionClase">
                <div class="es-section-head">
                    <span class="es-kicker">Cuidado Pastoral · Privado en tu Dispositivo</span>
                    <h2 class="es-section-title">Lista de Oración de Mi Clase</h2>
                    <p class="es-section-sub">Anota los pedidos de oración de tus alumnos el sábado para recordar orar por ellos durante la semana. Solo tú puedes verlos en este dispositivo.</p>
                </div>

                <div class="es-card">
                    <form id="esPrayerForm" class="es-prayer-form">
                        <input type="text" id="esPrayerName" class="es-input" placeholder="Nombre del hermano / visita" required maxlength="60" />
                        <input type="text" id="esPrayerTopic" class="es-input" placeholder="Motivo de oración (salud, familia, trabajo, gratitud...)" required maxlength="160" />
                        <button type="submit" class="es-btn-gold" style="padding:0.72rem 1.3rem; font-size:0.86rem; white-space:nowrap;">
                            <i class="fas fa-praying-hands"></i> Agregar pedido
                        </button>
                    </form>

                    <div id="esPrayerList" class="es-prayer-list"></div>
                </div>
            </section>
        `;

        ensureDarClaseOverlay();
        bindMaestroEvents();
    }

    function ensureDarClaseOverlay() {
        if (document.getElementById('esDarClaseOverlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'esDarClaseOverlay';
        overlay.className = 'es-fs-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = `
            <div class="es-fs-topbar">
                <div class="es-fs-brand">
                    <i class="fas fa-chalkboard-teacher" style="color:var(--gold-light);"></i>
                    <span id="esFsLessonTitle">Modo Dar Clase · Lección 1</span>
                </div>
                <div class="es-fs-tools">
                    <button type="button" id="esFsFontDown" class="es-fs-tool-btn" title="Reducir letra">A-</button>
                    <button type="button" id="esFsFontUp" class="es-fs-tool-btn" title="Aumentar letra">A+</button>
                    <button type="button" id="esFsThemeToggle" class="es-fs-tool-btn" title="Cambiar contraste">
                        <i class="fas fa-adjust"></i> Contraste
                    </button>
                    <button type="button" id="esFsCloseBtn" class="es-fs-close-btn">
                        <i class="fas fa-times"></i> Salir
                    </button>
                </div>
            </div>

            <div class="es-fs-body">
                <div class="es-fs-main-col">
                    <div class="es-fs-card es-fs-verse-banner">
                        <span class="es-fs-label"><i class="fas fa-bible"></i> Versículo de Memoria · <strong id="esFsVerseCita">Daniel 2:27-28</strong></span>
                        <p id="esFsVerseText" class="es-fs-verse-text"></p>
                    </div>

                    <div class="es-fs-card">
                        <div class="es-fs-q-head">
                            <span id="esFsQBadge" class="es-fs-label">Pregunta 1 de 8</span>
                            <div style="display:flex; gap:0.5rem;">
                                <button type="button" id="esFsPrevQ" class="es-fs-tool-btn"><i class="fas fa-chevron-left"></i></button>
                                <button type="button" id="esFsNextQ" class="es-btn-gold" style="padding:0.45rem 1rem; font-size:0.82rem;">
                                    <i class="fas fa-dice"></i> Siguiente pregunta
                                </button>
                            </div>
                        </div>
                        <p id="esFsQText" class="es-fs-q-text"></p>
                        <p id="esFsQMeta" class="es-fs-q-meta"></p>
                    </div>

                    <div class="es-fs-card">
                        <span class="es-fs-label"><i class="fas fa-pen-nib"></i> Mis Apuntes de Clase (guardado automático)</span>
                        <textarea id="esFsNotes" class="es-fs-notes" placeholder="Escribe o revisa aquí tus puntos clave para guiar la clase..."></textarea>
                    </div>
                </div>

                <aside class="es-fs-side-col">
                    <div class="es-fs-card es-fs-timer-box">
                        <span class="es-fs-label"><i class="fas fa-stopwatch"></i> Cronómetro de Clase</span>
                        <div id="esFsTimerDisplay" class="es-fs-timer-num">35:00</div>
                        <div style="display:flex; justify-content:center; gap:0.5rem;">
                            <button type="button" id="esFsTimerToggle" class="es-btn-gold" style="padding:0.55rem 1.15rem; font-size:0.84rem;">
                                <i class="fas fa-play"></i> Iniciar / Pausar
                            </button>
                            <button type="button" id="esFsTimerReset" class="es-fs-tool-btn">
                                <i class="fas fa-undo"></i>
                            </button>
                        </div>
                    </div>

                    <div class="es-fs-card">
                        <span class="es-fs-label"><i class="fas fa-praying-hands"></i> Pedidos de Oración de Mi Clase</span>
                        <div id="esFsPrayerMini" class="es-fs-prayer-mini"></div>
                    </div>
                </aside>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    function renderCurrentQuestion() {
        const list = MSTATE.preguntas.length > 0 ? MSTATE.preguntas : FALLBACK_PREGUNTAS_L01;
        if (MSTATE.qIndex < 0) MSTATE.qIndex = list.length - 1;
        if (MSTATE.qIndex >= list.length) MSTATE.qIndex = 0;

        const q = list[MSTATE.qIndex];
        const diaEl = document.getElementById('esQDiaBadge');
        const catEl = document.getElementById('esQCatBadge');
        const cntEl = document.getElementById('esQCounter');
        const txtEl = document.getElementById('esQText');
        const verEl = document.getElementById('esQVerse');
        const hintEl = document.getElementById('esQHintBox');
        const hintBtn = document.getElementById('esBtnToggleHint');
        const pillsEl = document.getElementById('esQQuickPills');

        if (diaEl) diaEl.textContent = q.dia || `Pregunta ${MSTATE.qIndex + 1}`;
        if (catEl) catEl.textContent = q.categoria || 'Diálogo Bíblico';
        if (cntEl) cntEl.textContent = `Pregunta ${MSTATE.qIndex + 1} de ${list.length}`;
        if (txtEl) txtEl.textContent = q.pregunta || '';
        if (verEl) verEl.innerHTML = `<i class="fas fa-bible"></i> ${esc(q.versiculo || 'Escrituras')}`;

        if (hintEl) {
            hintEl.textContent = q.pista || 'Invita a dos o tres personas de la clase a compartir su punto de vista leyendo el texto bíblico.';
            hintEl.style.display = MSTATE.showHint ? 'block' : 'none';
        }
        if (hintBtn) {
            hintBtn.innerHTML = MSTATE.showHint
                ? '<i class="fas fa-lightbulb"></i> Ocultar pista'
                : '<i class="far fa-lightbulb"></i> Ver pista pedagógica';
        }

        if (pillsEl) {
            pillsEl.innerHTML = list.map((item, idx) => `
                <button type="button" class="es-q-pill ${idx === MSTATE.qIndex ? 'active' : ''}" data-q-idx="${idx}">
                    ${idx + 1}. ${esc((item.dia || '').split('/')[0].trim() || 'Pregunta')}
                </button>
            `).join('');
            pillsEl.querySelectorAll('[data-q-idx]').forEach(btn => {
                btn.addEventListener('click', () => {
                    MSTATE.qIndex = parseInt(btn.getAttribute('data-q-idx'), 10) || 0;
                    MSTATE.showHint = false;
                    renderCurrentQuestion();
                });
            });
        }

        // Sincronizar también en Modo Dar Clase
        const fsBadge = document.getElementById('esFsQBadge');
        const fsQText = document.getElementById('esFsQText');
        const fsQMeta = document.getElementById('esFsQMeta');
        if (fsBadge) fsBadge.textContent = `${q.dia || 'Pregunta'} · ${MSTATE.qIndex + 1} de ${list.length}`;
        if (fsQText) fsQText.textContent = q.pregunta || '';
        if (fsQMeta) fsQMeta.innerHTML = `<strong>Texto clave:</strong> ${esc(q.versiculo || '')}${q.pista ? ` · <em>${esc(q.pista)}</em>` : ''}`;
    }

    function renderPrayers() {
        const listEl = document.getElementById('esPrayerList');
        const fsMini = document.getElementById('esFsPrayerMini');

        if (listEl) {
            if (MSTATE.prayers.length === 0) {
                listEl.innerHTML = `<p class="es-prayer-empty"><i class="far fa-heart"></i> Aún no has anotado pedidos de oración de tu clase. Agrega el primero arriba.</p>`;
            } else {
                listEl.innerHTML = MSTATE.prayers.map(p => `
                    <div class="es-prayer-item ${p.orado ? 'done' : ''}">
                        <button type="button" class="es-prayer-check" data-p-toggle="${p.id}" title="Marcar como orado">
                            <i class="${p.orado ? 'fas fa-check-circle' : 'far fa-circle'}"></i>
                        </button>
                        <div class="es-prayer-info">
                            <strong>${esc(p.nombre)}</strong>
                            <span>${esc(p.motivo)}</span>
                        </div>
                        <button type="button" class="es-prayer-del" data-p-del="${p.id}" title="Eliminar pedido">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                `).join('');

                listEl.querySelectorAll('[data-p-toggle]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-p-toggle');
                        const found = MSTATE.prayers.find(x => String(x.id) === String(id));
                        if (found) {
                            found.orado = !found.orado;
                            savePrayers();
                            renderPrayers();
                        }
                    });
                });

                listEl.querySelectorAll('[data-p-del]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-p-del');
                        MSTATE.prayers = MSTATE.prayers.filter(x => String(x.id) !== String(id));
                        savePrayers();
                        renderPrayers();
                    });
                });
            }
        }

        if (fsMini) {
            const activos = MSTATE.prayers.filter(p => !p.orado);
            if (activos.length === 0) {
                fsMini.innerHTML = `<p style="font-size:0.86rem; opacity:0.75;">Sin pedidos pendientes anotados.</p>`;
            } else {
                fsMini.innerHTML = activos.map(p => `
                    <div class="es-fs-prayer-row">
                        <strong>${esc(p.nombre)}:</strong> ${esc(p.motivo)}
                    </div>
                `).join('');
            }
        }
    }

    function openDarClase() {
        const overlay = document.getElementById('esDarClaseOverlay');
        if (!overlay) return;
        const s = getSemana();
        const titleEl = document.getElementById('esFsLessonTitle');
        const citaEl = document.getElementById('esFsVerseCita');
        const verseEl = document.getElementById('esFsVerseText');
        const notesEl = document.getElementById('esFsNotes');
        const timerEl = document.getElementById('esFsTimerDisplay');
        const mainTimer = document.getElementById('esTimerDisplay');

        if (titleEl) titleEl.textContent = `Lección ${s.numero_leccion || 1}: ${s.titulo_leccion || 'La interpretación de las profecías apocalípticas'}`;
        if (citaEl) citaEl.textContent = s.versiculo_cita || 'Daniel 2:27-28';
        if (verseEl) verseEl.textContent = `“${s.versiculo_texto || ''}”`;
        if (timerEl && mainTimer) timerEl.textContent = mainTimer.textContent;
        if (notesEl) {
            try { notesEl.value = localStorage.getItem(NOTES_KEY) || ''; } catch (e) { }
        }

        renderCurrentQuestion();
        renderPrayers();

        MSTATE.fsOpen = true;
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeDarClase() {
        const overlay = document.getElementById('esDarClaseOverlay');
        if (!overlay) return;
        MSTATE.fsOpen = false;
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function applyFsScale() {
        const overlay = document.getElementById('esDarClaseOverlay');
        if (overlay) {
            overlay.style.setProperty('--fs-scale', String(MSTATE.fsFontScale));
        }
    }

    function syncSemanaToMaestro(semana) {
        if (!semana) return;
        const lec = semana.numero_leccion || 1;
        const linkDias = document.getElementById('esLinkFolletoPorDias');
        const linkMae = document.getElementById('esLinkFolletoMaestro');
        const linkEgw = document.getElementById('esLinkNotasEgw');
        const diasPill = document.getElementById('esDiasPdfPill');
        const maePill = document.getElementById('esMaePdfPill');
        const egwPill = document.getElementById('esEgwPdfPill');
        const qKicker = document.getElementById('esQBankKicker');
        const maeKicker = document.getElementById('esResumenMaeKicker');
        const maeTitulo = document.getElementById('esResumenMaeTitulo');
        const maeTexto = document.getElementById('esResumenMaeTexto');

        if (linkDias && semana.pdf_adultos_url) linkDias.href = semana.pdf_adultos_url;
        if (linkMae && semana.pdf_maestros_url) linkMae.href = semana.pdf_maestros_url;
        if (linkEgw && semana.notas_egw_url) linkEgw.href = semana.notas_egw_url;
        if (diasPill) diasPill.textContent = `Estudio Diario · Lección ${lec}`;
        if (maePill) maePill.textContent = `Guía Didáctica · Lección ${lec}`;
        if (egwPill) egwPill.textContent = `Espíritu de Profecía · Lección ${lec}`;
        if (qKicker) qKicker.textContent = `Dinámica Participativa · Lección ${lec}`;
        if (maeKicker) maeKicker.textContent = `Guía Rápida del Maestro · Lección ${lec}`;
        if (maeTitulo && semana.titulo_leccion) maeTitulo.textContent = `Cómo enseñar "${semana.titulo_leccion}"`;
        if (maeTexto && semana.resumen_maestro) maeTexto.textContent = semana.resumen_maestro;

        if (Array.isArray(semana.preguntas_maestro) && semana.preguntas_maestro.length > 0) {
            MSTATE.preguntas = semana.preguntas_maestro.slice();
            MSTATE.qIndex = 0;
        } else {
            MSTATE.preguntas = FALLBACK_PREGUNTAS_L01.slice();
            MSTATE.qIndex = 0;
        }
        renderCurrentQuestion();
    }

    function bindMaestroEvents() {
        const btnPrev = document.getElementById('esBtnPrevQ');
        const btnNext = document.getElementById('esBtnNextQ');
        const btnRand = document.getElementById('esBtnRandQ');
        const btnCopy = document.getElementById('esBtnCopyQ');
        const btnHint = document.getElementById('esBtnToggleHint');
        const btnOpenFs = document.getElementById('esBtnOpenDarClase');
        const heroFsBtn = document.getElementById('esHeroBtnDarClase');
        const linkDias = document.getElementById('esLinkFolletoPorDias');
        const linkMae = document.getElementById('esLinkFolletoMaestro');
        const linkEgw = document.getElementById('esLinkNotasEgw');

        if (linkDias) {
            linkDias.addEventListener('click', (e) => {
                if (window.ESCUELA_SABATICA && typeof window.ESCUELA_SABATICA.openPdf === 'function') {
                    e.preventDefault();
                    const lec = getSemana().numero_leccion || 1;
                    window.ESCUELA_SABATICA.openPdf(linkDias.href, `Folleto de la Lección por Días · Lección ${lec}`);
                }
            });
        }
        if (linkMae) {
            linkMae.addEventListener('click', (e) => {
                if (window.ESCUELA_SABATICA && typeof window.ESCUELA_SABATICA.openPdf === 'function') {
                    e.preventDefault();
                    const lec = getSemana().numero_leccion || 1;
                    window.ESCUELA_SABATICA.openPdf(linkMae.href, `Comentarios del Maestro · Lección ${lec}`);
                }
            });
        }
        if (linkEgw) {
            linkEgw.addEventListener('click', (e) => {
                if (window.ESCUELA_SABATICA && typeof window.ESCUELA_SABATICA.openPdf === 'function') {
                    e.preventDefault();
                    const lec = getSemana().numero_leccion || 1;
                    window.ESCUELA_SABATICA.openPdf(linkEgw.href, `Notas de Elena G. de White · Lección ${lec}`);
                }
            });
        }

        if (btnPrev) btnPrev.addEventListener('click', () => {
            MSTATE.qIndex--;
            MSTATE.showHint = false;
            renderCurrentQuestion();
        });
        if (btnNext) btnNext.addEventListener('click', () => {
            MSTATE.qIndex++;
            MSTATE.showHint = false;
            renderCurrentQuestion();
        });
        if (btnRand) btnRand.addEventListener('click', () => {
            const len = MSTATE.preguntas.length || 1;
            let next = Math.floor(Math.random() * len);
            if (len > 1 && next === MSTATE.qIndex) next = (next + 1) % len;
            MSTATE.qIndex = next;
            MSTATE.showHint = false;
            renderCurrentQuestion();
        });
        if (btnHint) btnHint.addEventListener('click', () => {
            MSTATE.showHint = !MSTATE.showHint;
            renderCurrentQuestion();
        });
        if (btnCopy) btnCopy.addEventListener('click', () => {
            const q = MSTATE.preguntas[MSTATE.qIndex];
            if (!q) return;
            const txt = `❓ Pregunta de Clase (${q.dia}): ${q.pregunta}\n📖 Texto clave: ${q.versiculo}`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).then(() => {
                    const orig = btnCopy.innerHTML;
                    btnCopy.innerHTML = '<i class="fas fa-check"></i> ¡Copiada!';
                    setTimeout(() => { btnCopy.innerHTML = orig; }, 1600);
                });
            }
        });

        if (btnOpenFs) btnOpenFs.addEventListener('click', openDarClase);
        if (heroFsBtn) heroFsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openDarClase();
        });

        // Formulario Lista de Oración
        const prayerForm = document.getElementById('esPrayerForm');
        if (prayerForm) {
            prayerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const nameEl = document.getElementById('esPrayerName');
                const topicEl = document.getElementById('esPrayerTopic');
                const nombre = (nameEl && nameEl.value || '').trim();
                const motivo = (topicEl && topicEl.value || '').trim();
                if (!nombre || !motivo) return;
                MSTATE.prayers.unshift({
                    id: Date.now(),
                    nombre,
                    motivo,
                    orado: false
                });
                savePrayers();
                renderPrayers();
                if (nameEl) nameEl.value = '';
                if (topicEl) topicEl.value = '';
            });
        }

        // Eventos del overlay Modo Dar Clase
        const fsClose = document.getElementById('esFsCloseBtn');
        const fsPrev = document.getElementById('esFsPrevQ');
        const fsNext = document.getElementById('esFsNextQ');
        const fsUp = document.getElementById('esFsFontUp');
        const fsDown = document.getElementById('esFsFontDown');
        const fsTheme = document.getElementById('esFsThemeToggle');
        const fsNotes = document.getElementById('esFsNotes');
        const fsTimerToggle = document.getElementById('esFsTimerToggle');
        const fsTimerReset = document.getElementById('esFsTimerReset');

        if (fsClose) fsClose.addEventListener('click', closeDarClase);
        if (fsPrev) fsPrev.addEventListener('click', () => {
            MSTATE.qIndex--;
            renderCurrentQuestion();
        });
        if (fsNext) fsNext.addEventListener('click', () => {
            MSTATE.qIndex++;
            renderCurrentQuestion();
        });
        if (fsUp) fsUp.addEventListener('click', () => {
            MSTATE.fsFontScale = Math.min(1.45, +(MSTATE.fsFontScale + 0.1).toFixed(2));
            applyFsScale();
        });
        if (fsDown) fsDown.addEventListener('click', () => {
            MSTATE.fsFontScale = Math.max(0.85, +(MSTATE.fsFontScale - 0.1).toFixed(2));
            applyFsScale();
        });
        if (fsTheme) fsTheme.addEventListener('click', () => {
            MSTATE.fsDark = !MSTATE.fsDark;
            const overlay = document.getElementById('esDarClaseOverlay');
            if (overlay) overlay.classList.toggle('es-fs-light', !MSTATE.fsDark);
        });
        if (fsNotes) {
            fsNotes.addEventListener('input', () => {
                try { localStorage.setItem(NOTES_KEY, fsNotes.value); } catch (e) { }
                const mainNotes = document.getElementById('esNotesTextarea');
                if (mainNotes) mainNotes.value = fsNotes.value;
            });
        }
        if (fsTimerToggle) {
            fsTimerToggle.addEventListener('click', () => {
                const mainToggle = document.getElementById('esTimerToggle');
                if (mainToggle) mainToggle.click();
            });
        }
        if (fsTimerReset) {
            fsTimerReset.addEventListener('click', () => {
                const mainReset = document.getElementById('esTimerReset');
                if (mainReset) mainReset.click();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && MSTATE.fsOpen) {
                closeDarClase();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        loadPrayers();
        buildMaestroShell();
        renderCurrentQuestion();
        renderPrayers();
        syncSemanaToMaestro(getSemana());
    });

    window.addEventListener('es:semanaloaded', (ev) => {
        if (ev && ev.detail && ev.detail.semana) {
            syncSemanaToMaestro(ev.detail.semana);
        }
    });
})();
