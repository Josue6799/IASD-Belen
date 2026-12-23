/**
 * Escuela Sabática · Textos Clave de la Semana + Mini-Quiz Interactivo | IASD Belén
 * Lección 13 · 4° Trimestre 2026: Bendiciones de la Palabra profética
 * 100% autónomo en el navegador (cero modificaciones a la base de datos).
 */
(function () {
    'use strict';

    const TEXTOS_SEMANA_L13 = [
        {
            cita: '2 Timoteo 3:16-17',
            tema: 'Versículo de memoria · Toda la Escritura es inspirada',
            texto: 'Toda la Escritura es inspirada por Dios, y útil para enseñar, para redargüir, para corregir, para instruir en justicia, a fin de que el hombre de Dios sea perfecto, enteramente preparado para toda buena obra.'
        },
        {
            cita: '2 Pedro 1:19-21',
            tema: 'La palabra profética más segura · Confirma la Biblia',
            texto: 'Tenemos también la palabra profética más segura, a la cual hacéis bien en estar atentos como a una antorcha que alumbra en lugar oscuro, hasta que el día esclarezca y el lucero de la mañana salga en vuestros corazones.'
        },
        {
            cita: 'Juan 5:39',
            tema: 'La profecía exalta a Cristo',
            texto: 'Escudriñad las Escrituras; porque a vosotros os parece que en ellas tenéis la vida eterna; y ellas son las que dan testimonio de mí.'
        },
        {
            cita: 'Isaías 8:20',
            tema: 'Detector divino de la verdad',
            texto: '¡A la ley y al testimonio! Si no dijeren conforme a esto, es porque no les ha amanecido.'
        },
        {
            cita: '1 Corintios 14:3',
            tema: 'La profecía consuela y edifica al pueblo de Dios',
            texto: 'Pero el que profetiza habla a los hombres para edificación, exhortación y consolación.'
        },
        {
            cita: 'Efesios 4:11-13',
            tema: 'La profecía une el cuerpo de la iglesia en Cristo',
            texto: 'Y él mismo constituyó a unos, apóstoles; a otros, profetas; a otros, evangelistas; a otros, pastores y maestros, a fin de perfeccionar a los santos para la obra del ministerio, para la edificación del cuerpo de Cristo, hasta que todos lleguemos a la unidad de la fe.'
        }
    ];

    const QUIZ_L13 = [
        {
            pregunta: 'Según 2 Timoteo 3:16-17, ¿para qué es útil toda la Escritura inspirada por Dios?',
            opciones: [
                'Únicamente para conocer datos históricos antiguos',
                'Para enseñar, redargüir, corregir e instruir en justicia, preparándonos para toda buena obra',
                'Solo para los teólogos y dirigentes de la iglesia',
                'Para reemplazar la oración y el servicio al prójimo'
            ],
            correcta: 1,
            explicacion: '2 Timoteo 3:16-17 muestra el propósito práctico y transformador de la Palabra inspirada: formar nuestro carácter y capacitarnos para toda buena obra.'
        },
        {
            pregunta: '¿Cuál es el propósito central de la profecía genuina según Juan 5:39 y Apocalipsis 19:10?',
            opciones: [
                'Llamar la atención sobre el profeta que habla',
                'Satisfacer la curiosidad sobre fechas exactas',
                'Exaltar a Jesucristo y dar testimonio de Su obra salvadora',
                'Crear divisiones entre diferentes iglesias'
            ],
            correcta: 2,
            explicacion: 'Toda palabra profética verdadera apunta a Jesús como el centro de la salvación: "el testimonio de Jesús es el espíritu de la profecía" (Apocalipsis 19:10).'
        },
        {
            pregunta: '¿Cómo describe 2 Pedro 1:19 la función de la "palabra profética más segura" en medio de un mundo confuso?',
            opciones: [
                'Como un misterio imposible de entender',
                'Como una antorcha que alumbra en lugar oscuro hasta que el día esclarezca',
                'Como un mensaje temporal que ya no aplica hoy',
                'Como una opinión humana sujeta a cambios culturales'
            ],
            correcta: 1,
            explicacion: 'La Palabra profética es una antorcha fiel que ilumina nuestro camino espiritual en medio de las tinieblas hasta el glorioso regreso de Cristo.'
        },
        {
            pregunta: 'Según 1 Corintios 14:3, ¿qué tres bendiciones trae el don de profecía a la congregación?',
            opciones: [
                'Temor, confusión y desánimo',
                'Edificación, exhortación y consolación',
                'Riqueza material, fama y poder político',
                'Competencia, orgullo y aislamiento'
            ],
            correcta: 1,
            explicacion: 'Pablo enseña que el propósito pastoral de la profecía es edificar la fe, animar a la obediencia y consolar al pueblo de Dios en sus pruebas.'
        },
        {
            pregunta: 'De acuerdo con Efesios 4:11-13, ¿cómo contribuye el don profético a la vida de la iglesia?',
            opciones: [
                'Reemplazando la necesidad de estudiar la Biblia',
                'Promoviendo la unidad de la fe y la madurez espiritual del cuerpo de Cristo',
                'Separando a los jóvenes de los adultos',
                'Limitando la misión solo a un país'
            ],
            correcta: 1,
            explicacion: 'Cristo concedió profetas y demás dones espirituales para perfeccionar a los santos y llevar a toda la iglesia a la unidad de la fe y al conocimiento del Hijo de Dios.'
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
                    ${TEXTOS_SEMANA_L13.map((t, idx) => `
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
                const item = TEXTOS_SEMANA_L13[parseInt(btn.getAttribute('data-copy-v'), 10)];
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
                const item = TEXTOS_SEMANA_L13[parseInt(btn.getAttribute('data-wa-v'), 10)];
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
            const total = QUIZ_L13.length;
            let titulo = '¡Buen repaso!';
            let sub = 'Sigue atesorando las bendiciones de la Palabra profética cada día (2 Timoteo 3:16-17).';
            if (QSTATE.score === total) {
                titulo = '¡Puntaje Perfecto! 🏆';
                sub = '¡Excelente dominio de la Lección 13! Estás súper listo para el cierre del trimestre.';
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
                const msg = `🏆 Saqué *${QSTATE.score}/${total}* en el Mini-Quiz de la *Lección 13 (Bendiciones de la Palabra profética)* de Escuela Sabática · IASD Belén!\n\n¿Cuánto sacas tú? Pruébalo aquí:\n👉 ${window.location.href.split('#')[0]}#miniQuizLeccion`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            });
            return;
        }

        const q = QUIZ_L13[QSTATE.index];
        const pct = Math.round(((QSTATE.index) / QUIZ_L13.length) * 100);

        body.innerHTML = `
            <div class="es-quiz-top">
                <span class="es-q-tag-dia">Pregunta ${QSTATE.index + 1} de ${QUIZ_L13.length}</span>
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
                    ${QSTATE.index + 1 < QUIZ_L13.length ? 'Siguiente pregunta <i class="fas fa-arrow-right"></i>' : 'Ver mi puntaje <i class="fas fa-trophy"></i>'}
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
                if (QSTATE.index + 1 < QUIZ_L13.length) {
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
