/**
 * Escuela Sabática · Textos Clave de la Semana + Mini-Quiz Interactivo | IASD Belén
 * Lección 1 · 1° Trimestre 2027: La interpretación de las profecías apocalípticas
 * 100% autónomo en el navegador (cero modificaciones a la base de datos).
 */
(function () {
    'use strict';

    const TEXTOS_SEMANA_L01 = [
        {
            cita: 'Daniel 2:27-28',
            tema: 'Versículo de memoria · Dios revela los misterios',
            texto: 'El misterio que el rey demanda, ni sabios, ni astrólogos, ni magos, ni adivinos lo pueden revelar al rey. Pero hay un Dios en los cielos, el cual revela los misterios, y él ha hecho saber al rey Nabucodonosor lo que ha de acontecer en los postreros días.'
        },
        {
            cita: 'Mateo 24:15',
            tema: 'El método de interpretación empleado por Jesús',
            texto: 'Por tanto, cuando veáis en el lugar santo la abominación desoladora de que habló el profeta Daniel (el que lee, entienda).'
        },
        {
            cita: 'Daniel 7:17',
            tema: 'La Biblia interpreta sus propios símbolos',
            texto: 'Estas cuatro grandes bestias son cuatro reyes que se levantarán en la tierra.'
        },
        {
            cita: '2 Tesalonicenses 2:3-4',
            tema: 'La opinión de Pablo acerca de la profecía',
            texto: 'Nadie os engañe en ninguna manera; porque no vendrá sin que antes venga la apostasía, y se manifieste el hombre de pecado, el hijo de perdición.'
        },
        {
            cita: 'Apocalipsis 1:1, 3',
            tema: 'La interpretación centrada en Cristo',
            texto: 'La revelación de Jesucristo, que Dios le dio, para manifestar a sus siervos las cosas que deben suceder pronto... Bienaventurado el que lee, y los que oyen las palabras de esta profecía.'
        },
        {
            cita: 'Lucas 24:27',
            tema: 'Toda la Escritura señala a Jesús',
            texto: 'Y comenzando desde Moisés, y siguiendo por todos los profetas, les declaraba en todas las Escrituras lo que de él decían.'
        }
    ];

    const QUIZ_L01 = [
        {
            pregunta: 'Según Daniel 2:27-28, ¿quién es el único que puede revelar verdaderamente los misterios del futuro?',
            opciones: [
                'Los sabios, astrólogos y adivinos de Babilonia',
                'El Dios de los cielos, quien conduce la historia humana',
                'Los cálculos políticos de los emperadores antiguos',
                'Las tradiciones filosóficas de cada época'
            ],
            correcta: 1,
            explicacion: 'Daniel dejó claro ante Nabucodonosor que la profecía no proviene de ingenio humano, sino del Dios vivo que revela los misterios y gobierna la historia.'
        },
        {
            pregunta: '¿Qué enseña el método historicista de interpretación de las profecías apocalípticas?',
            opciones: [
                'Que todas las profecías de Daniel ya se cumplieron antes de Cristo',
                'Que las profecías solo se cumplirán en los últimos siete años de la tierra',
                'Que las profecías trazan una línea continua desde el tiempo del profeta hasta el reino eterno de Dios',
                'Que los símbolos bíblicos son solo cuentos poéticos sin historia real'
            ],
            correcta: 2,
            explicacion: 'El enfoque historicista —respaldado por el propio libro de Daniel, Jesús y Pablo— muestra cómo los reinos y eventos se desarrollan secuencialmente hasta la segunda venida de Cristo.'
        },
        {
            pregunta: '¿Cuál es la regla fundamental para interpretar correctamente los símbolos de Daniel y Apocalipsis (bestias, cuernos, aguas)?',
            opciones: [
                'Usar la imaginación personal o las noticias del día sin contexto bíblico',
                'Dejar que la propia Biblia sea su intérprete, buscando el significado en las Escrituras',
                'Evitar leer los símbolos porque nadie puede entenderlos',
                'Aplicar únicamente el significado literal de los animales'
            ],
            correcta: 1,
            explicacion: 'La Escritura misma explica sus símbolos: por ejemplo, las bestias representan reinos (Daniel 7:17, 23) y las aguas representan pueblos y naciones (Apocalipsis 17:15).'
        },
        {
            pregunta: 'En Mateo 24:15, ¿cómo validó Jesús el estudio del libro de Daniel?',
            opciones: [
                'Dijo que Daniel solo aplicaba al pasado y ya no debía leerse',
                'Citó al profeta Daniel y animó a sus seguidores: "el que lee, entienda"',
                'Prohibió relacionar Daniel con los eventos del fin',
                'Reemplazó las profecías de Daniel por parábolas sin cumplimiento histórico'
            ],
            correcta: 1,
            explicacion: 'Jesús confirmó la vigencia profética del libro de Daniel y llamó a sus discípulos a estudiarlo con atención y discernimiento.'
        },
        {
            pregunta: '¿Cuál es el centro absoluto de toda profecía apocalíptica según Apocalipsis 1:1 y Lucas 24:27?',
            opciones: [
                'Infudir miedo y ansiedad por el fin del mundo',
                'Predecir fechas exactas para satisfacer la curiosidad',
                'Revelar a Jesucristo, Su obra redentora, Su intercesión y Su glorioso regreso',
                'Exaltar a los imperios terrenales de la historia'
            ],
            correcta: 2,
            explicacion: 'El Apocalipsis comienza declarando que es "la revelación de Jesucristo": toda profecía genuina fortalece nuestra fe en Jesús y en Su triunfo final.'
        }
    ];

    const QSTATE = {
        index: 0,
        score: 0,
        answered: false,
        finished: false
    };

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderTextosClave() {
        const mount = document.getElementById('esTextosClaveMount');
        if (!mount) return;

        mount.innerHTML = `
            <section class="es-section" id="textosClaveSemana">
                <div class="es-section-head">
                    <span class="es-kicker">Biblia Abierta · En 1 Clic</span>
                    <h2 class="es-section-title">Textos Clave de la Semana</h2>
                    <p class="es-section-sub">Lee, copia o comparte los pasajes bíblicos más importantes de esta lección sin salir de la página.</p>
                </div>

                <div class="es-textos-grid">
                    ${TEXTOS_SEMANA_L01.map((t, idx) => `
                        <article class="es-texto-card">
                            <div class="es-texto-top">
                                <span class="es-texto-cita"><i class="fas fa-bible"></i> ${esc(t.cita)}</span>
                                <span class="es-texto-tema">${esc(t.tema)}</span>
                            </div>
                            <p class="es-texto-body">“${esc(t.texto)}”</p>
                            <div class="es-texto-actions">
                                <button type="button" class="es-q-btn-sec es-btn-copy-verse" data-copy-v="${idx}" style="padding:0.42rem 0.85rem; font-size:0.78rem;">
                                    <i class="far fa-copy"></i> Copiar
                                </button>
                                <button type="button" class="es-q-btn-sec es-btn-wa-verse" data-wa-v="${idx}" style="padding:0.42rem 0.85rem; font-size:0.78rem; color:#15803d; border-color:#bbf7d0; background:#f0fdf4;">
                                    <i class="fab fa-whatsapp"></i> Compartir
                                </button>
                            </div>
                        </article>
                    `).join('')}
                </div>
            </section>
        `;

        mount.querySelectorAll('[data-copy-v]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = TEXTOS_SEMANA_L01[parseInt(btn.getAttribute('data-copy-v'), 10)];
                if (!item) return;
                const payload = `📖 ${item.cita}\n“${item.texto}”`;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(payload).then(() => {
                        const orig = btn.innerHTML;
                        btn.innerHTML = '<i class="fas fa-check"></i> ¡Copiado!';
                        setTimeout(() => { btn.innerHTML = orig; }, 1600);
                    });
                }
            });
        });

        mount.querySelectorAll('[data-wa-v]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = TEXTOS_SEMANA_L01[parseInt(btn.getAttribute('data-wa-v'), 10)];
                if (!item) return;
                const msg = `📖 *${item.cita}*\n“${item.texto}”\n\n✨ Escuela Sabática · IASD Belén: ${window.location.href.split('#')[0]}`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            });
        });
    }

    function renderQuiz() {
        const mount = document.getElementById('esQuizMount');
        if (!mount) return;

        if (!document.getElementById('esQuizCardBody')) {
            mount.innerHTML = `
                <section class="es-section" id="miniQuizLeccion">
                    <div class="es-section-head">
                        <span class="es-kicker">Reto Bíblico · 5 Preguntas</span>
                        <h2 class="es-section-title">Pon a Prueba lo que Estudiaste</h2>
                        <p class="es-section-sub">Ideal para repasar el viernes en la noche en familia o con los jóvenes y comprobar cuánto aprendiste esta semana.</p>
                    </div>
                    <div id="esQuizCardBody" class="es-quiz-card"></div>
                </section>
            `;
        }

        const body = document.getElementById('esQuizCardBody');
        if (!body) return;

        if (QSTATE.finished) {
            const total = QUIZ_L01.length;
            let titulo = '¡Buen repaso!';
            let sub = 'Sigue estudiando las profecías con Cristo en el centro (Daniel 2:27-28).';
            if (QSTATE.score === total) {
                titulo = '¡Puntaje Perfecto! 🏆';
                sub = '¡Excelente inicio del 1° Trimestre 2027! Estás súper listo para el repaso del sábado.';
            } else if (QSTATE.score >= 4) {
                titulo = '¡Muy Bien Hecho! ✨';
                sub = 'Se nota que estudiaste con dedicación esta primera semana.';
            }

            body.innerHTML = `
                <div class="es-quiz-result">
                    <div class="es-quiz-score-circle">${QSTATE.score} / ${total}</div>
                    <h3>${titulo}</h3>
                    <p>${sub}</p>
                    <div class="es-quiz-result-actions">
                        <button type="button" id="esQuizRetryBtn" class="es-btn-gold" style="padding:0.72rem 1.4rem; font-size:0.88rem;">
                            <i class="fas fa-redo-alt"></i> Volver a intentar
                        </button>
                        <button type="button" id="esQuizShareWaBtn" class="es-btn-wa" style="padding:0.72rem 1.35rem; font-size:0.88rem;">
                            <i class="fab fa-whatsapp"></i> Compartir mi puntaje
                        </button>
                    </div>
                </div>
            `;

            document.getElementById('esQuizRetryBtn').addEventListener('click', () => {
                QSTATE.index = 0;
                QSTATE.score = 0;
                QSTATE.answered = false;
                QSTATE.finished = false;
                renderQuiz();
            });

            document.getElementById('esQuizShareWaBtn').addEventListener('click', () => {
                const msg = `🏆 Saqué *${QSTATE.score}/${total}* en el Mini-Quiz de la *Lección 1 (La interpretación de las profecías apocalípticas)* · 1° Trimestre 2027 · IASD Belén!\n\n¿Cuánto sacas tú? Pruébalo aquí:\n👉 ${window.location.href.split('#')[0]}#miniQuizLeccion`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            });
            return;
        }

        const q = QUIZ_L01[QSTATE.index];
        const pct = Math.round(((QSTATE.index) / QUIZ_L01.length) * 100);

        body.innerHTML = `
            <div class="es-quiz-top">
                <span class="es-q-tag-dia">Pregunta ${QSTATE.index + 1} de ${QUIZ_L01.length}</span>
                <span class="es-q-counter">Aciertos: ${QSTATE.score}</span>
            </div>
            <div class="es-progress-bar-wrap" style="margin-bottom:1.1rem;">
                <div class="es-progress-bar" style="width:${pct}%;"></div>
            </div>
            <h3 class="es-quiz-question">${esc(q.pregunta)}</h3>
            <div class="es-quiz-options">
                ${q.opciones.map((opt, idx) => `
                    <button type="button" class="es-quiz-opt" data-quiz-opt="${idx}">
                        <span class="es-quiz-letter">${String.fromCharCode(65 + idx)}</span>
                        <span>${esc(opt)}</span>
                    </button>
                `).join('')}
            </div>
            <div id="esQuizFeedback" class="es-quiz-feedback" style="display:none;"></div>
            <div id="esQuizNextWrap" style="display:none; margin-top:1rem; justify-content:flex-end;">
                <button type="button" id="esQuizNextBtn" class="es-btn-gold" style="padding:0.68rem 1.4rem; font-size:0.86rem;">
                    ${QSTATE.index + 1 < QUIZ_L01.length ? 'Siguiente pregunta <i class="fas fa-arrow-right"></i>' : 'Ver mi puntaje <i class="fas fa-trophy"></i>'}
                </button>
            </div>
        `;

        const optBtns = Array.from(body.querySelectorAll('[data-quiz-opt]'));
        optBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (QSTATE.answered) return;
                QSTATE.answered = true;
                const chosen = parseInt(btn.getAttribute('data-quiz-opt'), 10);
                const isRight = chosen === q.correcta;
                if (isRight) QSTATE.score++;

                optBtns.forEach((b, i) => {
                    b.disabled = true;
                    if (i === q.correcta) b.classList.add('correct');
                    else if (i === chosen && !isRight) b.classList.add('wrong');
                });

                const fb = document.getElementById('esQuizFeedback');
                if (fb) {
                    fb.className = `es-quiz-feedback ${isRight ? 'is-ok' : 'is-err'}`;
                    fb.innerHTML = `<strong>${isRight ? '✅ ¡Correcto!' : '💡 Respuesta bíblica:'}</strong> ${esc(q.explicacion)}`;
                    fb.style.display = 'block';
                }

                const nextWrap = document.getElementById('esQuizNextWrap');
                if (nextWrap) nextWrap.style.display = 'flex';
            });
        });

        const nextBtn = document.getElementById('esQuizNextBtn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                QSTATE.answered = false;
                if (QSTATE.index + 1 < QUIZ_L01.length) {
                    QSTATE.index++;
                } else {
                    QSTATE.finished = true;
                }
                renderQuiz();
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        renderTextosClave();
        renderQuiz();
    });
})();
