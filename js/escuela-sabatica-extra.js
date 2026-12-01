/**
 * Escuela Sabática · Textos Clave de la Semana + Mini-Quiz Interactivo | IASD Belén
 * 100% autónomo en el navegador (cero modificaciones a la base de datos).
 */
(function () {
    'use strict';

    const TEXTOS_SEMANA_L10 = [
        {
            cita: 'Hebreos 4:12',
            tema: 'La Palabra viva y eficaz',
            texto: 'Porque la palabra de Dios es viva y eficaz, y más penetrante que toda espada de dos filos: y que alcanza hasta partir el alma, y aun el espíritu, y las coyunturas y tuétanos, y discierne los pensamientos y las intenciones del corazón.'
        },
        {
            cita: 'Éxodo 4:12',
            tema: 'Representantes de la autoridad divina',
            texto: 'Ahora pues, ve, que yo seré en tu boca, y te enseñaré lo que hayas de hablar.'
        },
        {
            cita: 'Lucas 8:25',
            tema: 'La autoridad suprema de Jesús',
            texto: '¿Dónde está vuestra fe? Y temerosos, se maravillaban, diciendo los unos a los otros: ¿Quién es éste, que aun a los vientos y al agua manda, y le obedecen?'
        },
        {
            cita: 'Juan 3:3',
            tema: 'Autoridad bíblica que transforma',
            texto: 'Respondió Jesús, y díjole: De cierto, de cierto te digo, que el que no naciere otra vez, no puede ver el reino de Dios.'
        },
        {
            cita: 'Hechos 16:31',
            tema: 'El mensaje que lleva a la salvación',
            texto: 'Y ellos dijeron: Cree en el Señor Jesucristo, y serás salvo tú, y tu casa.'
        },
        {
            cita: 'Lucas 7:28',
            tema: 'Profetas canónicos y no canónicos',
            texto: 'Porque os digo que entre los nacidos de mujeres, no hay mayor profeta que Juan el Bautista: mas el más pequeño en el reino de los cielos es mayor que él.'
        }
    ];

    const QUIZ_L10 = [
        {
            pregunta: 'Según la experiencia de Moisés en Éxodo 4:10-16, ¿de dónde proviene realmente la autoridad de un profeta de Dios?',
            opciones: [
                'De su elocuencia natural y prestigio social ante la gente',
                'De Dios mismo, quien lo llama, lo respalda y pone Su mensaje en su boca',
                'De haber escrito necesariamente un libro extenso',
                'De la aprobación mayoritaria de las autoridades políticas'
            ],
            correcta: 1,
            explicacion: 'Moisés se sentía incapaz de hablar, pero Dios le prometió: "Yo seré en tu boca". La autoridad profética nace del Señor que envía al mensajero.'
        },
        {
            pregunta: 'Al calmar la tempestad en Lucas 8:22-25, ¿qué demostró Jesucristo respecto a la autoridad espiritual?',
            opciones: [
                'Que toda autoridad profética tiene su fuente y centro en Él como Señor soberano',
                'Que los discípulos nunca volverían a enfrentar pruebas en la vida',
                'Que solo los milagros externos bastan para reemplazar la Biblia',
                'Que la fe humana no influye en nuestra confianza en Dios'
            ],
            correcta: 0,
            explicacion: 'Incluso el viento y el mar obedecieron a Cristo. Toda autoridad verdadera en la iglesia y en la profecía procede de Jesús, la Palabra encarnada.'
        },
        {
            pregunta: '¿Cómo describe Hebreos 4:12 a la Palabra de Dios en relación con nuestra vida y decisiones?',
            opciones: [
                'Como un documento histórico antiguo sin aplicación práctica actual',
                'Como una opinión inspiradora más entre muchas filosofías humanas',
                'Como viva, eficaz y capaz de discernir los pensamientos y las intenciones del corazón',
                'Como un texto reservado únicamente para teólogos y dirigentes'
            ],
            correcta: 2,
            explicacion: 'Hebreos 4:12 enseña que las Escrituras son la norma suprema, viva y eficaz que examina el corazón y transforma nuestra vida.'
        },
        {
            pregunta: 'Según el estudio sobre la autoridad organizativa (1 Corintios 5:1-5), ¿para qué utiliza Dios el orden y el consejo profético en la iglesia?',
            opciones: [
                'Para fomentar el individualismo y que cada creyente actúe aislado',
                'Para guiar a la comunidad en unidad, fidelidad bíblica y cumplimiento de la misión',
                'Para sustituir el estudio personal de la Biblia por normas humanas',
                'Para evitar cualquier diálogo o participación de los miembros'
            ],
            correcta: 1,
            explicacion: 'Dios llama a Su pueblo a vivir en comunidad ordenada y fiel a Cristo, donde la Palabra y el liderazgo espiritual protegen la unidad y la misión.'
        },
        {
            pregunta: 'Al comparar profetas canónicos y no canónicos (como Natán, Juan el Bautista o el don profético en el tiempo del fin), ¿qué relación tienen los mensajes no canónicos con la Biblia?',
            opciones: [
                'Añaden nuevos libros al canon bíblico o reemplazan las Escrituras',
                'Tienen menor valor espiritual y deben ignorarse por completo',
                'No reemplazan a la Biblia; confirman su autoridad y señalan siempre de regreso a ella',
                'Solo aplicaron en el siglo I y ya no tienen relevancia práctica'
            ],
            correcta: 2,
            explicacion: 'Muchos profetas genuinos (como Juan el Bautista) no escribieron libros de la Biblia, pero su ministerio fiel fortaleció al pueblo y dirigió todas las miradas a Cristo y a las Escrituras.'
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
                    ${TEXTOS_SEMANA_L10.map((t, idx) => `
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
                const item = TEXTOS_SEMANA_L10[parseInt(btn.getAttribute('data-copy-v'), 10)];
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
                const item = TEXTOS_SEMANA_L10[parseInt(btn.getAttribute('data-wa-v'), 10)];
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
            const total = QUIZ_L10.length;
            let titulo = '¡Buen repaso!';
            let sub = 'Sigue dejando que la Palabra viva y eficaz de Dios guíe tu corazón cada día (Hebreos 4:12).';
            if (QSTATE.score === total) {
                titulo = '¡Puntaje Perfecto! 🏆';
                sub = '¡Excelente dominio de la Lección 10! Estás súper listo para el repaso del sábado.';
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
                const msg = `🏆 Saqué *${QSTATE.score}/${total}* en el Mini-Quiz de la *Lección 10 (Autoridad y relevancia proféticas)* de Escuela Sabática · IASD Belén!\n\n¿Cuánto sacas tú? Pruébalo aquí:\n👉 ${window.location.href.split('#')[0]}#miniQuizLeccion`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            });
            return;
        }

        const q = QUIZ_L10[QSTATE.index];
        const pct = Math.round(((QSTATE.index) / QUIZ_L10.length) * 100);

        body.innerHTML = `
            <div class="es-quiz-top">
                <span class="es-q-tag-dia">Pregunta ${QSTATE.index + 1} de ${QUIZ_L10.length}</span>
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
                    ${QSTATE.index + 1 < QUIZ_L10.length ? 'Siguiente pregunta <i class="fas fa-arrow-right"></i>' : 'Ver mi puntaje <i class="fas fa-trophy"></i>'}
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
                if (QSTATE.index + 1 < QUIZ_L10.length) {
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
