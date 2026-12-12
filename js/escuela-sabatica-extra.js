/**
 * Escuela Sabática · Textos Clave de la Semana + Mini-Quiz Interactivo | IASD Belén
 * Lección 12 · 4° Trimestre 2026: Revelaciones proféticas del fin de los tiempos
 * 100% autónomo en el navegador (cero modificaciones a la base de datos).
 */
(function () {
    'use strict';

    const TEXTOS_SEMANA_L12 = [
        {
            cita: 'Joel 2:28-29',
            tema: 'Versículo de memoria · La promesa de Joel',
            texto: 'Y después de esto derramaré mi Espíritu sobre toda carne, y profetizarán vuestros hijos y vuestras hijas; vuestros ancianos soñarán sueños, y vuestros jóvenes verán visiones. Y también sobre los siervos y sobre las siervas derramaré mi Espíritu en aquellos días.'
        },
        {
            cita: 'Hechos 2:16-18',
            tema: 'Pentecostés · Cumplimiento de la promesa',
            texto: 'Mas esto es lo dicho por el profeta Joel: Y en los postreros días, dice Dios, derramaré de mi Espíritu sobre toda carne, y vuestros hijos y vuestras hijas profetizarán; vuestros jóvenes verán visiones, y vuestros ancianos soñarán sueños.'
        },
        {
            cita: 'Efesios 4:11-13',
            tema: 'Dones del Espíritu · Edificación de la iglesia',
            texto: 'Y él mismo constituyó a unos, apóstoles; a otros, profetas; a otros, evangelistas; a otros, pastores y maestros, a fin de perfeccionar a los santos para la obra del ministerio, para la edificación del cuerpo de Cristo, hasta que todos lleguemos a la unidad de la fe.'
        },
        {
            cita: 'Apocalipsis 12:17',
            tema: 'El remanente del tiempo del fin',
            texto: 'Entonces el dragón se llenó de ira contra la mujer; y se fue a hacer guerra contra el resto de la descendencia de ella, los que guardan los mandamientos de Dios y tienen el testimonio de Jesucristo.'
        },
        {
            cita: 'Apocalipsis 19:10',
            tema: 'El testimonio de Jesús · Espíritu de profecía',
            texto: 'Yo me postré a sus pies para adorarle. Y él me dijo: Mira, no lo hagas; yo soy consiervo tuyo, y de tus hermanos que retienen el testimonio de Jesús. Adora a Dios; porque el testimonio de Jesús es el espíritu de la profecía.'
        },
        {
            cita: '1 Tesalonicenses 5:19-21',
            tema: 'Manifestaciones modernas · Discernimiento bíblico',
            texto: 'No apaguéis al Espíritu. No menospreciéis las profecías. Examinadlo todo; retened lo bueno.'
        }
    ];

    const QUIZ_L12 = [
        {
            pregunta: 'Según Joel 2:28-29, ¿sobre quiénes prometió Dios derramar Su Espíritu y el don profético en los últimos días?',
            opciones: [
                'Únicamente sobre los sacerdotes del templo en Jerusalén',
                'Sobre toda carne: hijos, hijas, ancianos, jóvenes, siervos y siervas',
                'Solo sobre los apóstoles del primer siglo y nadie más',
                'Exclusivamente sobre reyes y gobernantes de las naciones'
            ],
            correcta: 1,
            explicacion: 'Joel 2:28-29 revela el carácter inclusivo de la promesa divina: Dios derrama Su Espíritu sin distinción de edad, género ni condición social para guiar a Su pueblo.'
        },
        {
            pregunta: '¿Qué evento del Nuevo Testamento inauguró el cumplimiento de la profecía de Joel 2 (Hechos 2:16-18)?',
            opciones: [
                'La construcción del segundo templo en Jerusalén',
                'El derramamiento del Espíritu Santo en el día de Pentecostés',
                'El cruce del mar Rojo bajo el liderazgo de Moisés',
                'El viaje misionero de Pablo hacia Roma'
            ],
            correcta: 1,
            explicacion: 'Pedro declaró en Hechos 2:16 que el derramamiento del Espíritu en Pentecostés era el inicio del cumplimiento de Joel 2, anticipando también la lluvia tardía del tiempo del fin.'
        },
        {
            pregunta: 'Según Efesios 4:11-14, ¿cuál es el propósito principal por el cual Cristo dio profetas y otros dones espirituales a Su iglesia?',
            opciones: [
                'Reemplazar la autoridad de la Santa Biblia',
                'Crear competencias espirituales entre los creyentes',
                'Perfeccionar a los santos, edificar el cuerpo de Cristo y protegernos del error',
                'Servir únicamente durante los primeros treinta años de la iglesia'
            ],
            correcta: 2,
            explicacion: 'Efesios 4:11-14 muestra que los dones del Espíritu tienen como fin edificar a la iglesia, fortalecer la unidad de la fe y guardarnos de ser llevados por falsas doctrinas.'
        },
        {
            pregunta: '¿Cuáles son las dos características inseparables del pueblo remanente del tiempo del fin según Apocalipsis 12:17 y 19:10?',
            opciones: [
                'Riqueza material y poder político en el mundo',
                'Guardar los mandamientos de Dios y tener el testimonio de Jesús (el espíritu de la profecía)',
                'Vivir aislados en el desierto sin predicar el evangelio',
                'Rechazar toda manifestación de los dones del Espíritu'
            ],
            correcta: 1,
            explicacion: 'Apocalipsis 12:17 identifica al remanente por su fidelidad a los mandamientos de Dios y por poseer el testimonio de Jesucristo, que Apocalipsis 19:10 define como el espíritu de la profecía.'
        },
        {
            pregunta: '¿Qué actitud equilibrada enseña 1 Tesalonicenses 5:19-21 frente a las manifestaciones proféticas modernas?',
            opciones: [
                'Aceptar cualquier mensaje sobrenatural sin revisarlo con la Biblia',
                'Rechazar automáticamente toda profecía sin escucharla',
                'No apagar el Espíritu ni menospreciar las profecías, sino examinarlo todo y retener lo bueno',
                'Ignorar las Escrituras y guiarse solo por emociones personales'
            ],
            correcta: 2,
            explicacion: 'Pablo nos llama al discernimiento bíblico: valorar con humildad la obra del Espíritu Santo y probar cada mensaje a la luz de la Palabra de Dios (Isaías 8:20).'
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
                    ${TEXTOS_SEMANA_L12.map((t, idx) => `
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
                const item = TEXTOS_SEMANA_L12[parseInt(btn.getAttribute('data-copy-v'), 10)];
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
                const item = TEXTOS_SEMANA_L12[parseInt(btn.getAttribute('data-wa-v'), 10)];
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
            const total = QUIZ_L12.length;
            let titulo = '¡Buen repaso!';
            let sub = 'Sigue pidiendo la llenura del Espíritu Santo y estudiando Su Palabra cada día (Joel 2:28-29).';
            if (QSTATE.score === total) {
                titulo = '¡Puntaje Perfecto! 🏆';
                sub = '¡Excelente dominio de la Lección 12! Estás súper listo para el repaso del sábado.';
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
                const msg = `🏆 Saqué *${QSTATE.score}/${total}* en el Mini-Quiz de la *Lección 12 (Revelaciones proféticas del fin de los tiempos)* de Escuela Sabática · IASD Belén!\n\n¿Cuánto sacas tú? Pruébalo aquí:\n👉 ${window.location.href.split('#')[0]}#miniQuizLeccion`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            });
            return;
        }

        const q = QUIZ_L12[QSTATE.index];
        const pct = Math.round(((QSTATE.index) / QUIZ_L12.length) * 100);

        body.innerHTML = `
            <div class="es-quiz-top">
                <span class="es-q-tag-dia">Pregunta ${QSTATE.index + 1} de ${QUIZ_L12.length}</span>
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
                    ${QSTATE.index + 1 < QUIZ_L12.length ? 'Siguiente pregunta <i class="fas fa-arrow-right"></i>' : 'Ver mi puntaje <i class="fas fa-trophy"></i>'}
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
                if (QSTATE.index + 1 < QUIZ_L12.length) {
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
