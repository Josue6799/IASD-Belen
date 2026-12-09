/* ==========================================================================
   PORTAL DEL ESTUDIANTE: LMS EVALUACIONES · CLUB DE GUÍAS MAYORES
   Login por Documento + PIN, filtro estricto por grupo/persona,
   presentación de examen con calificación automática y Mis Resultados.
   ========================================================================== */
(function () {
    const T_GRUPOS = 'gm_lms_grupos';
    const T_ESTUDIANTES = 'gm_lms_estudiantes';
    const T_EXAMENES = 'gm_lms_examenes';
    const T_RESPUESTAS = 'gm_lms_respuestas';
    const SESSION_KEY = 'gm_lms_student_session_v1';
    const LOGO_GUIAS_URL = 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/guias_pa0ybt.png';
    const STANDALONE_URL = '/evaluaciones-guias.html';

    function esPaginaIndependiente() {
        return Boolean(document.body && document.body.getAttribute('data-gm-eval-page') === 'standalone');
    }

    function tieneSesionGuardada() {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
            if (!raw) return false;
            const parsed = JSON.parse(raw);
            return Boolean(parsed && parsed.documento && parsed.pin);
        } catch (e) {
            return false;
        }
    }

    const st = {
        estudiante: null,
        grupos: [],
        examenes: [],
        misRespuestas: [],
        tab: 'examenes', // 'examenes' | 'resultados'
        examenEnCurso: null,
        respuestasBorrador: {},
        inicioTs: 0,
        timerInterval: null,
        segundosRestantes: 0,
        enviando: false,
        resultadoRecienEnviado: null,
        detalleResultadoId: null,
        filtroCarpeta: 'todas',
        ordenPreguntas: [],
        ordenOpcionesMap: {},
        antitrampaLog: { salidas: 0, intentos_copia: 0, enviado_por_salidas: false, eventos: [] },
        antitrampaCleanup: null
    };

    function mezclarCopia(arr) {
        const copy = Array.isArray(arr) ? [...arr] : [];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function detenerAntitrampa() {
        if (typeof st.antitrampaCleanup === 'function') {
            try { st.antitrampaCleanup(); } catch (e) {}
            st.antitrampaCleanup = null;
        }
    }

    function activarAntitrampa(ex) {
        detenerAntitrampa();
        const anti = (ex && ex.antitrampa && typeof ex.antitrampa === 'object') ? ex.antitrampa : {};
        st.antitrampaLog = { salidas: 0, intentos_copia: 0, enviado_por_salidas: false, eventos: [] };

        if (!anti.detectar_salida && !anti.bloquear_copiar) return;

        const cleanups = [];
        let ultimaSalidaTs = 0;
        let avisoAbierto = false;

        const actualizarBadgeSalidas = () => {
            const el = document.getElementById('gmLmsAntiSalidasLabel');
            if (!el) return;
            const maxS = Number(anti.max_salidas) || 0;
            el.textContent = maxS > 0
                ? `Salidas: ${st.antitrampaLog.salidas} / ${maxS}`
                : `Salidas: ${st.antitrampaLog.salidas}`;
            if (st.antitrampaLog.salidas > 0) el.classList.add('has-warn');
        };

        const registrarSalida = () => {
            if (!st.examenEnCurso || st.enviando) return;
            const ahora = Date.now();
            if (ahora - ultimaSalidaTs < 1400) return;
            ultimaSalidaTs = ahora;

            st.antitrampaLog.salidas++;
            if (st.antitrampaLog.eventos.length < 20) {
                st.antitrampaLog.eventos.push(new Date().toISOString());
            }
            actualizarBadgeSalidas();

            const maxS = Number(anti.max_salidas) || 0;
            if (maxS > 0 && st.antitrampaLog.salidas >= maxS) {
                st.antitrampaLog.enviado_por_salidas = true;
                detenerAntitrampa();
                enviarExamen(true);
                return;
            }

            if (!avisoAbierto) {
                avisoAbierto = true;
                const detalleLimite = maxS > 0
                    ? `Llevas ${st.antitrampaLog.salidas} de ${maxS} avisos permitidos. Al alcanzar el límite tu evaluación se enviará automáticamente.`
                    : `Esta salida quedó registrada para tu profesor (total: ${st.antitrampaLog.salidas}).`;
                mostrarDialogoEval({
                    modo: 'alert',
                    variante: 'gold',
                    icono: 'fa-shield-alt',
                    titulo: 'No salgas de la evaluación',
                    mensaje: `Se detectó que saliste de la pantalla del examen. ${detalleLimite}`,
                    confirmarTexto: 'Volver al examen'
                }).then(() => { avisoAbierto = false; });
            }
        };

        if (anti.detectar_salida) {
            const onVisibility = () => {
                if (document.hidden) registrarSalida();
            };
            const onBlur = () => {
                // Evitar falsos positivos si el foco se queda en nuestra ventana o modal propio
                setTimeout(() => {
                    if (document.hidden || !document.hasFocus()) registrarSalida();
                }, 120);
            };
            document.addEventListener('visibilitychange', onVisibility);
            window.addEventListener('blur', onBlur);
            cleanups.push(() => {
                document.removeEventListener('visibilitychange', onVisibility);
                window.removeEventListener('blur', onBlur);
            });
        }

        if (anti.bloquear_copiar) {
            const bloquearEvento = (ev) => {
                if (!st.examenEnCurso) return;
                ev.preventDefault();
                st.antitrampaLog.intentos_copia++;
            };
            const onKeyDown = (ev) => {
                if (!st.examenEnCurso) return;
                const k = (ev.key || '').toLowerCase();
                if ((ev.ctrlKey || ev.metaKey) && ['c', 'v', 'x', 'u', 'a'].includes(k)) {
                    ev.preventDefault();
                    st.antitrampaLog.intentos_copia++;
                }
            };
            document.addEventListener('copy', bloquearEvento);
            document.addEventListener('cut', bloquearEvento);
            document.addEventListener('paste', bloquearEvento);
            document.addEventListener('contextmenu', bloquearEvento);
            document.addEventListener('keydown', onKeyDown);
            cleanups.push(() => {
                document.removeEventListener('copy', bloquearEvento);
                document.removeEventListener('cut', bloquearEvento);
                document.removeEventListener('paste', bloquearEvento);
                document.removeEventListener('contextmenu', bloquearEvento);
                document.removeEventListener('keydown', onKeyDown);
            });
        }

        st.antitrampaCleanup = () => cleanups.forEach(fn => fn());
    }

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function detenerTimer() {
        if (st.timerInterval) {
            clearInterval(st.timerInterval);
            st.timerInterval = null;
        }
    }

    function formatearTiempo(seg) {
        const s = Math.max(0, Math.floor(seg));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function formatearFechaHora(iso) {
        if (!iso) return '';
        try {
            const d = new Date(iso);
            if (isNaN(d.getTime())) return iso;
            return d.toLocaleDateString('es-CO', {
                day: '2-digit', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch (e) {
            return iso;
        }
    }

    function examenAplicaAEstudiante(ex, est) {
        if (!ex || !est) return false;
        if (ex.estado !== 'publicado') return false;
        if (ex.tipo_asignacion === 'todos') return true;
        if (ex.tipo_asignacion === 'grupos') {
            const estGrps = Array.isArray(est.grupos) ? est.grupos : [];
            const destGrps = Array.isArray(ex.grupos_destino) ? ex.grupos_destino : [];
            return destGrps.some(gid => estGrps.includes(gid));
        }
        if (ex.tipo_asignacion === 'estudiantes') {
            const destEsts = Array.isArray(ex.estudiantes_destino) ? ex.estudiantes_destino : [];
            return destEsts.includes(est.id);
        }
        return false;
    }

    function guardarSesionLocal(est, recordar) {
        const payload = JSON.stringify({ id: est.id, documento: est.documento, pin: est.pin });
        try {
            sessionStorage.setItem(SESSION_KEY, payload);
            if (recordar) localStorage.setItem(SESSION_KEY, payload);
            else localStorage.removeItem(SESSION_KEY);
        } catch (e) {}
    }

    function cerrarSesionEstudiante() {
        detenerTimer();
        detenerAntitrampa();
        st.estudiante = null;
        st.examenEnCurso = null;
        st.resultadoRecienEnviado = null;
        st.detalleResultadoId = null;
        st.misRespuestas = [];
        try {
            sessionStorage.removeItem(SESSION_KEY);
            localStorage.removeItem(SESSION_KEY);
        } catch (e) {}
        render();
    }

    async function cargarDatosEstudiante() {
        if (!st.estudiante || !window.supabaseClient) return;
        try {
            const [rEst, rGrp, rEx, rRes] = await Promise.all([
                window.supabaseClient.from(T_ESTUDIANTES).select('*').eq('id', st.estudiante.id).limit(1),
                window.supabaseClient.from(T_GRUPOS).select('*').order('orden', { ascending: true }),
                window.supabaseClient.from(T_EXAMENES).select('*').order('creado_en', { ascending: false }),
                window.supabaseClient.from(T_RESPUESTAS).select('*').eq('estudiante_id', st.estudiante.id).order('enviado_en', { ascending: false })
            ]);

            if (!rEst.error && Array.isArray(rEst.data) && rEst.data.length > 0) {
                const freshEst = rEst.data[0];
                if (freshEst.activo === false) {
                    cerrarSesionEstudiante();
                    return;
                }
                st.estudiante = freshEst;
            }
            if (!rGrp.error && Array.isArray(rGrp.data)) st.grupos = rGrp.data;
            if (!rEx.error && Array.isArray(rEx.data)) st.examenes = rEx.data;
            if (!rRes.error && Array.isArray(rRes.data)) st.misRespuestas = rRes.data;
        } catch (err) {
            console.warn('⚠️ Error cargando datos del LMS estudiante:', err);
        }
        render();
    }

    async function intentarRestaurarSesion() {
        if (!window.supabaseClient) return;
        let raw = null;
        try {
            raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
        } catch (e) {}
        if (!raw) return;
        try {
            const saved = JSON.parse(raw);
            if (!saved || !saved.documento || !saved.pin) return;
            const { data, error } = await window.supabaseClient
                .from(T_ESTUDIANTES)
                .select('*')
                .eq('documento', saved.documento)
                .eq('pin', saved.pin)
                .eq('activo', true)
                .limit(1);
            if (!error && Array.isArray(data) && data.length > 0) {
                st.estudiante = data[0];
                await cargarDatosEstudiante();
            } else {
                try {
                    sessionStorage.removeItem(SESSION_KEY);
                    localStorage.removeItem(SESSION_KEY);
                } catch (e) {}
            }
        } catch (e) {}
    }

    async function iniciarSesionEstudiante(e) {
        if (e && e.preventDefault) e.preventDefault();
        const docIn = document.getElementById('gmLmsLoginDoc');
        const pinIn = document.getElementById('gmLmsLoginPin');
        const recChk = document.getElementById('gmLmsLoginRecordar');
        const errBox = document.getElementById('gmLmsLoginError');
        const btn = document.getElementById('gmLmsLoginBtn');

        const documento = (docIn ? docIn.value : '').trim().replace(/\s+/g, '');
        const pin = (pinIn ? pinIn.value : '').trim();

        const mostrarError = (txt) => {
            if (errBox) {
                errBox.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${txt}`;
                errBox.style.display = 'flex';
            }
        };

        if (!documento || !pin) {
            mostrarError('Ingresa tu número de documento y tu PIN de 4 dígitos.');
            return;
        }
        if (!window.supabaseClient) {
            mostrarError('No hay conexión con la nube en este momento. Recarga e inténtalo de nuevo.');
            return;
        }

        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando acceso...';
        }
        if (errBox) errBox.style.display = 'none';

        try {
            const { data, error } = await window.supabaseClient
                .from(T_ESTUDIANTES)
                .select('*')
                .eq('documento', documento)
                .limit(1);

            if (error) throw error;
            const est = Array.isArray(data) && data.length > 0 ? data[0] : null;

            if (!est || String(est.pin).trim() !== pin) {
                mostrarError('Documento o PIN incorrecto. Verifica tus datos con la directiva de Guías Mayores.');
                return;
            }
            if (est.activo === false) {
                mostrarError('Tu cuenta está pausada temporalmente. Comunícate con tu instructor.');
                return;
            }

            st.estudiante = est;
            guardarSesionLocal(est, Boolean(recChk && recChk.checked));
            if (!esPaginaIndependiente()) {
                window.location.href = STANDALONE_URL;
                return;
            }
            await cargarDatosEstudiante();
        } catch (err) {
            mostrarError('Error de conexión al validar tu acceso. Inténtalo nuevamente.');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Ingresar a mis Evaluaciones';
            }
        }
    }

    function obtenerIndicesCorrectos(p) {
        if (!p) return [];
        const maxLen = Array.isArray(p.opciones) ? p.opciones.length : undefined;
        const raw = Array.isArray(p.correcta) ? p.correcta : (p.correcta !== undefined && p.correcta !== null && p.correcta !== '' ? [p.correcta] : []);
        return Array.from(new Set(raw.map(Number).filter(n => !isNaN(n) && n >= 0 && (maxLen === undefined || n < maxLen)))).sort((a, b) => a - b);
    }

    function estaRespondida(v) {
        if (Array.isArray(v)) return v.length > 0;
        return v !== undefined && v !== null && String(v).trim() !== '';
    }

    function estaPendienteDeCalificacion(r) {
        return Boolean(r && (r.estado_revision === 'pendiente_revision' || r.requiere_revision === true));
    }

    function mostrarDialogoEval(opts = {}) {
        return new Promise((resolve) => {
            const {
                modo = 'confirm', // 'confirm' | 'alert' | 'prompt'
                variante = 'navy', // 'navy' | 'gold' | 'success' | 'danger'
                icono = 'fa-compass',
                titulo = 'Confirmación',
                mensaje = '',
                confirmarTexto = 'Aceptar',
                cancelarTexto = 'Cancelar',
                inputPlaceholder = '',
                inputMaxLength = 20
            } = opts;

            const prev = document.getElementById('gmEvalCustomDialog');
            if (prev) prev.remove();

            const overlay = document.createElement('div');
            overlay.id = 'gmEvalCustomDialog';
            overlay.className = 'gm-dialog-overlay';
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');
            overlay.setAttribute('aria-labelledby', 'gmDialogTitle');

            overlay.innerHTML = `
                <div class="gm-dialog-card is-${esc(variante)}">
                    <div class="gm-dialog-head">
                        <div class="gm-dialog-badge is-${esc(variante)}">
                            <i class="fas ${esc(icono)}"></i>
                        </div>
                        <span class="gm-dialog-kicker">Club de Guías Mayores</span>
                        <h3 id="gmDialogTitle" class="gm-dialog-title">${esc(titulo)}</h3>
                    </div>
                    <p class="gm-dialog-msg">${esc(mensaje)}</p>
                    ${modo === 'prompt' ? `
                        <div class="gm-dialog-input-wrap">
                            <input type="text" id="gmDialogInput" class="gm-dialog-input" maxlength="${Number(inputMaxLength) || 20}" placeholder="${esc(inputPlaceholder)}" autocomplete="off" />
                        </div>` : ''}
                    <div class="gm-dialog-actions ${modo === 'alert' ? 'is-single' : ''}">
                        ${modo !== 'alert' ? `<button type="button" id="gmDialogCancel" class="gm-dialog-btn gm-dialog-btn-cancel">${esc(cancelarTexto)}</button>` : ''}
                        <button type="button" id="gmDialogConfirm" class="gm-dialog-btn gm-dialog-btn-confirm is-${esc(variante)}">${esc(confirmarTexto)}</button>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);
            requestAnimationFrame(() => overlay.classList.add('open'));

            const inputEl = overlay.querySelector('#gmDialogInput');
            const btnConfirm = overlay.querySelector('#gmDialogConfirm');
            const btnCancel = overlay.querySelector('#gmDialogCancel');

            const cerrar = (valor) => {
                document.removeEventListener('keydown', onKey);
                overlay.classList.remove('open');
                setTimeout(() => overlay.remove(), 160);
                resolve(valor);
            };

            const onKey = (ev) => {
                if (ev.key === 'Escape') {
                    cerrar(modo === 'prompt' ? null : false);
                } else if (ev.key === 'Enter' && modo === 'prompt') {
                    ev.preventDefault();
                    cerrar(inputEl ? inputEl.value : '');
                }
            };
            document.addEventListener('keydown', onKey);

            overlay.addEventListener('click', (ev) => {
                if (ev.target === overlay) {
                    cerrar(modo === 'prompt' ? null : (modo === 'alert' ? true : false));
                }
            });

            btnConfirm?.addEventListener('click', () => {
                cerrar(modo === 'prompt' ? (inputEl ? inputEl.value : '') : true);
            });
            btnCancel?.addEventListener('click', () => {
                cerrar(modo === 'prompt' ? null : false);
            });

            setTimeout(() => {
                if (inputEl) inputEl.focus();
                else btnConfirm?.focus();
            }, 90);
        });
    }

    async function iniciarExamen(examenId) {
        const ex = st.examenes.find(x => x.id === examenId);
        if (!ex || !examenAplicaAEstudiante(ex, st.estudiante)) return;

        const intentosPrevios = st.misRespuestas.filter(r => r.examen_id === ex.id).length;
        if (Number(ex.intentos_max) > 0 && intentosPrevios >= Number(ex.intentos_max)) {
            await mostrarDialogoEval({
                modo: 'alert',
                variante: 'gold',
                icono: 'fa-check-double',
                titulo: 'Intentos completados',
                mensaje: 'Ya completaste el máximo de intentos permitidos para esta evaluación.',
                confirmarTexto: 'Entendido'
            });
            return;
        }

        if (ex.codigo_acceso && ex.codigo_acceso.trim() !== '') {
            const ingresado = await mostrarDialogoEval({
                modo: 'prompt',
                variante: 'navy',
                icono: 'fa-key',
                titulo: 'Código de acceso requerido',
                mensaje: 'Ingresa el código que te entregó tu instructor para comenzar esta evaluación.',
                inputPlaceholder: 'Escribe el código aquí...',
                confirmarTexto: 'Comenzar evaluación',
                cancelarTexto: 'Cancelar'
            });
            if (ingresado === null) return;
            if (ingresado.trim() !== ex.codigo_acceso.trim()) {
                await mostrarDialogoEval({
                    modo: 'alert',
                    variante: 'danger',
                    icono: 'fa-lock',
                    titulo: 'Código incorrecto',
                    mensaje: 'El código ingresado no coincide. Pídele el código actualizado a tu instructor.',
                    confirmarTexto: 'Entendido'
                });
                return;
            }
        }

        detenerTimer();
        detenerAntitrampa();
        st.examenEnCurso = ex;
        st.respuestasBorrador = {};
        st.inicioTs = Date.now();
        st.resultadoRecienEnviado = null;
        st.detalleResultadoId = null;

        // Preparar orden de preguntas y opciones según configuración antitrampa del examen
        const anti = (ex.antitrampa && typeof ex.antitrampa === 'object') ? ex.antitrampa : {};
        const pregsBase = Array.isArray(ex.preguntas) ? ex.preguntas : [];
        st.ordenPreguntas = anti.orden_aleatorio_preguntas ? mezclarCopia(pregsBase) : [...pregsBase];
        st.ordenOpcionesMap = {};
        pregsBase.forEach(p => {
            if (p.tipo === 'multiple' && Array.isArray(p.opciones)) {
                const items = p.opciones.map((texto, origIdx) => ({ origIdx, texto }));
                st.ordenOpcionesMap[p.id] = anti.orden_aleatorio_opciones ? mezclarCopia(items) : items;
            }
        });
        activarAntitrampa(ex);

        const durMin = Number(ex.duracion_min) || 0;
        if (durMin > 0) {
            st.segundosRestantes = durMin * 60;
            st.timerInterval = setInterval(() => {
                st.segundosRestantes--;
                const timerEl = document.getElementById('gmLmsTimerDisplay');
                if (timerEl) {
                    timerEl.textContent = formatearTiempo(st.segundosRestantes);
                    if (st.segundosRestantes <= 60) timerEl.classList.add('is-urgent');
                }
                if (st.segundosRestantes <= 0) {
                    detenerTimer();
                    enviarExamen(true);
                }
            }, 1000);
        } else {
            st.segundosRestantes = 0;
        }

        render();
        document.getElementById('seccion-lms-guias')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    async function enviarExamen(porTiempoAgotado = false) {
        if (st.enviando || !st.examenEnCurso || !st.estudiante || !window.supabaseClient) return;
        const ex = st.examenEnCurso;
        const pregs = Array.isArray(ex.preguntas) ? ex.preguntas : [];

        if (!porTiempoAgotado) {
            const sinResponder = pregs.filter(p => !estaRespondida(st.respuestasBorrador[p.id])).length;

            const msg = sinResponder > 0
                ? `Tienes ${sinResponder} pregunta${sinResponder === 1 ? '' : 's'} sin responder. ¿Deseas enviar tu evaluación de todas formas?`
                : 'Una vez enviada no podrás modificar tus respuestas. ¿Confirmas el envío ahora?';
            const okEnviar = await mostrarDialogoEval({
                modo: 'confirm',
                variante: sinResponder > 0 ? 'gold' : 'success',
                icono: sinResponder > 0 ? 'fa-exclamation-circle' : 'fa-paper-plane',
                titulo: sinResponder > 0 ? 'Preguntas sin responder' : '¿Enviar tus respuestas?',
                mensaje: msg,
                confirmarTexto: 'Sí, enviar ahora',
                cancelarTexto: 'Seguir revisando'
            });
            if (!okEnviar) return;
        }

        st.enviando = true;
        detenerTimer();
        detenerAntitrampa();
        const btn = document.getElementById('gmLmsBtnEnviarExamen');
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando y calificando...';
        }

        try {
            let puntosObtenidos = 0;
            let puntosTotales = 0;
            let tieneAbiertas = false;
            const califPreguntas = {};

            pregs.forEach(p => {
                const pts = Number(p.puntos) || 10;
                puntosTotales += pts;
                const resp = st.respuestasBorrador[p.id];

                if (p.tipo === 'multiple') {
                    const esperadas = obtenerIndicesCorrectos(p);
                    const elegidas = Array.isArray(resp)
                        ? Array.from(new Set(resp.map(Number).filter(n => !isNaN(n)))).sort((a, b) => a - b)
                        : (resp !== undefined && resp !== null && resp !== '' ? [Number(resp)] : []);
                    const esOk = esperadas.length > 0
                        && elegidas.length === esperadas.length
                        && esperadas.every((v, i) => v === elegidas[i]);
                    const ganado = esOk ? pts : 0;
                    puntosObtenidos += ganado;
                    califPreguntas[p.id] = { puntos: ganado, max: pts, auto: true, correcta: esOk };
                } else if (p.tipo === 'vf') {
                    const esOk = String(resp || '') === String(p.correcta || '');
                    const ganado = esOk ? pts : 0;
                    puntosObtenidos += ganado;
                    califPreguntas[p.id] = { puntos: ganado, max: pts, auto: true, correcta: esOk };
                } else {
                    tieneAbiertas = true;
                    califPreguntas[p.id] = { puntos: 0, max: pts, auto: false, pendiente: true };
                }
            });

            const porcentaje = puntosTotales > 0 ? Math.round((puntosObtenidos / puntosTotales) * 1000) / 10 : 0;
            const notaMin = Number(ex.nota_minima) || 70;
            const requiereRevisionProfe = tieneAbiertas || ex.mostrar_respuestas === false;
            const aprobado = !requiereRevisionProfe && porcentaje >= notaMin;
            const intentosPrevios = st.misRespuestas.filter(r => r.examen_id === ex.id).length;
            const duracionSeg = Math.max(1, Math.round((Date.now() - st.inicioTs) / 1000));

            const payload = {
                id: 'res_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                examen_id: ex.id,
                estudiante_id: st.estudiante.id,
                estudiante_nombre: st.estudiante.nombre,
                estudiante_documento: st.estudiante.documento,
                intento: intentosPrevios + 1,
                respuestas: st.respuestasBorrador,
                calificacion_preguntas: califPreguntas,
                puntos_obtenidos: puntosObtenidos,
                puntos_totales: puntosTotales,
                porcentaje,
                aprobado,
                requiere_revision: requiereRevisionProfe,
                estado_revision: requiereRevisionProfe ? 'pendiente_revision' : 'calificado',
                comentario_instructor: '',
                antitrampa: {
                    salidas: st.antitrampaLog.salidas || 0,
                    intentos_copia: st.antitrampaLog.intentos_copia || 0,
                    enviado_por_salidas: Boolean(st.antitrampaLog.enviado_por_salidas),
                    eventos: Array.isArray(st.antitrampaLog.eventos) ? st.antitrampaLog.eventos : []
                },
                duracion_seg: duracionSeg,
                enviado_en: new Date().toISOString()
            };

            const { error } = await window.supabaseClient
                .from(T_RESPUESTAS)
                .insert([payload]);
            if (error) throw error;

            st.examenEnCurso = null;
            st.respuestasBorrador = {};
            st.resultadoRecienEnviado = payload;
            st.tab = 'resultados';
            await cargarDatosEstudiante();
            document.getElementById('seccion-lms-guias')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (err) {
            await mostrarDialogoEval({
                modo: 'alert',
                variante: 'danger',
                icono: 'fa-wifi',
                titulo: 'No se pudo enviar',
                mensaje: err.message || 'Verifica tu conexión a internet e inténtalo de nuevo.',
                confirmarTexto: 'Entendido'
            });
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar Examen';
            }
        } finally {
            st.enviando = false;
        }
    }

    // ==================== RENDERIZADO ====================
    function render() {
        const root = document.getElementById('gmLmsPortalRoot');
        if (!root) return;

        if (!st.estudiante) {
            renderLogin(root);
            return;
        }
        if (st.examenEnCurso) {
            renderExamenEnCurso(root);
            return;
        }
        renderDashboardEstudiante(root);
    }

    function renderLogin(root) {
        root.innerHTML = `
            <div class="gm-lms-login-card">
                <div class="gm-lms-login-icon">
                    <img src="${LOGO_GUIAS_URL}" alt="Logo Guías Mayores" />
                </div>
                <h3>Evaluaciones · Guías Mayores</h3>
                <p>Escribe tu número de documento y el PIN de 4 dígitos que te entregó la directiva para ver tus exámenes y tus calificaciones personales.</p>
                <form id="gmLmsLoginForm" class="gm-lms-login-form" autocomplete="off">
                    <div class="gm-lms-field">
                        <label for="gmLmsLoginDoc"><i class="fas fa-id-card"></i> Número de documento</label>
                        <input type="text" id="gmLmsLoginDoc" inputmode="numeric" placeholder="Ej: 1002345678" required />
                    </div>
                    <div class="gm-lms-field">
                        <label for="gmLmsLoginPin"><i class="fas fa-key"></i> PIN de acceso (4 dígitos)</label>
                        <input type="password" id="gmLmsLoginPin" inputmode="numeric" maxlength="8" placeholder="••••" required />
                    </div>
                    <label class="gm-lms-remember">
                        <input type="checkbox" id="gmLmsLoginRecordar" checked />
                        <span>Mantener mi sesión abierta en este celular</span>
                    </label>
                    <div id="gmLmsLoginError" class="gm-lms-error" style="display:none;" role="alert"></div>
                    <button type="submit" id="gmLmsLoginBtn" class="gm-lms-btn-primary">
                        <i class="fas fa-sign-in-alt"></i> Ingresar a Mis Evaluaciones
                    </button>
                </form>
                <div class="gm-lms-login-note">
                    <i class="fas fa-shield-alt"></i> Solo verás los exámenes asignados a tu grupo y tus resultados personales.
                </div>
            </div>`;
        document.getElementById('gmLmsLoginForm')?.addEventListener('submit', iniciarSesionEstudiante);
    }

    function normalizarCarpeta(val) {
        const s = String(val || '').trim();
        return s || 'General';
    }

    function renderDashboardEstudiante(root) {
        const est = st.estudiante;
        const grpMap = new Map(st.grupos.map(g => [g.id, g]));
        const estGrps = Array.isArray(est.grupos) ? est.grupos : [];
        const badgesGrps = estGrps.length > 0
            ? estGrps.map(gid => {
                const g = grpMap.get(gid);
                return `<span class="gm-lms-grp-pill">${esc(g ? g.nombre : gid)}</span>`;
            }).join('')
            : '<span class="gm-lms-grp-pill">Miembro del Club</span>';

        const misExamenes = st.examenes.filter(ex => examenAplicaAEstudiante(ex, est));
        const carpetasEx = Array.from(new Set(misExamenes.map(ex => normalizarCarpeta(ex.carpeta)))).sort((a, b) => a.localeCompare(b, 'es'));
        if (st.filtroCarpeta !== 'todas' && !carpetasEx.some(c => c.toLowerCase() === st.filtroCarpeta.toLowerCase())) {
            st.filtroCarpeta = 'todas';
        }
        const examenesVisibles = st.filtroCarpeta === 'todas'
            ? misExamenes
            : misExamenes.filter(ex => normalizarCarpeta(ex.carpeta).toLowerCase() === st.filtroCarpeta.toLowerCase());

        let tabHtml = '';
        if (st.tab === 'examenes') {
            if (misExamenes.length === 0) {
                tabHtml = `
                    <div class="gm-lms-empty">
                        <i class="fas fa-clipboard-check"></i>
                        <h4>No tienes exámenes pendientes</h4>
                        <p>Cuando tu instructor publique una evaluación para tu grupo, aparecerá aquí automáticamente.</p>
                    </div>`;
            } else {
                const barraCarpetas = carpetasEx.length > 1
                    ? `<div class="gm-lms-folder-bar" role="tablist" aria-label="Filtrar exámenes por carpeta">
                            <button type="button" class="gm-lms-folder-chip ${st.filtroCarpeta === 'todas' ? 'active' : ''}" data-stu-folder="todas">Todas (${misExamenes.length})</button>
                            ${carpetasEx.map(c => {
                                const cnt = misExamenes.filter(ex => normalizarCarpeta(ex.carpeta).toLowerCase() === c.toLowerCase()).length;
                                const isAct = st.filtroCarpeta.toLowerCase() === c.toLowerCase();
                                return `<button type="button" class="gm-lms-folder-chip ${isAct ? 'active' : ''}" data-stu-folder="${esc(c)}"><i class="fas fa-folder"></i> ${esc(c)} (${cnt})</button>`;
                            }).join('')}
                       </div>`
                    : '';

                tabHtml = barraCarpetas + `<div class="gm-lms-exams-grid">` + examenesVisibles.map(ex => {
                    const pregs = Array.isArray(ex.preguntas) ? ex.preguntas : [];
                    const pts = pregs.reduce((a, p) => a + (Number(p.puntos) || 0), 0);
                    const entregasEx = st.misRespuestas.filter(r => r.examen_id === ex.id);
                    const usados = entregasEx.length;
                    const maxInt = Number(ex.intentos_max) || 0;
                    const agotado = maxInt > 0 && usados >= maxInt;
                    const entregasPublicadas = entregasEx.filter(r => !estaPendienteDeCalificacion(r));
                    const mejorNota = entregasPublicadas.length > 0 ? Math.max(...entregasPublicadas.map(r => Number(r.porcentaje) || 0)) : null;
                    const tienePendiente = entregasEx.some(r => estaPendienteDeCalificacion(r));
                    const carpetaEx = normalizarCarpeta(ex.carpeta);

                    return `
                        <article class="gm-lms-exam-card">
                            <div class="gm-lms-exam-top">
                                <span class="gm-lms-badge-open"><i class="fas fa-circle"></i> Disponible</span>
                                <span class="gm-lms-badge-folder"><i class="fas fa-folder"></i> ${esc(carpetaEx)}</span>
                                ${ex.codigo_acceso ? '<span class="gm-lms-badge-lock"><i class="fas fa-lock"></i> Requiere código</span>' : ''}
                            </div>
                            <h4 class="gm-lms-exam-title">${esc(ex.titulo)}</h4>
                            ${ex.descripcion ? `<p class="gm-lms-exam-desc">${esc(ex.descripcion)}</p>` : ''}
                            <div class="gm-lms-exam-meta">
                                <span><i class="fas fa-list-ol"></i> ${pregs.length} preguntas (${pts} pts)</span>
                                <span><i class="fas fa-stopwatch"></i> ${Number(ex.duracion_min) > 0 ? ex.duracion_min + ' min' : 'Sin límite'}</span>
                                <span><i class="fas fa-award"></i> Aprueba con ${esc(ex.nota_minima)}%</span>
                                <span><i class="fas fa-redo"></i> Intentos: ${usados} / ${maxInt === 0 ? '∞' : maxInt}</span>
                            </div>
                            ${mejorNota !== null
                                ? `<div class="gm-lms-best-score">Tu mejor calificación: <strong>${mejorNota}%</strong></div>`
                                : (tienePendiente ? `<div class="gm-lms-best-score is-pending"><i class="fas fa-hourglass-half"></i> Entregada · <strong>Pendiente de calificación del profesor</strong></div>` : '')}
                            <div class="gm-lms-exam-actions">
                                ${agotado
                                    ? `<button type="button" class="gm-lms-btn-done" data-ver-mis-res><i class="fas fa-check-circle"></i> Completado · Ver resultado</button>`
                                    : `<button type="button" class="gm-lms-btn-start" data-start-exam="${esc(ex.id)}"><i class="fas fa-play"></i> ${usados > 0 ? 'Presentar nuevo intento' : 'Comenzar Examen'}</button>`}
                            </div>
                        </article>`;
                }).join('') + `</div>`;
            }
        } else {
            // TAB MIS RESULTADOS
            const exMap = new Map(st.examenes.map(x => [x.id, x]));
            let bannerNuevo = '';
            if (st.resultadoRecienEnviado) {
                const r = st.resultadoRecienEnviado;
                const motivoAuto = r.antitrampa && r.antitrampa.enviado_por_salidas
                    ? ' <em>(Enviada automáticamente por superar el límite de salidas de pantalla.)</em>'
                    : '';
                bannerNuevo = estaPendienteDeCalificacion(r)
                    ? `<div class="gm-lms-submit-banner is-review"><i class="fas fa-clock"></i> <div><strong>¡Evaluación enviada con éxito!</strong> Tu calificación quedará visible aquí en cuanto tu profesor revise y publique tu nota definitiva.${motivoAuto}</div></div>`
                    : `<div class="gm-lms-submit-banner ${r.aprobado ? 'is-pass' : 'is-fail'}"><i class="fas ${r.aprobado ? 'fa-trophy' : 'fa-info-circle'}"></i> <div><strong>¡Evaluación calificada!</strong> Obtuviste <strong>${r.porcentaje}%</strong> (${r.puntos_obtenidos} / ${r.puntos_totales} pts) · <strong>${r.aprobado ? '¡APROBADO!' : 'No aprobado aún'}</strong>${motivoAuto}</div></div>`;
            }

            if (st.misRespuestas.length === 0) {
                tabHtml = bannerNuevo + `
                    <div class="gm-lms-empty">
                        <i class="fas fa-trophy"></i>
                        <h4>Aún no has presentado exámenes</h4>
                        <p>Cuando entregues tu primera evaluación podrás consultar aquí tu calificación y los comentarios de tu instructor.</p>
                    </div>`;
            } else {
                tabHtml = bannerNuevo + `<div class="gm-lms-results-list">` + st.misRespuestas.map(r => {
                    const ex = exMap.get(r.examen_id);
                    const pendiente = estaPendienteDeCalificacion(r);
                    const abierto = !pendiente && st.detalleResultadoId === r.id;
                    const badgeEst = pendiente
                        ? '<span class="gm-lms-res-badge is-pending"><i class="fas fa-hourglass-half"></i> Pendiente de calificación del profesor</span>'
                        : (r.aprobado
                            ? '<span class="gm-lms-res-badge is-pass"><i class="fas fa-check-circle"></i> Aprobado</span>'
                            : '<span class="gm-lms-res-badge is-fail"><i class="fas fa-times-circle"></i> No aprobado</span>');

                    let detalleHtml = '';
                    if (abierto && ex) {
                        const pregs = Array.isArray(ex.preguntas) ? ex.preguntas : [];
                        const resps = r.respuestas || {};
                        const califs = r.calificacion_preguntas || {};
                        detalleHtml = `
                            <div class="gm-lms-res-detail">
                                ${pregs.map((p, i) => {
                                    const val = resps[p.id];
                                    const c = califs[p.id] || {};
                                    let respTxt = 'Sin respuesta';
                                    if (p.tipo === 'multiple' && val !== undefined && Array.isArray(p.opciones)) {
                                        const arrVal = Array.isArray(val) ? val : [val];
                                        const txts = arrVal.map(idxV => p.opciones[Number(idxV)]).filter(Boolean);
                                        respTxt = txts.length > 0 ? txts.join(', ') : 'Sin respuesta';
                                    } else if (val !== undefined && String(val).trim() !== '') {
                                        respTxt = String(val);
                                    }
                                    let corrTxt = '';
                                    if (p.tipo === 'multiple' && Array.isArray(p.opciones)) {
                                        corrTxt = obtenerIndicesCorrectos(p).map(ci => p.opciones[ci]).filter(Boolean).join(', ');
                                    } else if (p.tipo === 'vf') {
                                        corrTxt = p.correcta || '';
                                    }
                                    return `
                                        <div class="gm-lms-res-q">
                                            <div class="gm-lms-res-q-head">
                                                <strong>${i + 1}. ${esc(p.enunciado)}</strong>
                                                <span>${c.pendiente ? 'Pendiente' : `${c.puntos ?? 0} / ${c.max ?? p.puntos} pts`}</span>
                                            </div>
                                            <div class="gm-lms-res-q-ans">Tu respuesta: <strong>${esc(respTxt)}</strong></div>
                                            ${corrTxt && !c.correcta ? `<div class="gm-lms-res-q-corr">Respuesta correcta: <strong>${esc(corrTxt)}</strong></div>` : ''}
                                        </div>`;
                                }).join('')}
                            </div>`;
                    }

                    return `
                        <div class="gm-lms-res-card">
                            <div class="gm-lms-res-head">
                                <div>
                                    ${ex ? `<span class="gm-lms-badge-folder" style="margin-bottom:0.3rem;display:inline-flex;"><i class="fas fa-folder"></i> ${esc(normalizarCarpeta(ex.carpeta))}</span>` : ''}
                                    <div class="gm-lms-res-title">${esc(ex ? ex.titulo : 'Evaluación')} <small>· Intento #${r.intento || 1}</small></div>
                                    <div class="gm-lms-res-date"><i class="far fa-calendar-alt"></i> ${esc(formatearFechaHora(r.enviado_en))}</div>
                                </div>
                                ${pendiente
                                    ? `<div class="gm-lms-res-pending-box">
                                            <span class="gm-lms-res-pending-title"><i class="fas fa-user-clock"></i> Por calificar</span>
                                            <span class="gm-lms-res-pending-sub">A espera del profesor</span>
                                       </div>`
                                    : `<div class="gm-lms-res-score-box">
                                            <div class="gm-lms-res-pct">${r.porcentaje}%</div>
                                            <div class="gm-lms-res-pts">${r.puntos_obtenidos} / ${r.puntos_totales} pts</div>
                                       </div>`}
                            </div>
                            <div class="gm-lms-res-foot">
                                ${badgeEst}
                                ${!pendiente && ex
                                    ? `<button type="button" class="gm-lms-btn-detail" data-toggle-detail="${esc(r.id)}">${abierto ? 'Ocultar detalle ▲' : 'Ver detalle ▼'}</button>`
                                    : ''}
                            </div>
                            ${!pendiente && r.comentario_instructor ? `<div class="gm-lms-res-comment"><i class="fas fa-comment-dots"></i> <strong>Comentario del instructor:</strong> ${esc(r.comentario_instructor)}</div>` : ''}
                            ${detalleHtml}
                        </div>`;
                }).join('') + `</div>`;
            }
        }

        root.innerHTML = `
            <div class="gm-lms-user-bar">
                <div class="gm-lms-user-info">
                    <div class="gm-lms-avatar"><i class="fas fa-user-check"></i></div>
                    <div>
                        <div class="gm-lms-user-name">${esc(est.nombre)}</div>
                        <div class="gm-lms-user-grps">${badgesGrps}</div>
                    </div>
                </div>
                <div class="gm-lms-user-actions">
                    <button type="button" id="gmLmsBtnRefresh" class="gm-lms-btn-ghost" title="Actualizar"><i class="fas fa-sync-alt"></i></button>
                    <button type="button" id="gmLmsBtnLogout" class="gm-lms-btn-logout"><i class="fas fa-sign-out-alt"></i> Salir</button>
                </div>
            </div>

            <div class="gm-lms-tabs">
                <button type="button" class="gm-lms-tab ${st.tab === 'examenes' ? 'active' : ''}" data-stu-tab="examenes">
                    <i class="fas fa-file-alt"></i> Mis Exámenes <span>${misExamenes.length}</span>
                </button>
                <button type="button" class="gm-lms-tab ${st.tab === 'resultados' ? 'active' : ''}" data-stu-tab="resultados">
                    <i class="fas fa-trophy"></i> Mis Calificaciones <span>${st.misRespuestas.length}</span>
                </button>
            </div>

            <div class="gm-lms-content">${tabHtml}</div>
        `;

        document.getElementById('gmLmsBtnLogout')?.addEventListener('click', cerrarSesionEstudiante);
        document.getElementById('gmLmsBtnRefresh')?.addEventListener('click', cargarDatosEstudiante);
        root.querySelectorAll('[data-stu-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                st.tab = btn.getAttribute('data-stu-tab');
                st.resultadoRecienEnviado = null;
                render();
            });
        });
        root.querySelectorAll('[data-stu-folder]').forEach(btn => {
            btn.addEventListener('click', () => {
                st.filtroCarpeta = btn.getAttribute('data-stu-folder') || 'todas';
                render();
            });
        });
        root.querySelectorAll('[data-start-exam]').forEach(btn => {
            btn.addEventListener('click', () => iniciarExamen(btn.getAttribute('data-start-exam')));
        });
        root.querySelectorAll('[data-ver-mis-res]').forEach(btn => {
            btn.addEventListener('click', () => { st.tab = 'resultados'; render(); });
        });
        root.querySelectorAll('[data-toggle-detail]').forEach(btn => {
            btn.addEventListener('click', () => {
                const rid = btn.getAttribute('data-toggle-detail');
                st.detalleResultadoId = st.detalleResultadoId === rid ? null : rid;
                render();
            });
        });
    }

    function renderExamenEnCurso(root) {
        const ex = st.examenEnCurso;
        const pregs = Array.isArray(st.ordenPreguntas) && st.ordenPreguntas.length > 0
            ? st.ordenPreguntas
            : (Array.isArray(ex.preguntas) ? ex.preguntas : []);
        const anti = (ex.antitrampa && typeof ex.antitrampa === 'object') ? ex.antitrampa : {};
        const haySupervision = Boolean(anti.detectar_salida || anti.bloquear_copiar);
        const maxSalidas = Number(anti.max_salidas) || 0;
        const letras = ['A', 'B', 'C', 'D', 'E', 'F'];

        const respondidas = pregs.filter(p => estaRespondida(st.respuestasBorrador[p.id])).length;

        root.innerHTML = `
            <div class="gm-lms-runner ${anti.bloquear_copiar ? 'gm-no-copy' : ''}">
                <div class="gm-lms-runner-bar">
                    <div>
                        <div class="gm-lms-runner-kicker">Evaluación en curso</div>
                        <h3 class="gm-lms-runner-title">${esc(ex.titulo)}</h3>
                    </div>
                    <div class="gm-lms-runner-status">
                        <span id="gmLmsProgressLabel" class="gm-lms-progress-pill">${respondidas} / ${pregs.length} respondidas</span>
                        ${anti.detectar_salida
                            ? `<span id="gmLmsAntiSalidasLabel" class="gm-lms-anti-pill ${st.antitrampaLog.salidas > 0 ? 'has-warn' : ''}">${maxSalidas > 0 ? `Salidas: ${st.antitrampaLog.salidas} / ${maxSalidas}` : `Salidas: ${st.antitrampaLog.salidas}`}</span>`
                            : ''}
                        ${Number(ex.duracion_min) > 0
                            ? `<span id="gmLmsTimerDisplay" class="gm-lms-timer-pill"><i class="fas fa-clock"></i> ${formatearTiempo(st.segundosRestantes)}</span>`
                            : ''}
                    </div>
                </div>

                ${haySupervision ? `
                    <div class="gm-lms-anti-bar">
                        <i class="fas fa-shield-alt"></i>
                        <span>
                            <strong>Evaluación supervisada:</strong>
                            ${anti.detectar_salida ? 'mantente en esta pantalla sin cambiar de pestaña' : ''}${anti.detectar_salida && anti.bloquear_copiar ? ' y ' : ''}${anti.bloquear_copiar ? 'no intentes copiar ni pegar texto' : ''}.
                        </span>
                    </div>` : ''}

                ${ex.descripcion ? `<div class="gm-lms-runner-desc">${esc(ex.descripcion)}</div>` : ''}

                <div class="gm-lms-questions-wrap">
                    ${pregs.map((p, idx) => {
                        const val = st.respuestasBorrador[p.id];
                        let bodyQ = '';
                        if (p.tipo === 'multiple') {
                            const opcionesRender = Array.isArray(st.ordenOpcionesMap[p.id])
                                ? st.ordenOpcionesMap[p.id]
                                : (p.opciones || []).map((texto, origIdx) => ({ origIdx, texto }));
                            const corrIdxs = obtenerIndicesCorrectos(p);
                            const esVarias = corrIdxs.length > 1;
                            const valArr = Array.isArray(val) ? val.map(Number) : (val !== undefined && val !== null && val !== '' ? [Number(val)] : []);
                            const hintVarias = esVarias
                                ? `<div class="gm-lms-multi-hint"><i class="fas fa-check-square"></i> Selecciona varias respuestas correctas (${corrIdxs.length})</div>`
                                : '';
                            bodyQ = hintVarias + `<div class="gm-lms-options">` + opcionesRender.map((item, visIdx) => {
                                const isSel = valArr.includes(item.origIdx);
                                return `
                                <label class="gm-lms-opt-card ${isSel ? 'selected' : ''}">
                                    <input type="${esVarias ? 'checkbox' : 'radio'}" name="gmStuQ_${esc(p.id)}" value="${item.origIdx}" data-q-id="${esc(p.id)}" data-q-type="${esVarias ? 'multiple_varias' : 'multiple'}" ${isSel ? 'checked' : ''} />
                                    <span class="gm-lms-opt-letter">${letras[visIdx] || (visIdx + 1)}</span>
                                    <span class="gm-lms-opt-text">${esc(item.texto)}</span>
                                </label>`;
                            }).join('') + `</div>`;
                        } else if (p.tipo === 'vf') {
                            bodyQ = `<div class="gm-lms-options gm-lms-options-vf">` + ['Verdadero', 'Falso'].map(op => `
                                <label class="gm-lms-opt-card ${val === op ? 'selected' : ''}">
                                    <input type="radio" name="gmStuQ_${esc(p.id)}" value="${op}" data-q-id="${esc(p.id)}" data-q-type="vf" ${val === op ? 'checked' : ''} />
                                    <span class="gm-lms-opt-text">${op}</span>
                                </label>`).join('') + `</div>`;
                        } else {
                            bodyQ = `<textarea class="gm-lms-open-input" rows="4" data-q-id="${esc(p.id)}" data-q-type="abierta" placeholder="Escribe tu respuesta aquí...">${esc(val || '')}</textarea>`;
                        }

                        return `
                            <div class="gm-lms-q-box">
                                <div class="gm-lms-q-head">
                                    <span class="gm-lms-q-num">Pregunta ${idx + 1}</span>
                                    <span class="gm-lms-q-pts">${esc(p.puntos)} pts</span>
                                </div>
                                <div class="gm-lms-q-text">${esc(p.enunciado)}</div>
                                ${bodyQ}
                            </div>`;
                    }).join('')}
                </div>

                <div class="gm-lms-runner-footer">
                    <button type="button" id="gmLmsBtnCancelarExamen" class="gm-lms-btn-cancel">
                        <i class="fas fa-arrow-left"></i> Salir sin enviar
                    </button>
                    <button type="button" id="gmLmsBtnEnviarExamen" class="gm-lms-btn-submit">
                        <i class="fas fa-paper-plane"></i> Enviar Examen
                    </button>
                </div>
            </div>`;

        const actualizarContador = () => {
            const c = pregs.filter(p => estaRespondida(st.respuestasBorrador[p.id])).length;
            const el = document.getElementById('gmLmsProgressLabel');
            if (el) el.textContent = `${c} / ${pregs.length} respondidas`;
        };

        root.querySelectorAll('input[data-q-id]').forEach(inp => {
            inp.addEventListener('change', () => {
                const qid = inp.getAttribute('data-q-id');
                const qtype = inp.getAttribute('data-q-type');
                const wrap = inp.closest('.gm-lms-options');
                if (qtype === 'multiple_varias') {
                    const checked = wrap
                        ? Array.from(wrap.querySelectorAll('input[type="checkbox"]:checked')).map(c => Number(c.value)).sort((a, b) => a - b)
                        : [];
                    if (checked.length > 0) st.respuestasBorrador[qid] = checked;
                    else delete st.respuestasBorrador[qid];
                    if (wrap) {
                        wrap.querySelectorAll('.gm-lms-opt-card').forEach(card => {
                            const chk = card.querySelector('input[type="checkbox"]');
                            card.classList.toggle('selected', Boolean(chk && chk.checked));
                        });
                    }
                } else {
                    st.respuestasBorrador[qid] = qtype === 'multiple' ? Number(inp.value) : inp.value;
                    if (wrap) {
                        wrap.querySelectorAll('.gm-lms-opt-card').forEach(c => c.classList.remove('selected'));
                        inp.closest('.gm-lms-opt-card')?.classList.add('selected');
                    }
                }
                actualizarContador();
            });
        });

        root.querySelectorAll('textarea[data-q-id]').forEach(ta => {
            ta.addEventListener('input', () => {
                st.respuestasBorrador[ta.getAttribute('data-q-id')] = ta.value;
                actualizarContador();
            });
        });

        document.getElementById('gmLmsBtnCancelarExamen')?.addEventListener('click', async () => {
            const okSalir = await mostrarDialogoEval({
                modo: 'confirm',
                variante: 'danger',
                icono: 'fa-sign-out-alt',
                titulo: '¿Salir sin enviar?',
                mensaje: 'Si sales ahora, perderás las respuestas que llevas escritas en este intento.',
                confirmarTexto: 'Sí, salir',
                cancelarTexto: 'Continuar examen'
            });
            if (okSalir) {
                detenerTimer();
                detenerAntitrampa();
                st.examenEnCurso = null;
                st.respuestasBorrador = {};
                render();
            }
        });
        document.getElementById('gmLmsBtnEnviarExamen')?.addEventListener('click', () => enviarExamen(false));
    }

    function abrirModalIngresoEvaluaciones() {
        if (tieneSesionGuardada()) {
            window.location.href = STANDALONE_URL;
            return;
        }
        let modal = document.getElementById('gmEvalLoginModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'gmEvalLoginModal';
            modal.className = 'gm-eval-modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-label', 'Ingreso a Evaluaciones de Guías Mayores');
            modal.innerHTML = `
                <div class="gm-eval-modal-dialog">
                    <button type="button" class="gm-eval-modal-close" id="gmEvalModalClose" aria-label="Cerrar">&times;</button>
                    <div id="gmEvalModalBody"></div>
                </div>`;
            document.body.appendChild(modal);

            modal.addEventListener('click', (e) => {
                if (e.target === modal) cerrarModalIngresoEvaluaciones();
            });
            document.getElementById('gmEvalModalClose')?.addEventListener('click', cerrarModalIngresoEvaluaciones);
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('open')) {
                    cerrarModalIngresoEvaluaciones();
                }
            });
        }
        const body = document.getElementById('gmEvalModalBody');
        if (body) renderLogin(body);
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        setTimeout(() => document.getElementById('gmLmsLoginDoc')?.focus(), 180);
    }

    function cerrarModalIngresoEvaluaciones() {
        const modal = document.getElementById('gmEvalLoginModal');
        if (!modal) return;
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function initLmsPortal() {
        if (esPaginaIndependiente()) {
            render();
            intentarRestaurarSesion();
            return;
        }
        const btnAbrir = document.getElementById('btnAbrirModalEvalGuias');
        if (btnAbrir && !btnAbrir.dataset.evalBound) {
            btnAbrir.dataset.evalBound = '1';
            btnAbrir.addEventListener('click', abrirModalIngresoEvaluaciones);
        }
    }

    window.GuiasLMS = {
        recargar: cargarDatosEstudiante,
        abrirIngreso: abrirModalIngresoEvaluaciones,
        cerrarIngreso: cerrarModalIngresoEvaluaciones
    };
    window.abrirIngresoEvaluacionesGuias = abrirModalIngresoEvaluaciones;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(initLmsPortal, 180));
    } else {
        setTimeout(initLmsPortal, 180);
    }
})();
