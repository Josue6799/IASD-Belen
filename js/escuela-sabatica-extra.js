/**
 * Escuela Sabática · Textos Clave de la Semana + Mini-Quiz Interactivo | IASD Belén
 * Lección 11 · 4° Trimestre 2026: Manifestación profética en momentos cruciales
 * 100% autónomo en el navegador (cero modificaciones a la base de datos).
 */
(function () {
    'use strict';

    const TEXTOS_SEMANA_L11 = [
        {
            cita: 'Amós 3:7',
            tema: 'Versículo de memoria · Revelación profética',
            texto: 'Nada hace Dios, el Señor, sin revelar su secreto a sus siervos los profetas.'
        },
        {
            cita: '2 Pedro 2:5',
            tema: 'Advertencia de desastre · Noé',
            texto: 'Y si no perdonó al mundo antiguo, sino que guardó a Noé, pregonero de justicia, con otras siete personas, trayendo el diluvio sobre el mundo de los impíos.'
        },
        {
            cita: 'Jueces 4:4-5',
            tema: 'Una madre en Israel · Débora',
            texto: 'Gobernaba en aquel tiempo a Israel una mujer, Débora, profetisa, mujer de Lapidot; y acostumbraba sentarse bajo la palmera de Débora, y los hijos de Israel subían a ella a juicio.'
        },
        {
            cita: '1 Reyes 18:21',
            tema: 'Un llamado al arrepentimiento · Elías',
            texto: 'Y acercándose Elías a todo el pueblo, dijo: ¿Hasta cuándo claudicaréis vosotros entre dos pensamientos? Si Jehová es Dios, seguidle; y si Baal, id en pos de él.'
        },
        {
            cita: 'Nehemías 9:30',
            tema: 'Esperanza y paciencia en el exilio',
            texto: 'Les soportaste por muchos años, y les testificaste con tu Espíritu por medio de tus profetas, pero no escucharon; por lo cual los entregaste en mano de los pueblos de la tierra.'
        },
        {
            cita: 'Apocalipsis 1:3',
            tema: 'Un profeta para el tiempo de espera · Juan',
            texto: 'Bienaventurado el que lee, y los que oyen las palabras de esta profecía, y guardan las cosas en ella escritas; porque el tiempo está cerca.'
        }
    ];

    const QUIZ_L11 = [
        {
            pregunta: 'Según Amós 3:7, ¿qué demuestra el hecho de que Dios envíe profetas en los momentos más decisivos de la historia?',
            opciones: [
                'Que Dios actúa en secreto sin avisar jamás a la humanidad',
                'Que Dios ama a Su pueblo y revela Su voluntad para advertir, guiar y salvar',
                'Que los profetas solo fueron necesarios antes del diluvio',
                'Que la historia humana ocurre al azar sin dirección divina'
            ],
            correcta: 1,
            explicacion: 'Amós 3:7 enseña que el Señor no deja a Su pueblo a la deriva: en Su amor revela Su propósito a través de los profetas para ofrecer salvación y esperanza.'
        },
        {
            pregunta: '¿Cómo describe 2 Pedro 2:5 el ministerio de Noé antes del diluvio?',
            opciones: [
                'Como un observador silencioso que solo construyó un barco',
                'Como un pregonero de justicia que advirtió del juicio y ofreció rescate en el arca',
                'Como un rey militar encargado de conquistar naciones',
                'Como un sacerdote exclusivo del templo de Jerusalén'
            ],
            correcta: 1,
            explicacion: 'Noé fue "pregonero de justicia": su predicación y el arca combinaron la advertencia del juicio inminente con una invitación abierta a la gracia salvadora de Dios.'
        },
        {
            pregunta: 'En el tiempo de los jueces (Jueces 4:4-16), ¿qué papel cumplió la profetisa Débora en medio de la opresión cananea?',
            opciones: [
                'Aconsejó a Israel rendirse definitivamente ante Sísara',
                'Transmitió la dirección de Dios, fortaleció la fe de Barac y guio al pueblo a la liberación',
                'Reemplazó las leyes de Moisés por costumbres cananeas',
                'Se retiró del liderazgo espiritual durante la crisis'
            ],
            correcta: 1,
            explicacion: 'Dios levantó a Débora como profetisa y "madre en Israel" para animar al pueblo, recordar las promesas del pacto y guiarlo a la victoria con el poder del Señor.'
        },
        {
            pregunta: 'En el monte Carmelo (1 Reyes 18:21), ¿cuál fue el llamado central del profeta Elías al pueblo de Israel?',
            opciones: [
                'Mezclar la adoración a Dios con los cultos a Baal',
                'Dejar de vacilar entre dos pensamientos y volverse de todo corazón al Dios verdadero',
                'Abandonar definitivamente el estudio de los mandamientos',
                'Esperar sin tomar ninguna decisión espiritual'
            ],
            correcta: 1,
            explicacion: 'Elías confrontó la apostasía llamando al pueblo a una decisión clara y sincera de arrepentimiento y fidelidad hacia el único Dios verdadero.'
        },
        {
            pregunta: '¿Por qué entregó Dios el libro de Apocalipsis a Juan en la isla de Patmos (Apocalipsis 1:1-3)?',
            opciones: [
                'Para causar temor y confusión sin ofrecer esperanza',
                'Para sostener la fe, revelar el triunfo final de Cristo y preparar a la iglesia en el tiempo de espera',
                'Para reemplazar los evangelios y las cartas apostólicas',
                'Solo como un relato simbólico sin relación con la venida de Jesús'
            ],
            correcta: 1,
            explicacion: 'El mensaje dado a Juan en Patmos sostiene la esperanza de los creyentes bajo prueba y proclama la seguridad del pronto regreso de Jesucristo.'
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
                    ${TEXTOS_SEMANA_L11.map((t, idx) => `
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
                const item = TEXTOS_SEMANA_L11[parseInt(btn.getAttribute('data-copy-v'), 10)];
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
                const item = TEXTOS_SEMANA_L11[parseInt(btn.getAttribute('data-wa-v'), 10)];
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
            const total = QUIZ_L11.length;
            let titulo = '¡Buen repaso!';
            let sub = 'Sigue confiando en la guía fiel de Dios a través de Su Palabra y Sus profetas cada día (Amós 3:7).';
            if (QSTATE.score === total) {
                titulo = '¡Puntaje Perfecto! 🏆';
                sub = '¡Excelente dominio de la Lección 11! Estás súper listo para el repaso del sábado.';
            } else if (QSTATE.score >= 4) {
                titulo = '¡Muy Bien Hecho! ✨';
                sub = 'Se nota que estudiaste con dedicación esta semana.';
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
                const msg = `🏆 Saqué *${QSTATE.score}/${total}* en el Mini-Quiz de la *Lección 11 (Manifestación profética en momentos cruciales)* de Escuela Sabática · IASD Belén!\n\n¿Cuánto sacas tú? Pruébalo aquí:\n👉 ${window.location.href.split('#')[0]}#miniQuizLeccion`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            });
            return;
        }

        const q = QUIZ_L11[QSTATE.index];
        const pct = Math.round(((QSTATE.index) / QUIZ_L11.length) * 100);

        body.innerHTML = `
            <div class="es-quiz-top">
                <span class="es-q-tag-dia">Pregunta ${QSTATE.index + 1} de ${QUIZ_L11.length}</span>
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
                    ${QSTATE.index + 1 < QUIZ_L11.length ? 'Siguiente pregunta <i class="fas fa-arrow-right"></i>' : 'Ver mi puntaje <i class="fas fa-trophy"></i>'}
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
                if (QSTATE.index + 1 < QUIZ_L11.length) {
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
