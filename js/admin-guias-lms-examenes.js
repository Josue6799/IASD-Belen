/* ==========================================================================
   PANEL ADMINISTRATIVO LMS · MÓDULO 3: CREADOR Y GESTOR DE EXÁMENES
   Conectado directamente a public.gm_lms_examenes en Supabase
   ========================================================================== */
(function () {
    let draft = null;
    let editandoId = null;
    let guardando = false;

    const CARPETAS_BASE = ['General', 'El Camino a Cristo', 'Especialidades', 'Historia y Doctrina', 'Investidura'];

    function normalizarCarpeta(val) {
        const s = String(val || '').trim();
        return s || 'General';
    }

    function obtenerCarpetasDisponibles(examenes, actual) {
        const mapa = new Map();
        CARPETAS_BASE.forEach(c => mapa.set(c.toLowerCase(), c));
        (Array.isArray(examenes) ? examenes : []).forEach(ex => {
            const c = normalizarCarpeta(ex?.carpeta);
            if (!mapa.has(c.toLowerCase())) mapa.set(c.toLowerCase(), c);
        });
        const act = normalizarCarpeta(actual);
        if (!mapa.has(act.toLowerCase())) mapa.set(act.toLowerCase(), act);
        return Array.from(mapa.values());
    }

    function obtenerIndicesCorrectos(correcta, maxLen) {
        const raw = Array.isArray(correcta) ? correcta : (correcta !== undefined && correcta !== null && correcta !== '' ? [correcta] : []);
        const nums = raw.map(Number).filter(n => !isNaN(n) && n >= 0 && (maxLen === undefined || n < maxLen));
        return Array.from(new Set(nums)).sort((a, b) => a - b);
    }

    function crearDraftVacio(grupos) {
        const primerGrupo = Array.isArray(grupos) && grupos.length > 0 ? [grupos[0].id] : [];
        return {
            titulo: '',
            carpeta: 'General',
            descripcion: '',
            tipo_asignacion: primerGrupo.length > 0 ? 'grupos' : 'todos',
            grupos_destino: primerGrupo,
            estudiantes_destino: [],
            nota_minima: 70,
            intentos_max: 1,
            duracion_min: 0,
            codigo_acceso: '',
            mostrar_respuestas: true,
            antitrampa: {
                detectar_salida: false,
                max_salidas: 3,
                bloquear_copiar: false,
                orden_aleatorio_preguntas: false,
                orden_aleatorio_opciones: false
            },
            estado: 'publicado',
            preguntas: [
                {
                    id: 'p_' + Date.now() + '_1',
                    tipo: 'multiple',
                    enunciado: '',
                    opciones: ['', '', '', ''],
                    correcta: 0,
                    puntos: 10
                }
            ]
        };
    }

    function clonarParaEditar(ex) {
        return {
            titulo: ex.titulo || '',
            carpeta: normalizarCarpeta(ex.carpeta),
            descripcion: ex.descripcion || '',
            tipo_asignacion: ex.tipo_asignacion || 'grupos',
            grupos_destino: Array.isArray(ex.grupos_destino) ? [...ex.grupos_destino] : [],
            estudiantes_destino: Array.isArray(ex.estudiantes_destino) ? [...ex.estudiantes_destino] : [],
            nota_minima: Number(ex.nota_minima ?? 70),
            intentos_max: Number(ex.intentos_max ?? 1),
            duracion_min: Number(ex.duracion_min ?? 0),
            codigo_acceso: ex.codigo_acceso || '',
            mostrar_respuestas: ex.mostrar_respuestas !== false,
            antitrampa: {
                detectar_salida: Boolean(ex.antitrampa?.detectar_salida),
                max_salidas: Number(ex.antitrampa?.max_salidas ?? 3),
                bloquear_copiar: Boolean(ex.antitrampa?.bloquear_copiar),
                orden_aleatorio_preguntas: Boolean(ex.antitrampa?.orden_aleatorio_preguntas),
                orden_aleatorio_opciones: Boolean(ex.antitrampa?.orden_aleatorio_opciones)
            },
            estado: ex.estado || 'publicado',
            preguntas: Array.isArray(ex.preguntas) && ex.preguntas.length > 0
                ? ex.preguntas.map(p => ({
                    id: p.id || ('p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                    tipo: p.tipo || 'multiple',
                    enunciado: p.enunciado || '',
                    opciones: Array.isArray(p.opciones) ? [...p.opciones] : ['', '', '', ''],
                    correcta: p.correcta !== undefined ? p.correcta : (p.tipo === 'vf' ? 'Verdadero' : 0),
                    puntos: Number(p.puntos ?? 10)
                }))
                : []
        };
    }

    function leerFormularioHaciaDraft(container) {
        if (!draft || !container) return;
        const val = (id, fb = '') => {
            const el = container.querySelector('#' + id);
            return el ? el.value : fb;
        };
        draft.titulo = val('gmExTitulo', '');
        const selCarp = val('gmExCarpeta', 'General');
        draft.carpeta = selCarp === '__nueva__'
            ? normalizarCarpeta(val('gmExCarpetaNueva', 'General'))
            : normalizarCarpeta(selCarp);
        draft.descripcion = val('gmExDesc', '');
        draft.tipo_asignacion = val('gmExTipoAsig', 'grupos');
        draft.estado = val('gmExEstado', 'publicado');
        draft.nota_minima = Math.max(0, Math.min(100, Number(val('gmExNotaMin', 70)) || 70));
        draft.intentos_max = Math.max(0, Number(val('gmExIntentos', 1)) || 0);
        draft.duracion_min = Math.max(0, Number(val('gmExDuracion', 0)) || 0);
        draft.codigo_acceso = val('gmExCodigo', '').trim();
        const selModoNota = container.querySelector('#gmExModoNota');
        draft.mostrar_respuestas = selModoNota ? selModoNota.value === 'inmediato' : true;
        draft.antitrampa = {
            detectar_salida: Boolean(container.querySelector('#gmExAntiSalida')?.checked),
            max_salidas: Math.max(0, Number(val('gmExAntiMaxSalidas', 3)) || 0),
            bloquear_copiar: Boolean(container.querySelector('#gmExAntiCopiar')?.checked),
            orden_aleatorio_preguntas: Boolean(container.querySelector('#gmExAntiRandQ')?.checked),
            orden_aleatorio_opciones: Boolean(container.querySelector('#gmExAntiRandOp')?.checked)
        };

        draft.grupos_destino = Array.from(container.querySelectorAll('.gm-ex-grp-chk:checked')).map(c => c.value);
        draft.estudiantes_destino = Array.from(container.querySelectorAll('.gm-ex-est-chk:checked')).map(c => c.value);

        draft.preguntas.forEach((p, idx) => {
            const en = container.querySelector(`[data-p-enunciado="${idx}"]`);
            const pt = container.querySelector(`[data-p-puntos="${idx}"]`);
            if (en) p.enunciado = en.value;
            if (pt) p.puntos = Math.max(1, Number(pt.value) || 1);

            if (p.tipo === 'multiple') {
                p.opciones = p.opciones.map((_, oi) => {
                    const opEl = container.querySelector(`[data-p-op="${idx}_${oi}"]`);
                    return opEl ? opEl.value : '';
                });
                const corrEls = Array.from(container.querySelectorAll(`input[data-p-corr="${idx}"]:checked`))
                    .map(el => Number(el.value))
                    .filter(n => !isNaN(n))
                    .sort((a, b) => a - b);
                p.correcta = corrEls.length === 1 ? corrEls[0] : corrEls;
            } else if (p.tipo === 'vf') {
                const corrEl = container.querySelector(`input[name="gmExCorr_${idx}"]:checked`);
                if (corrEl) p.correcta = corrEl.value;
            }
        });
    }

    function renderExamenes(container, state, api) {
        const { esc, toast, alerta, confirmar, cargarTodoLms, TABLES } = api;
        if (!draft) draft = crearDraftVacio(state.grupos);

        const totalPuntos = draft.preguntas.reduce((acc, p) => acc + (Number(p.puntos) || 0), 0);
        const grpMap = new Map(state.grupos.map(g => [g.id, g]));
        const estMap = new Map(state.estudiantes.map(e => [e.id, e]));

        const setGrpsSel = new Set(draft.grupos_destino);
        const setEstsSel = new Set(draft.estudiantes_destino);
        const carpetasDisponibles = obtenerCarpetasDisponibles(state.examenes, draft.carpeta);
        const carpetasEnUso = Array.from(new Set(state.examenes.map(ex => normalizarCarpeta(ex.carpeta)))).sort((a, b) => a.localeCompare(b, 'es'));

        container.innerHTML = `
            <!-- CONSTRUCTOR DE EXAMEN -->
            <div id="gmExFormCard" style="background:#ffffff;border-radius:1.25rem;padding:1.4rem;margin-bottom:1.5rem;border:1px solid #e2e8f0;border-top:4px solid #c99d3b;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
                    <h4 style="margin:0;color:#0b1c30;font-size:1.06rem;display:flex;align-items:center;gap:0.45rem;">
                        <i class="fas ${editandoId ? 'fa-edit' : 'fa-plus-circle'}" style="color:#c99d3b;"></i>
                        ${editandoId ? 'Editando Examen' : '1. Crear Nuevo Examen'}
                    </h4>
                    <span style="font-size:0.78rem;font-weight:700;background:#f1f5f9;color:#0b2b4f;padding:0.28rem 0.75rem;border-radius:999px;">
                        ${draft.preguntas.length} pregunta${draft.preguntas.length === 1 ? '' : 's'} · ${totalPuntos} pts
                    </span>
                </div>

                <!-- Datos básicos -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.8rem;margin-bottom:1rem;">
                    <div style="grid-column:1 / -1;">
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Título del examen *</label>
                        <input type="text" id="gmExTitulo" maxlength="160" value="${esc(draft.titulo)}" placeholder="Ej: Evaluación · El Camino a Cristo (Capítulos 1 al 5)" style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.92rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                    <div>
                        <label for="gmExCarpeta" style="display:block;font-size:0.8rem;font-weight:700;color:#0b2b4f;margin-bottom:0.25rem;">
                            <i class="fas fa-folder" style="color:#c99d3b;"></i> Carpeta / Materia
                        </label>
                        <select id="gmExCarpeta" style="width:100%;padding:0.65rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.88rem;font-weight:700;background:#ffffff;color:#0b1c30;box-sizing:border-box;font-family:Inter,sans-serif;">
                            ${carpetasDisponibles.map(c => `<option value="${esc(c)}" ${normalizarCarpeta(draft.carpeta).toLowerCase() === c.toLowerCase() ? 'selected' : ''}>📁 ${esc(c)}</option>`).join('')}
                            <option value="__nueva__">➕ Crear nueva carpeta...</option>
                        </select>
                    </div>
                    <div id="gmExCarpetaNuevaWrap" style="display:none;">
                        <label for="gmExCarpetaNueva" style="display:block;font-size:0.8rem;font-weight:700;color:#0b2b4f;margin-bottom:0.25rem;">Nombre de la nueva carpeta *</label>
                        <input type="text" id="gmExCarpetaNueva" maxlength="80" placeholder="Ej: Año 2026 - Trimestre 1" style="width:100%;padding:0.65rem 0.9rem;border:1.5px solid #c99d3b;border-radius:0.8rem;font-size:0.88rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                    <div style="grid-column:1 / -1;">
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Instrucciones / descripción (opcional)</label>
                        <textarea id="gmExDesc" rows="2" placeholder="Ej: Lee con calma cada pregunta y selecciona la respuesta correcta..." style="width:100%;padding:0.65rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.88rem;box-sizing:border-box;font-family:Inter,sans-serif;resize:vertical;">${esc(draft.descripcion)}</textarea>
                    </div>
                </div>

                <!-- A QUIÉN LE APARECE (AISLAMIENTO) -->
                <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:1rem;padding:1rem;margin-bottom:1rem;">
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.8rem;align-items:end;margin-bottom:0.75rem;">
                        <div>
                            <label style="display:block;font-size:0.82rem;font-weight:800;color:#0b2b4f;margin-bottom:0.3rem;"><i class="fas fa-user-shield" style="color:#c99d3b;"></i> ¿A quién le aparece este examen?</label>
                            <select id="gmExTipoAsig" style="width:100%;padding:0.65rem 0.85rem;border:1.5px solid #0b2b4f;border-radius:0.75rem;font-size:0.88rem;font-weight:700;background:#fff;color:#0b1c30;box-sizing:border-box;font-family:Inter,sans-serif;">
                                <option value="grupos" ${draft.tipo_asignacion === 'grupos' ? 'selected' : ''}>👥 Solo a grupo(s) específico(s)</option>
                                <option value="estudiantes" ${draft.tipo_asignacion === 'estudiantes' ? 'selected' : ''}>🎯 Solo a estudiante(s) específico(s)</option>
                                <option value="todos" ${draft.tipo_asignacion === 'todos' ? 'selected' : ''}>🌍 A todo el Club de Guías Mayores</option>
                            </select>
                        </div>
                        <div>
                            <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Estado del examen</label>
                            <select id="gmExEstado" style="width:100%;padding:0.65rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;font-weight:700;background:#fff;box-sizing:border-box;font-family:Inter,sans-serif;">
                                <option value="publicado" ${draft.estado === 'publicado' ? 'selected' : ''}>🟢 Publicado (visible para asignados)</option>
                                <option value="borrador" ${draft.estado === 'borrador' ? 'selected' : ''}>🟡 Borrador (oculto mientras editas)</option>
                                <option value="cerrado" ${draft.estado === 'cerrado' ? 'selected' : ''}>🔴 Cerrado (no recibe más entregas)</option>
                            </select>
                        </div>
                    </div>

                    <!-- Selector de grupos -->
                    <div id="gmExWrapGrupos" style="display:${draft.tipo_asignacion === 'grupos' ? 'block' : 'none'};">
                        <div style="font-size:0.78rem;font-weight:700;color:#475569;margin-bottom:0.4rem;">Marca el/los grupo(s) que verán este examen:</div>
                        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                            ${state.grupos.length === 0
                                ? '<span style="font-size:0.82rem;color:#b91c1c;">No hay grupos creados. Ve a la pestaña "Estudiantes y Grupos" para crear uno.</span>'
                                : state.grupos.map(g => {
                                    const chk = setGrpsSel.has(g.id);
                                    return `
                                    <label style="display:inline-flex;align-items:center;gap:0.4rem;padding:0.4rem 0.8rem;border-radius:999px;border:1.5px solid ${chk ? (g.color || '#0b2b4f') : '#cbd5e1'};background:${chk ? '#e0f2fe' : '#fff'};cursor:pointer;font-size:0.82rem;font-weight:700;color:#0b1c30;">
                                        <input type="checkbox" class="gm-ex-grp-chk" value="${esc(g.id)}" ${chk ? 'checked' : ''} style="width:15px;height:15px;cursor:pointer;" />
                                        <span>${esc(g.nombre)}</span>
                                    </label>`;
                                }).join('')}
                        </div>
                    </div>

                    <!-- Selector de estudiantes específicos -->
                    <div id="gmExWrapEstudiantes" style="display:${draft.tipo_asignacion === 'estudiantes' ? 'block' : 'none'};">
                        <div style="font-size:0.78rem;font-weight:700;color:#475569;margin-bottom:0.4rem;">Marca exactamente a qué personas les aparecerá este examen:</div>
                        <div style="max-height:175px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0.45rem;padding:0.2rem;">
                            ${state.estudiantes.length === 0
                                ? '<span style="font-size:0.82rem;color:#b91c1c;">Aún no hay estudiantes registrados.</span>'
                                : state.estudiantes.map(e => {
                                    const chk = setEstsSel.has(e.id);
                                    return `
                                    <label style="display:flex;align-items:center;gap:0.45rem;padding:0.42rem 0.7rem;border-radius:0.65rem;border:1.5px solid ${chk ? '#0b2b4f' : '#cbd5e1'};background:${chk ? '#e0f2fe' : '#fff'};cursor:pointer;font-size:0.8rem;font-weight:600;color:#0b1c30;">
                                        <input type="checkbox" class="gm-ex-est-chk" value="${esc(e.id)}" ${chk ? 'checked' : ''} style="width:15px;height:15px;cursor:pointer;" />
                                        <span>${esc(e.nombre)} <small style="color:#64748b;">(${esc(e.documento)})</small></span>
                                    </label>`;
                                }).join('')}
                        </div>
                    </div>
                </div>

                <!-- Reglas del examen -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:0.75rem;margin-bottom:0.9rem;">
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Nota mínima aprobar (%)</label>
                        <input type="number" id="gmExNotaMin" min="1" max="100" value="${esc(draft.nota_minima)}" style="width:100%;padding:0.6rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;box-sizing:border-box;" />
                    </div>
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Intentos (0 = ilimitados)</label>
                        <input type="number" id="gmExIntentos" min="0" max="20" value="${esc(draft.intentos_max)}" style="width:100%;padding:0.6rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;box-sizing:border-box;" />
                    </div>
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Tiempo min (0 = sin límite)</label>
                        <input type="number" id="gmExDuracion" min="0" max="240" value="${esc(draft.duracion_min)}" style="width:100%;padding:0.6rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;box-sizing:border-box;" />
                    </div>
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Código acceso (opcional)</label>
                        <input type="text" id="gmExCodigo" maxlength="10" value="${esc(draft.codigo_acceso)}" placeholder="Ej: 4821" style="width:100%;padding:0.6rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;font-family:monospace;box-sizing:border-box;" />
                    </div>
                </div>

                <!-- Control de publicación de calificación -->
                <div style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:0.95rem;padding:0.9rem 1rem;margin-bottom:1.1rem;">
                    <label for="gmExModoNota" style="display:block;font-size:0.82rem;font-weight:800;color:#0b2b4f;margin-bottom:0.35rem;">
                        <i class="fas fa-award" style="color:#c99d3b;"></i> ¿Cuándo ve el estudiante su calificación?
                    </label>
                    <select id="gmExModoNota" style="width:100%;padding:0.65rem 0.85rem;border:1.5px solid #d97706;border-radius:0.75rem;font-size:0.86rem;font-weight:700;background:#ffffff;color:#0b1c30;box-sizing:border-box;font-family:Inter,sans-serif;">
                        <option value="inmediato" ${draft.mostrar_respuestas !== false ? 'selected' : ''}>⚡ Apenas acaba la evaluación (calificación automática al instante)</option>
                        <option value="profesor" ${draft.mostrar_respuestas === false ? 'selected' : ''}>👨‍🏫 El profesor califica antes de mostrar la nota al estudiante</option>
                    </select>
                    <div style="font-size:0.76rem;color:#92400e;margin-top:0.38rem;line-height:1.45;">
                        <i class="fas fa-info-circle"></i> Si el examen incluye alguna <strong>pregunta abierta</strong>, la calificación siempre quedará oculta hasta que el profesor la califique y publique.
                    </div>
                </div>

                <!-- Control Antitrampa Opcional (el profesor decide qué activar en este examen) -->
                <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-left:4px solid #0b2b4f;border-radius:0.95rem;padding:0.95rem 1rem;margin-bottom:1.1rem;">
                    <div style="font-size:0.84rem;font-weight:800;color:#0b2b4f;margin-bottom:0.25rem;display:flex;align-items:center;gap:0.4rem;">
                        <i class="fas fa-shield-alt" style="color:#c99d3b;"></i> Seguridad Antitrampa (Opcional para este examen)
                    </div>
                    <p style="margin:0 0 0.7rem;font-size:0.76rem;color:#64748b;">Activa únicamente las medidas que desees usar en esta evaluación. Si las dejas desmarcadas, el examen será normal.</p>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:0.55rem;">
                        <label style="display:flex;align-items:flex-start;gap:0.5rem;background:#ffffff;border:1.5px solid ${draft.antitrampa?.detectar_salida ? '#0b2b4f' : '#e2e8f0'};border-radius:0.75rem;padding:0.6rem 0.75rem;cursor:pointer;font-size:0.81rem;color:#0b1c30;">
                            <input type="checkbox" id="gmExAntiSalida" ${draft.antitrampa?.detectar_salida ? 'checked' : ''} style="width:16px;height:16px;margin-top:2px;accent-color:#0b2b4f;cursor:pointer;flex-shrink:0;" />
                            <span><strong>Detectar cambio de pestaña / pantalla</strong><br><small style="color:#64748b;">Avisa al estudiante y registra cuántas veces salió del examen.</small></span>
                        </label>
                        <label style="display:flex;align-items:flex-start;gap:0.5rem;background:#ffffff;border:1.5px solid ${draft.antitrampa?.bloquear_copiar ? '#0b2b4f' : '#e2e8f0'};border-radius:0.75rem;padding:0.6rem 0.75rem;cursor:pointer;font-size:0.81rem;color:#0b1c30;">
                            <input type="checkbox" id="gmExAntiCopiar" ${draft.antitrampa?.bloquear_copiar ? 'checked' : ''} style="width:16px;height:16px;margin-top:2px;accent-color:#0b2b4f;cursor:pointer;flex-shrink:0;" />
                            <span><strong>Bloquear copiar, pegar y clic derecho</strong><br><small style="color:#64748b;">Impide copiar preguntas o pegar textos externos.</small></span>
                        </label>
                        <label style="display:flex;align-items:flex-start;gap:0.5rem;background:#ffffff;border:1.5px solid ${draft.antitrampa?.orden_aleatorio_preguntas ? '#0b2b4f' : '#e2e8f0'};border-radius:0.75rem;padding:0.6rem 0.75rem;cursor:pointer;font-size:0.81rem;color:#0b1c30;">
                            <input type="checkbox" id="gmExAntiRandQ" ${draft.antitrampa?.orden_aleatorio_preguntas ? 'checked' : ''} style="width:16px;height:16px;margin-top:2px;accent-color:#0b2b4f;cursor:pointer;flex-shrink:0;" />
                            <span><strong>Orden aleatorio de preguntas</strong><br><small style="color:#64748b;">A cada estudiante le salen las preguntas mezcladas.</small></span>
                        </label>
                        <label style="display:flex;align-items:flex-start;gap:0.5rem;background:#ffffff;border:1.5px solid ${draft.antitrampa?.orden_aleatorio_opciones ? '#0b2b4f' : '#e2e8f0'};border-radius:0.75rem;padding:0.6rem 0.75rem;cursor:pointer;font-size:0.81rem;color:#0b1c30;">
                            <input type="checkbox" id="gmExAntiRandOp" ${draft.antitrampa?.orden_aleatorio_opciones ? 'checked' : ''} style="width:16px;height:16px;margin-top:2px;accent-color:#0b2b4f;cursor:pointer;flex-shrink:0;" />
                            <span><strong>Orden aleatorio de opciones (A/B/C/D)</strong><br><small style="color:#64748b;">Mezcla las alternativas de selección múltiple.</small></span>
                        </label>
                    </div>
                    <div id="gmExAntiMaxWrap" style="display:${draft.antitrampa?.detectar_salida ? 'flex' : 'none'};align-items:center;gap:0.65rem;flex-wrap:wrap;margin-top:0.7rem;padding-top:0.7rem;border-top:1px dashed #cbd5e1;">
                        <label for="gmExAntiMaxSalidas" style="font-size:0.8rem;font-weight:700;color:#0b2b4f;">Acción al salir de la pantalla:</label>
                        <select id="gmExAntiMaxSalidas" style="padding:0.45rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.65rem;font-size:0.82rem;font-weight:600;background:#fff;color:#0b1c30;font-family:Inter,sans-serif;">
                            <option value="0" ${Number(draft.antitrampa?.max_salidas) === 0 ? 'selected' : ''}>Solo avisar y registrar para el profesor</option>
                            <option value="1" ${Number(draft.antitrampa?.max_salidas) === 1 ? 'selected' : ''}>Enviar examen automáticamente al 1er cambio</option>
                            <option value="2" ${Number(draft.antitrampa?.max_salidas) === 2 ? 'selected' : ''}>Enviar automáticamente al llegar a 2 salidas</option>
                            <option value="3" ${Number(draft.antitrampa?.max_salidas ?? 3) === 3 ? 'selected' : ''}>Enviar automáticamente al llegar a 3 salidas (Recomendado)</option>
                            <option value="5" ${Number(draft.antitrampa?.max_salidas) === 5 ? 'selected' : ''}>Enviar automáticamente al llegar a 5 salidas</option>
                        </select>
                    </div>
                </div>

                <!-- PREGUNTAS -->
                <div style="border-top:1px solid #e2e8f0;padding-top:1rem;margin-bottom:1rem;">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
                        <h5 style="margin:0;color:#0b1c30;font-size:0.96rem;"><i class="fas fa-list-ol" style="color:#c99d3b;"></i> Preguntas del Examen</h5>
                        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                            <button type="button" id="gmExBtnAbrirImportIA" style="border:1.5px solid #c99d3b;background:linear-gradient(135deg,#07192d 0%,#0b2b4f 100%);color:#f4d37a;padding:0.45rem 0.95rem;border-radius:999px;font-size:0.78rem;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(7,25,45,0.18);"><i class="fas fa-magic"></i> Importar con IA / Texto</button>
                            <button type="button" data-add-q="multiple" style="border:none;background:#0b2b4f;color:#fff;padding:0.45rem 0.85rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;">+ Selección Múltiple</button>
                            <button type="button" data-add-q="vf" style="border:none;background:#166534;color:#fff;padding:0.45rem 0.85rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;">+ Verdadero / Falso</button>
                            <button type="button" data-add-q="abierta" style="border:none;background:#9a7420;color:#fff;padding:0.45rem 0.85rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;">+ Respuesta Abierta</button>
                        </div>
                    </div>

                    <div id="gmExPreguntasList">
                        ${draft.preguntas.map((p, idx) => renderPreguntaCard(p, idx, draft.preguntas.length, esc)).join('')}
                    </div>
                </div>

                <!-- BOTONES GUARDAR -->
                <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
                    <button type="button" id="gmExBtnGuardar" style="flex:1;min-width:220px;background:linear-gradient(135deg,#d4a038 0%,#c99d3b 100%);color:#0b1c30;border:none;padding:0.88rem 1.5rem;border-radius:999px;font-weight:800;font-size:0.94rem;cursor:pointer;box-shadow:0 6px 18px rgba(201,157,59,0.32);">
                        <i class="fas fa-save"></i> ${editandoId ? 'Guardar Cambios del Examen' : 'Guardar y Publicar Examen en la Nube'}
                    </button>
                    ${editandoId ? `<button type="button" id="gmExBtnCancelar" style="background:#e2e8f0;color:#334155;border:none;padding:0.88rem 1.25rem;border-radius:999px;font-weight:700;font-size:0.86rem;cursor:pointer;">Cancelar edición</button>` : ''}
                </div>
            </div>

            <!-- LISTA DE EXÁMENES CREADOS -->
            <div style="background:#ffffff;border-radius:1.25rem;padding:1.4rem;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
                    <h4 style="margin:0;color:#0b1c30;font-size:1.02rem;display:flex;align-items:center;gap:0.45rem;">
                        <i class="fas fa-folder-open" style="color:#c99d3b;"></i> 2. Exámenes Creados (${state.examenes.length})
                    </h4>
                    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
                        <select id="gmExFiltroCarpeta" style="padding:0.48rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.82rem;background:#fff;font-family:Inter,sans-serif;">
                            <option value="todas">📁 Todas las carpetas</option>
                            ${carpetasEnUso.map(c => `<option value="${esc(c)}">📁 ${esc(c)}</option>`).join('')}
                        </select>
                        <select id="gmExFiltroEstado" style="padding:0.48rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.82rem;background:#fff;font-family:Inter,sans-serif;">
                            <option value="todos">Todos los estados</option>
                            <option value="publicado">🟢 Publicados</option>
                            <option value="borrador">🟡 Borradores</option>
                            <option value="cerrado">🔴 Cerrados</option>
                        </select>
                        <input type="search" id="gmExBuscar" placeholder="🔍 Buscar examen..." style="padding:0.48rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.82rem;flex:1 1 180px;max-width:100%;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                </div>
                <div id="gmExListaCreados"></div>
            </div>
        `;

        // Mostrar/ocultar campo "Nueva carpeta"
        container.querySelector('#gmExCarpeta')?.addEventListener('change', (e) => {
            const wrap = container.querySelector('#gmExCarpetaNuevaWrap');
            const inp = container.querySelector('#gmExCarpetaNueva');
            if (wrap) wrap.style.display = e.target.value === '__nueva__' ? 'block' : 'none';
            if (e.target.value === '__nueva__' && inp) inp.focus();
        });

        // Cambiar tipo de asignación
        container.querySelector('#gmExTipoAsig')?.addEventListener('change', () => {
            leerFormularioHaciaDraft(container);
            renderExamenes(container, state, api);
        });

        // Mostrar/ocultar límite de salidas cuando se marca "Detectar salida"
        container.querySelector('#gmExAntiSalida')?.addEventListener('change', (e) => {
            const wrap = container.querySelector('#gmExAntiMaxWrap');
            if (wrap) wrap.style.display = e.target.checked ? 'flex' : 'none';
        });

        // Abrir importador rápido con IA / Texto
        container.querySelector('#gmExBtnAbrirImportIA')?.addEventListener('click', () => {
            leerFormularioHaciaDraft(container);
            abrirModalImportarIA(container, state, api);
        });

        // Agregar pregunta
        container.querySelectorAll('[data-add-q]').forEach(btn => {
            btn.addEventListener('click', () => {
                leerFormularioHaciaDraft(container);
                const tipo = btn.getAttribute('data-add-q');
                draft.preguntas.push({
                    id: 'p_' + Date.now() + '_' + (draft.preguntas.length + 1),
                    tipo,
                    enunciado: '',
                    opciones: tipo === 'multiple' ? ['', '', '', ''] : [],
                    correcta: tipo === 'vf' ? 'Verdadero' : (tipo === 'multiple' ? 0 : ''),
                    puntos: 10
                });
                renderExamenes(container, state, api);
            });
        });

        // Mover / quitar pregunta / agregar opción
        container.querySelectorAll('[data-q-up]').forEach(btn => {
            btn.addEventListener('click', () => {
                leerFormularioHaciaDraft(container);
                const i = Number(btn.getAttribute('data-q-up'));
                if (i > 0) {
                    const tmp = draft.preguntas[i - 1];
                    draft.preguntas[i - 1] = draft.preguntas[i];
                    draft.preguntas[i] = tmp;
                    renderExamenes(container, state, api);
                }
            });
        });
        container.querySelectorAll('[data-q-down]').forEach(btn => {
            btn.addEventListener('click', () => {
                leerFormularioHaciaDraft(container);
                const i = Number(btn.getAttribute('data-q-down'));
                if (i < draft.preguntas.length - 1) {
                    const tmp = draft.preguntas[i + 1];
                    draft.preguntas[i + 1] = draft.preguntas[i];
                    draft.preguntas[i] = tmp;
                    renderExamenes(container, state, api);
                }
            });
        });
        container.querySelectorAll('[data-q-del]').forEach(btn => {
            btn.addEventListener('click', () => {
                leerFormularioHaciaDraft(container);
                const i = Number(btn.getAttribute('data-q-del'));
                draft.preguntas.splice(i, 1);
                renderExamenes(container, state, api);
            });
        });
        container.querySelectorAll('[data-q-add-op]').forEach(btn => {
            btn.addEventListener('click', () => {
                leerFormularioHaciaDraft(container);
                const i = Number(btn.getAttribute('data-q-add-op'));
                if (draft.preguntas[i] && draft.preguntas[i].opciones.length < 6) {
                    draft.preguntas[i].opciones.push('');
                    renderExamenes(container, state, api);
                }
            });
        });
        container.querySelectorAll('[data-q-del-op]').forEach(btn => {
            btn.addEventListener('click', () => {
                leerFormularioHaciaDraft(container);
                const [qi, oi] = btn.getAttribute('data-q-del-op').split('_').map(Number);
                const p = draft.preguntas[qi];
                if (p && p.opciones.length > 2) {
                    p.opciones.splice(oi, 1);
                    const nuevos = obtenerIndicesCorrectos(p.correcta)
                        .filter(x => x !== oi)
                        .map(x => (x > oi ? x - 1 : x))
                        .filter(x => x >= 0 && x < p.opciones.length);
                    p.correcta = nuevos.length === 0 ? 0 : (nuevos.length === 1 ? nuevos[0] : nuevos);
                    renderExamenes(container, state, api);
                }
            });
        });

        // Guardar / Cancelar
        container.querySelector('#gmExBtnGuardar')?.addEventListener('click', async () => {
            if (guardando || !window.supabaseClient) return;
            leerFormularioHaciaDraft(container);

            if (!draft.titulo.trim()) {
                alerta('⚠️ Escribe un título para el examen.');
                return;
            }
            if (draft.tipo_asignacion === 'grupos' && draft.grupos_destino.length === 0) {
                alerta('⚠️ Selecciona al menos un grupo para este examen (o cambia a "Todo el Club").');
                return;
            }
            if (draft.tipo_asignacion === 'estudiantes' && draft.estudiantes_destino.length === 0) {
                alerta('⚠️ Selecciona al menos un estudiante para este examen.');
                return;
            }
            if (draft.preguntas.length === 0) {
                alerta('⚠️ Agrega al menos una pregunta antes de guardar.');
                return;
            }
            for (let i = 0; i < draft.preguntas.length; i++) {
                const p = draft.preguntas[i];
                if (!p.enunciado.trim()) {
                    alerta(`⚠️ La pregunta #${i + 1} no tiene enunciado.`);
                    return;
                }
                if (p.tipo === 'multiple') {
                    const llenas = p.opciones.map(o => o.trim()).filter(Boolean);
                    if (llenas.length < 2) {
                        alerta(`⚠️ La pregunta #${i + 1} necesita al menos 2 opciones de respuesta.`);
                        return;
                    }
                    const corrIdxs = obtenerIndicesCorrectos(p.correcta, p.opciones.length)
                        .filter(ci => p.opciones[ci] && p.opciones[ci].trim());
                    if (corrIdxs.length === 0) {
                        alerta(`⚠️ Marca al menos una opción con texto como respuesta correcta en la pregunta #${i + 1}.`);
                        return;
                    }
                }
            }

            guardando = true;
            const btn = container.querySelector('#gmExBtnGuardar');
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando examen en Supabase...';
            }

            try {
                const id = editandoId || ('ex_' + Date.now());
                const preguntasLimpias = draft.preguntas.map((p, idx) => {
                    if (p.tipo === 'multiple') {
                        const opsConIdx = p.opciones.map((txt, oi) => ({ txt: txt.trim(), oi })).filter(x => x.txt);
                        const origCorrs = obtenerIndicesCorrectos(p.correcta, p.opciones.length);
                        const mappedCorrs = origCorrs
                            .map(orig => opsConIdx.findIndex(x => x.oi === orig))
                            .filter(i => i >= 0)
                            .sort((a, b) => a - b);
                        const correctaFinal = mappedCorrs.length === 0
                            ? 0
                            : (mappedCorrs.length === 1 ? mappedCorrs[0] : mappedCorrs);
                        return {
                            id: p.id || ('p_' + (idx + 1)),
                            tipo: 'multiple',
                            enunciado: p.enunciado.trim(),
                            opciones: opsConIdx.map(x => x.txt),
                            correcta: correctaFinal,
                            puntos: Number(p.puntos) || 10
                        };
                    }
                    if (p.tipo === 'vf') {
                        return {
                            id: p.id || ('p_' + (idx + 1)),
                            tipo: 'vf',
                            enunciado: p.enunciado.trim(),
                            opciones: ['Verdadero', 'Falso'],
                            correcta: p.correcta === 'Falso' ? 'Falso' : 'Verdadero',
                            puntos: Number(p.puntos) || 10
                        };
                    }
                    return {
                        id: p.id || ('p_' + (idx + 1)),
                        tipo: 'abierta',
                        enunciado: p.enunciado.trim(),
                        opciones: [],
                        correcta: '',
                        puntos: Number(p.puntos) || 10
                    };
                });

                const payload = {
                    id,
                    titulo: draft.titulo.trim(),
                    carpeta: normalizarCarpeta(draft.carpeta),
                    descripcion: draft.descripcion.trim(),
                    tipo_asignacion: draft.tipo_asignacion,
                    grupos_destino: draft.tipo_asignacion === 'grupos' ? draft.grupos_destino : [],
                    estudiantes_destino: draft.tipo_asignacion === 'estudiantes' ? draft.estudiantes_destino : [],
                    preguntas: preguntasLimpias,
                    nota_minima: draft.nota_minima,
                    intentos_max: draft.intentos_max,
                    duracion_min: draft.duracion_min,
                    codigo_acceso: draft.codigo_acceso,
                    mostrar_respuestas: draft.mostrar_respuestas,
                    antitrampa: draft.antitrampa || {},
                    estado: draft.estado,
                    actualizado_en: new Date().toISOString()
                };

                const { error } = await window.supabaseClient
                    .from(TABLES.T_EXAMENES)
                    .upsert([payload], { onConflict: 'id' });
                if (error) throw error;

                const fueEdicion = Boolean(editandoId);
                editandoId = null;
                draft = crearDraftVacio(state.grupos);
                await cargarTodoLms();
                toast(fueEdicion
                    ? '<i class="fas fa-check-circle"></i> Examen actualizado en la nube'
                    : '<i class="fas fa-check-circle"></i> Examen creado y guardado en la nube');
            } catch (err) {
                alerta('❌ Error guardando el examen: ' + (err.message || 'Verifica tu conexión.'));
            } finally {
                guardando = false;
                if (btn) btn.disabled = false;
            }
        });

        container.querySelector('#gmExBtnCancelar')?.addEventListener('click', () => {
            editandoId = null;
            draft = crearDraftVacio(state.grupos);
            renderExamenes(container, state, api);
        });

        // Render lista de exámenes creados
        const renderLista = () => {
            const listWrap = container.querySelector('#gmExListaCreados');
            if (!listWrap) return;
            const q = (container.querySelector('#gmExBuscar')?.value || '').trim().toLowerCase();
            const fEst = container.querySelector('#gmExFiltroEstado')?.value || 'todos';
            const fCarp = container.querySelector('#gmExFiltroCarpeta')?.value || 'todas';

            const filtrados = state.examenes.filter(ex => {
                if (fEst !== 'todos' && ex.estado !== fEst) return false;
                if (fCarp !== 'todas' && normalizarCarpeta(ex.carpeta).toLowerCase() !== fCarp.toLowerCase()) return false;
                if (q && !(ex.titulo || '').toLowerCase().includes(q) && !(ex.descripcion || '').toLowerCase().includes(q) && !normalizarCarpeta(ex.carpeta).toLowerCase().includes(q)) return false;
                return true;
            });

            if (filtrados.length === 0) {
                listWrap.innerHTML = `
                    <div style="text-align:center;padding:2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                        <i class="fas fa-file-signature" style="font-size:1.9rem;color:#c99d3b;display:block;margin-bottom:0.5rem;"></i>
                        ${state.examenes.length === 0 ? 'Todavía no hay exámenes creados. Usa el constructor de arriba para crear el primero.' : 'No hay exámenes con ese filtro.'}
                    </div>`;
                return;
            }

            listWrap.innerHTML = filtrados.map(ex => {
                const pregs = Array.isArray(ex.preguntas) ? ex.preguntas : [];
                const pts = pregs.reduce((a, p) => a + (Number(p.puntos) || 0), 0);
                const entregas = state.respuestas.filter(r => r.examen_id === ex.id).length;

                let destinoHtml = '';
                if (ex.tipo_asignacion === 'todos') {
                    destinoHtml = '<span style="font-size:0.73rem;font-weight:700;padding:0.18rem 0.6rem;border-radius:999px;background:#e0f2fe;color:#075985;">🌍 Todo el Club</span>';
                } else if (ex.tipo_asignacion === 'grupos') {
                    const gids = Array.isArray(ex.grupos_destino) ? ex.grupos_destino : [];
                    destinoHtml = gids.map(gid => {
                        const g = grpMap.get(gid);
                        return `<span style="font-size:0.73rem;font-weight:700;padding:0.18rem 0.6rem;border-radius:999px;background:#f1f5f9;color:#0b2b4f;border:1px solid #cbd5e1;">👥 ${esc(g ? g.nombre : gid)}</span>`;
                    }).join('');
                } else {
                    const eids = Array.isArray(ex.estudiantes_destino) ? ex.estudiantes_destino : [];
                    const nombres = eids.map(eid => estMap.get(eid)?.nombre || eid);
                    destinoHtml = `<span style="font-size:0.73rem;font-weight:700;padding:0.18rem 0.6rem;border-radius:999px;background:#ede9fe;color:#5b21b6;">🎯 ${eids.length} persona${eids.length === 1 ? '' : 's'}: ${esc(nombres.slice(0, 3).join(', '))}${nombres.length > 3 ? '…' : ''}</span>`;
                }

                const estColor = ex.estado === 'publicado' ? ['#dcfce7', '#166534', '🟢 Publicado']
                    : (ex.estado === 'cerrado' ? ['#fee2e2', '#b91c1c', '🔴 Cerrado'] : ['#fef3c7', '#92400e', '🟡 Borrador']);

                const tieneAbiertasEx = pregs.some(p => p.tipo === 'abierta');
                const requiereProfe = ex.mostrar_respuestas === false || tieneAbiertasEx;
                const badgeNota = requiereProfe
                    ? '<span style="font-size:0.72rem;font-weight:700;padding:0.16rem 0.6rem;border-radius:999px;background:#fffbeb;color:#92400e;border:1px solid #fcd34d;">👨‍🏫 Califica profesor</span>'
                    : '<span style="font-size:0.72rem;font-weight:700;padding:0.16rem 0.6rem;border-radius:999px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;">⚡ Nota inmediata</span>';

                const antiEx = ex.antitrampa || {};
                const numAnti = [
                    antiEx.detectar_salida,
                    antiEx.bloquear_copiar,
                    antiEx.orden_aleatorio_preguntas,
                    antiEx.orden_aleatorio_opciones
                ].filter(Boolean).length;
                const badgeAnti = numAnti > 0
                    ? `<span style="font-size:0.72rem;font-weight:700;padding:0.16rem 0.6rem;border-radius:999px;background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;">🛡️ Antitrampa (${numAnti})</span>`
                    : '';

                const carpetaEx = normalizarCarpeta(ex.carpeta);
                return `
                    <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:1rem;padding:1rem;margin-bottom:0.8rem;display:flex;justify-content:space-between;align-items:center;gap:0.9rem;flex-wrap:wrap;">
                        <div style="flex:1;min-width:230px;">
                            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin-bottom:0.35rem;">
                                <span style="font-size:0.72rem;font-weight:800;padding:0.16rem 0.6rem;border-radius:999px;background:${estColor[0]};color:${estColor[1]};">${estColor[2]}</span>
                                <span style="font-size:0.72rem;font-weight:700;padding:0.16rem 0.6rem;border-radius:999px;background:#fef3c7;color:#92400e;border:1px solid #fde68a;">📁 ${esc(carpetaEx)}</span>
                                ${destinoHtml}
                                ${badgeNota}
                                ${badgeAnti}
                                ${ex.codigo_acceso ? `<span style="font-size:0.72rem;font-weight:700;padding:0.16rem 0.55rem;border-radius:999px;background:#0b1c30;color:#f4d37a;">🔑 Cód: ${esc(ex.codigo_acceso)}</span>` : ''}
                            </div>
                            <div style="font-weight:800;color:#0b1c30;font-size:1rem;margin-bottom:0.2rem;">${esc(ex.titulo)}</div>
                            <div style="font-size:0.8rem;color:#64748b;display:flex;flex-wrap:wrap;gap:0.7rem;">
                                <span><i class="fas fa-list-ol" style="color:#c99d3b;"></i> ${pregs.length} preguntas (${pts} pts)</span>
                                <span><i class="fas fa-check-double" style="color:#c99d3b;"></i> Aprueba con ${esc(ex.nota_minima)}%</span>
                                <span><i class="fas fa-redo" style="color:#c99d3b;"></i> ${Number(ex.intentos_max) === 0 ? 'Ilimitados' : ex.intentos_max + ' intento(s)'}</span>
                                <span><i class="fas fa-paper-plane" style="color:#c99d3b;"></i> <strong>${entregas} entrega${entregas === 1 ? '' : 's'}</strong></span>
                            </div>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
                            <button type="button" data-ex-toggle="${esc(ex.id)}" style="border:none;background:${ex.estado === 'publicado' ? '#fee2e2' : '#dcfce7'};color:${ex.estado === 'publicado' ? '#b91c1c' : '#166534'};padding:0.42rem 0.8rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">
                                ${ex.estado === 'publicado' ? '🔒 Cerrar' : '🟢 Publicar'}
                            </button>
                            <button type="button" data-ex-edit="${esc(ex.id)}" style="border:none;background:#f0a800;color:#fff;padding:0.42rem 0.8rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">✏️ Editar</button>
                            <button type="button" data-ex-dup="${esc(ex.id)}" style="border:none;background:#0b2b4f;color:#fff;padding:0.42rem 0.8rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">📋 Duplicar</button>
                            <button type="button" data-ex-del="${esc(ex.id)}" style="border:none;background:#c62828;color:#fff;padding:0.42rem 0.75rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">🗑️</button>
                        </div>
                    </div>`;
            }).join('');

            listWrap.querySelectorAll('[data-ex-toggle]').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = btn.getAttribute('data-ex-toggle');
                    const ex = state.examenes.find(x => x.id === id);
                    if (!ex || !window.supabaseClient) return;
                    const nuevoEstado = ex.estado === 'publicado' ? 'cerrado' : 'publicado';
                    const { error } = await window.supabaseClient
                        .from(TABLES.T_EXAMENES)
                        .update({ estado: nuevoEstado, actualizado_en: new Date().toISOString() })
                        .eq('id', id);
                    if (error) { alerta('❌ Error cambiando estado: ' + error.message); return; }
                    await cargarTodoLms();
                    toast(nuevoEstado === 'publicado' ? '🟢 Examen publicado' : '🔴 Examen cerrado', '#0b2b4f');
                });
            });

            listWrap.querySelectorAll('[data-ex-edit]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-ex-edit');
                    const ex = state.examenes.find(x => x.id === id);
                    if (!ex) return;
                    editandoId = ex.id;
                    draft = clonarParaEditar(ex);
                    renderExamenes(container, state, api);
                    document.getElementById('gmExFormCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });

            listWrap.querySelectorAll('[data-ex-dup]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-ex-dup');
                    const ex = state.examenes.find(x => x.id === id);
                    if (!ex) return;
                    editandoId = null;
                    draft = clonarParaEditar(ex);
                    draft.titulo = (draft.titulo || 'Examen') + ' (Copia)';
                    draft.estado = 'borrador';
                    renderExamenes(container, state, api);
                    document.getElementById('gmExFormCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    toast('📋 Copia cargada en el editor (elige el nuevo grupo y guarda)', '#0b2b4f');
                });
            });

            listWrap.querySelectorAll('[data-ex-del]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-ex-del');
                    const ex = state.examenes.find(x => x.id === id);
                    if (!ex) return;
                    confirmar(
                        `¿Eliminar el examen "<strong>${esc(ex.titulo)}</strong>"? También se eliminarán sus resultados asociados.`,
                        'Eliminar examen',
                        async () => {
                            const { error } = await window.supabaseClient.from(TABLES.T_EXAMENES).delete().eq('id', id);
                            if (error) { alerta('❌ Error eliminando examen: ' + error.message); return; }
                            if (editandoId === id) { editandoId = null; draft = crearDraftVacio(state.grupos); }
                            await cargarTodoLms();
                            toast('🗑️ Examen eliminado', '#c62828');
                        }
                    );
                });
            });
        };

        container.querySelector('#gmExBuscar')?.addEventListener('input', renderLista);
        container.querySelector('#gmExFiltroEstado')?.addEventListener('change', renderLista);
        container.querySelector('#gmExFiltroCarpeta')?.addEventListener('change', renderLista);
        renderLista();
    }

    function renderPreguntaCard(p, idx, total, esc) {
        const letras = ['A', 'B', 'C', 'D', 'E', 'F'];
        const badgeTipo = p.tipo === 'multiple'
            ? '<span style="background:#e0f2fe;color:#075985;padding:0.16rem 0.6rem;border-radius:999px;font-size:0.72rem;font-weight:800;">Selección Múltiple</span>'
            : (p.tipo === 'vf'
                ? '<span style="background:#dcfce7;color:#166534;padding:0.16rem 0.6rem;border-radius:999px;font-size:0.72rem;font-weight:800;">Verdadero / Falso</span>'
                : '<span style="background:#fef3c7;color:#92400e;padding:0.16rem 0.6rem;border-radius:999px;font-size:0.72rem;font-weight:800;">Respuesta Abierta (Revisión manual)</span>');

        let opcionesHtml = '';
        if (p.tipo === 'multiple') {
            const corrSet = new Set(obtenerIndicesCorrectos(p.correcta, p.opciones.length));
            opcionesHtml = `
                <div style="margin-top:0.65rem;">
                    <div style="font-size:0.76rem;color:#475569;font-weight:700;margin-bottom:0.35rem;">Opciones (marca una o varias casillas como respuesta correcta):</div>
                    ${p.opciones.map((op, oi) => `
                        <div style="display:flex;align-items:center;gap:0.45rem;margin-bottom:0.4rem;">
                            <input type="checkbox" data-p-corr="${idx}" value="${oi}" ${corrSet.has(oi) ? 'checked' : ''} style="width:17px;height:17px;accent-color:#15803d;cursor:pointer;flex-shrink:0;" title="Marcar como respuesta correcta" />
                            <span style="font-weight:800;font-size:0.8rem;color:#0b2b4f;min-width:18px;">${letras[oi] || (oi + 1)}.</span>
                            <input type="text" data-p-op="${idx}_${oi}" value="${esc(op)}" placeholder="Opción ${letras[oi] || (oi + 1)}" style="flex:1;min-width:0;padding:0.5rem 0.75rem;border:1.5px solid #cbd5e1;border-radius:0.65rem;font-size:0.86rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                            ${p.opciones.length > 2 ? `<button type="button" data-q-del-op="${idx}_${oi}" style="border:none;background:#fee2e2;color:#b91c1c;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:0.78rem;flex-shrink:0;" title="Quitar opción">&times;</button>` : ''}
                        </div>`).join('')}
                    ${p.opciones.length < 6 ? `<button type="button" data-q-add-op="${idx}" style="margin-top:0.25rem;border:1px dashed #94a3b8;background:#fff;color:#0b2b4f;padding:0.3rem 0.75rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">+ Agregar otra opción</button>` : ''}
                </div>`;
        } else if (p.tipo === 'vf') {
            opcionesHtml = `
                <div style="margin-top:0.65rem;display:flex;gap:1rem;flex-wrap:wrap;align-items:center;">
                    <span style="font-size:0.78rem;font-weight:700;color:#475569;">Respuesta correcta:</span>
                    <label style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.86rem;font-weight:700;color:#166534;cursor:pointer;">
                        <input type="radio" name="gmExCorr_${idx}" value="Verdadero" ${p.correcta !== 'Falso' ? 'checked' : ''} style="width:16px;height:16px;accent-color:#166534;" /> Verdadero
                    </label>
                    <label style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.86rem;font-weight:700;color:#b91c1c;cursor:pointer;">
                        <input type="radio" name="gmExCorr_${idx}" value="Falso" ${p.correcta === 'Falso' ? 'checked' : ''} style="width:16px;height:16px;accent-color:#b91c1c;" /> Falso
                    </label>
                </div>`;
        } else {
            opcionesHtml = `
                <div style="margin-top:0.55rem;font-size:0.8rem;color:#92400e;background:#fffbeb;padding:0.5rem 0.75rem;border-radius:0.65rem;border:1px solid #fde68a;">
                    <i class="fas fa-pen"></i> El estudiante responderá con texto libre y el instructor calificará esta pregunta en <strong>Revisar Resultados</strong>.
                </div>`;
        }

        return `
            <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:1rem;padding:1rem;margin-bottom:0.85rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.6rem;">
                    <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                        <strong style="color:#0b1c30;font-size:0.9rem;">Pregunta #${idx + 1}</strong>
                        ${badgeTipo}
                    </div>
                    <div style="display:flex;align-items:center;gap:0.4rem;">
                        <label style="font-size:0.76rem;font-weight:700;color:#475569;">Pts:</label>
                        <input type="number" data-p-puntos="${idx}" min="1" max="100" value="${esc(p.puntos)}" style="width:58px;padding:0.28rem 0.45rem;border:1.5px solid #cbd5e1;border-radius:0.5rem;font-size:0.82rem;text-align:center;" />
                        <button type="button" data-q-up="${idx}" ${idx === 0 ? 'disabled' : ''} style="width:28px;height:28px;border-radius:50%;border:none;background:${idx === 0 ? '#e2e8f0' : '#0b2b4f'};color:${idx === 0 ? '#94a3b8' : '#fff'};cursor:${idx === 0 ? 'not-allowed' : 'pointer'};font-size:0.72rem;" title="Subir"><i class="fas fa-arrow-up"></i></button>
                        <button type="button" data-q-down="${idx}" ${idx === total - 1 ? 'disabled' : ''} style="width:28px;height:28px;border-radius:50%;border:none;background:${idx === total - 1 ? '#e2e8f0' : '#0b2b4f'};color:${idx === total - 1 ? '#94a3b8' : '#fff'};cursor:${idx === total - 1 ? 'not-allowed' : 'pointer'};font-size:0.72rem;" title="Bajar"><i class="fas fa-arrow-down"></i></button>
                        <button type="button" data-q-del="${idx}" style="width:28px;height:28px;border-radius:50%;border:none;background:#fee2e2;color:#b91c1c;cursor:pointer;font-size:0.76rem;" title="Eliminar pregunta"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                <textarea data-p-enunciado="${idx}" rows="2" placeholder="Escribe aquí la pregunta..." style="width:100%;padding:0.6rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.9rem;box-sizing:border-box;font-family:Inter,sans-serif;background:#fff;resize:vertical;">${esc(p.enunciado)}</textarea>
                ${opcionesHtml}
            </div>`;
    }

    // ==================== IMPORTADOR RÁPIDO CON IA O TEXTO ====================
    function construirPromptIA(tema, nMult, nVf, nAb, ptsDefault) {
        const total = nMult + nVf + nAb;
        const partes = [];
        if (nMult > 0) partes.push(`${nMult} pregunta${nMult === 1 ? '' : 's'} de opción múltiple (4 opciones A, B, C, D)`);
        if (nVf > 0) partes.push(`${nVf} pregunta${nVf === 1 ? '' : 's'} de Verdadero o Falso`);
        if (nAb > 0) partes.push(`${nAb} pregunta${nAb === 1 ? '' : 's'} abierta${nAb === 1 ? '' : 's'} de comprensión`);

        const ejemplos = [];
        let numEj = 1;
        if (nMult > 0) {
            ejemplos.push(`${numEj++}. Escribe aquí la pregunta de opción múltiple\nA) Primera opción\nB) Segunda opción\nC) Tercera opción\nD) Cuarta opción\nCorrecta: A\nPuntos: ${ptsDefault}`);
        }
        if (nVf > 0) {
            ejemplos.push(`${numEj++}. Escribe aquí una afirmación de Verdadero o Falso\nTipo: V/F\nCorrecta: Verdadero\nPuntos: ${ptsDefault}`);
        }
        if (nAb > 0) {
            ejemplos.push(`${numEj++}. Escribe aquí una pregunta abierta de comprensión\nTipo: Abierta\nPuntos: ${ptsDefault}`);
        }

        return `Elabora un cuestionario de estudio educativo en español con ${total} preguntas sobre el tema: "${tema || 'El Camino a Cristo'}".

Incluye: ${partes.join(', ')}.

Por favor escribe las preguntas usando este formato sencillo (sin texto extra al inicio ni al final):

${ejemplos.join('\n\n')}`;
    }

    function parsearPreguntasImportadas(textoRaw, puntosDefault = 10) {
        const ptsDef = Math.max(1, Number(puntosDefault) || 10);
        const raw = String(textoRaw || '').trim();
        if (!raw) return [];

        // 1. Intentar detectar bloque JSON si la IA devolvió JSON
        const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
        const candidatoJson = (jsonMatch ? jsonMatch[1] : raw).trim();
        if (candidatoJson.startsWith('[') && candidatoJson.endsWith(']')) {
            try {
                const arr = JSON.parse(candidatoJson);
                if (Array.isArray(arr) && arr.length > 0) {
                    const out = [];
                    arr.forEach((item, i) => {
                        const enunciado = String(item.enunciado || item.pregunta || item.question || '').trim();
                        if (!enunciado) return;
                        const pts = Math.max(1, Number(item.puntos || item.points) || ptsDef);
                        const tipoRaw = String(item.tipo || item.type || '').toLowerCase();
                        const ops = Array.isArray(item.opciones || item.options)
                            ? (item.opciones || item.options).map(o => String(o || '').trim()).filter(Boolean).slice(0, 6)
                            : [];
                        if (tipoRaw.includes('abierta') || tipoRaw === 'open' || (ops.length === 0 && !tipoRaw.includes('vf') && !tipoRaw.includes('verdadero'))) {
                            if (!tipoRaw.includes('vf') && !tipoRaw.includes('verdadero') && ops.length < 2) {
                                const corrStr = String(item.correcta ?? item.respuesta ?? '').toLowerCase();
                                if (corrStr === 'verdadero' || corrStr === 'falso' || corrStr === 'true' || corrStr === 'false') {
                                    out.push({
                                        id: 'p_' + Date.now() + '_' + (i + 1) + '_' + Math.random().toString(36).slice(2, 5),
                                        tipo: 'vf',
                                        enunciado,
                                        opciones: ['Verdadero', 'Falso'],
                                        correcta: (corrStr === 'falso' || corrStr === 'false') ? 'Falso' : 'Verdadero',
                                        puntos: pts
                                    });
                                    return;
                                }
                                out.push({
                                    id: 'p_' + Date.now() + '_' + (i + 1) + '_' + Math.random().toString(36).slice(2, 5),
                                    tipo: 'abierta',
                                    enunciado,
                                    opciones: [],
                                    correcta: '',
                                    puntos: pts
                                });
                                return;
                            }
                        }
                        if (tipoRaw.includes('vf') || tipoRaw.includes('verdadero') || (ops.length === 2 && /verdadero/i.test(ops[0]) && /falso/i.test(ops[1]))) {
                            const cStr = String(item.correcta ?? item.respuesta ?? 'Verdadero').toLowerCase();
                            out.push({
                                id: 'p_' + Date.now() + '_' + (i + 1) + '_' + Math.random().toString(36).slice(2, 5),
                                tipo: 'vf',
                                enunciado,
                                opciones: ['Verdadero', 'Falso'],
                                correcta: (cStr.includes('falso') || cStr === 'f' || cStr === 'false' || cStr === '1') ? 'Falso' : 'Verdadero',
                                puntos: pts
                            });
                            return;
                        }
                        if (ops.length >= 2) {
                            let idxCorr = 0;
                            const cVal = item.correcta ?? item.respuesta ?? 0;
                            if (typeof cVal === 'number') {
                                idxCorr = Math.max(0, Math.min(ops.length - 1, cVal));
                            } else {
                                const s = String(cVal).trim().toUpperCase();
                                const letIdx = ['A', 'B', 'C', 'D', 'E', 'F'].indexOf(s.charAt(0));
                                if (letIdx >= 0 && letIdx < ops.length) idxCorr = letIdx;
                            }
                            out.push({
                                id: 'p_' + Date.now() + '_' + (i + 1) + '_' + Math.random().toString(36).slice(2, 5),
                                tipo: 'multiple',
                                enunciado,
                                opciones: ops,
                                correcta: idxCorr,
                                puntos: pts
                            });
                        }
                    });
                    if (out.length > 0) return out;
                }
            } catch (e) {}
        }

        // 2. Parsear texto estructurado (de cualquier IA, Word o WhatsApp)
        const limpio = raw
            .replace(/\r\n/g, '\n')
            .replace(/```[a-z]*\n?/gi, '')
            .replace(/```/g, '')
            .replace(/\*\*/g, '')
            .replace(/^\s*#{1,4}\s*/gm, '');

        const lineas = limpio.split('\n');
        const bloques = [];
        let actual = [];

        const esInicioPregunta = (ln) => /^\s*(?:pregunta\s*\d*\s*[:.\-)]|p\d+\s*[:.\-)]|\d{1,3}\s*[.)\-:])\s+\S/i.test(ln);
        const esSeparador = (ln) => /^\s*[-_*=]{3,}\s*$/.test(ln);

        for (let i = 0; i < lineas.length; i++) {
            const ln = lineas[i];
            if (esSeparador(ln)) {
                if (actual.length) { bloques.push(actual); actual = []; }
                continue;
            }
            if (esInicioPregunta(ln) && actual.some(x => x.trim() !== '')) {
                bloques.push(actual);
                actual = [ln];
                continue;
            }
            if (ln.trim() === '') {
                // Si el bloque ya tiene líneas de cierre (Correcta/Puntos/Tipo Abierta), cortar aquí
                const yaCerro = actual.some(x => /^\s*(?:correcta|respuesta|clave|puntos|pts)\s*[:=]/i.test(x) || /^\s*tipo\s*[:=]\s*abierta/i.test(x));
                if (yaCerro && actual.length) {
                    bloques.push(actual);
                    actual = [];
                }
                continue;
            }
            actual.push(ln);
        }
        if (actual.some(x => x.trim() !== '')) bloques.push(actual);

        const resultado = [];
        const letrasMap = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 5 };

        bloques.forEach((bLineas, bi) => {
            let enunciadoPartes = [];
            const opciones = [];
            let tipoDeclarado = '';
            let correctaRaw = '';
            let marcadaEnOpcion = -1;
            let puntos = ptsDef;

            bLineas.forEach(rawLn => {
                const ln = rawLn.trim();
                if (!ln) return;

                // Puntos
                const mPts = ln.match(/^(?:puntos|puntaje|valor|pts)\s*[:=]\s*(\d+)/i);
                if (mPts) {
                    puntos = Math.max(1, Math.min(100, Number(mPts[1]) || ptsDef));
                    return;
                }

                // Tipo
                const mTipo = ln.match(/^tipo\s*[:=]\s*(.+)$/i);
                if (mTipo) {
                    tipoDeclarado = mTipo[1].trim().toLowerCase();
                    return;
                }

                // Respuesta correcta
                const mCorr = ln.match(/^(?:respuesta\s+correcta|correcta|respuesta|clave|r\/)\s*[:=]\s*(.+)$/i);
                if (mCorr) {
                    correctaRaw = mCorr[1].trim();
                    return;
                }

                // Opción A) / A. / - A) / (A)
                const mOp = ln.match(/^(?:[-•*]\s*)?\(?([A-Fa-f])\s*[.)\-:]\s*(.+)$/);
                if (mOp) {
                    let txtOp = mOp[2].trim();
                    if (/[*✅✓]$/.test(txtOp) || /\(correcta\)/i.test(txtOp)) {
                        marcadaEnOpcion = opciones.length;
                        txtOp = txtOp.replace(/\(correcta\)/ig, '').replace(/[*✅✓]+$/g, '').trim();
                    }
                    if (txtOp) opciones.push(txtOp);
                    return;
                }

                // Enunciado (quitar prefijo numérico 1. / Pregunta 1:)
                if (opciones.length === 0) {
                    let cleanEn = ln.replace(/^(?:pregunta\s*\d*\s*[:.\-)]|p\d+\s*[:.\-)]|\d{1,3}\s*[.)\-:])\s*/i, '');
                    const mInlinePts = cleanEn.match(/[\[(]\s*(\d+)\s*(?:pts|puntos)\s*[\])]/i);
                    if (mInlinePts) {
                        puntos = Math.max(1, Math.min(100, Number(mInlinePts[1]) || ptsDef));
                        cleanEn = cleanEn.replace(mInlinePts[0], '').trim();
                    }
                    if (/\[(?:v\/f|verdadero\s*\/\s*falso)\]/i.test(cleanEn)) {
                        tipoDeclarado = 'vf';
                        cleanEn = cleanEn.replace(/\[(?:v\/f|verdadero\s*\/\s*falso)\]/ig, '').trim();
                    } else if (/\[abierta\]/i.test(cleanEn)) {
                        tipoDeclarado = 'abierta';
                        cleanEn = cleanEn.replace(/\[abierta\]/ig, '').trim();
                    }
                    if (cleanEn) enunciadoPartes.push(cleanEn);
                }
            });

            const enunciado = enunciadoPartes.join(' ').trim();
            if (!enunciado || enunciado.length < 3) return;

            const uid = 'p_' + Date.now() + '_' + (bi + 1) + '_' + Math.random().toString(36).slice(2, 5);
            const esVfPorOps = opciones.length === 2 && /^verdadero\b/i.test(opciones[0]) && /^falso\b/i.test(opciones[1]);
            const esVfPorResp = opciones.length === 0 && /^(verdadero|falso|v|f)\b/i.test(correctaRaw);

            if (tipoDeclarado.includes('vf') || tipoDeclarado.includes('v/f') || tipoDeclarado.includes('verdadero') || esVfPorOps || esVfPorResp) {
                const esFalso = /^(falso|f|b)\b/i.test(correctaRaw) || (esVfPorOps && marcadaEnOpcion === 1);
                resultado.push({
                    id: uid,
                    tipo: 'vf',
                    enunciado,
                    opciones: ['Verdadero', 'Falso'],
                    correcta: esFalso ? 'Falso' : 'Verdadero',
                    puntos
                });
                return;
            }

            if (opciones.length >= 2 && !tipoDeclarado.includes('abierta')) {
                let idxCorr = marcadaEnOpcion >= 0 ? marcadaEnOpcion : 0;
                if (correctaRaw) {
                    const mLet = correctaRaw.match(/^\(?([A-Fa-f])(?:\b|[.)\-:])/i);
                    if (mLet && letrasMap[mLet[1].toUpperCase()] !== undefined) {
                        const cand = letrasMap[mLet[1].toUpperCase()];
                        if (cand < opciones.length) idxCorr = cand;
                    } else {
                        const matchTxt = opciones.findIndex(o => o.toLowerCase() === correctaRaw.toLowerCase());
                        if (matchTxt >= 0) idxCorr = matchTxt;
                    }
                }
                resultado.push({
                    id: uid,
                    tipo: 'multiple',
                    enunciado,
                    opciones: opciones.slice(0, 6),
                    correcta: idxCorr,
                    puntos
                });
                return;
            }

            // Pregunta abierta
            resultado.push({
                id: uid,
                tipo: 'abierta',
                enunciado,
                opciones: [],
                correcta: '',
                puntos
            });
        });

        return resultado;
    }

    function abrirModalImportarIA(container, state, api) {
        const { esc, toast } = api;
        const prev = document.getElementById('gmExImportIAModal');
        if (prev) prev.remove();

        const temaInicial = (draft?.titulo || '').trim();
        const modal = document.createElement('div');
        modal.id = 'gmExImportIAModal';
        modal.style.cssText = 'position:fixed;inset:0;z-index:100040;background:rgba(7,25,45,0.78);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:0.85rem;box-sizing:border-box;font-family:Inter,sans-serif;';

        modal.innerHTML = `
            <div style="width:min(720px,96vw);max-height:92vh;overflow-y:auto;background:#ffffff;border-radius:1.3rem;border:2px solid #c99d3b;box-shadow:0 26px 65px rgba(0,0,0,0.45);display:flex;flex-direction:column;">
                <!-- Header -->
                <div style="background:linear-gradient(135deg,#07192d 0%,#0b2b4f 100%);padding:1rem 1.3rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;border-bottom:3px solid #c99d3b;">
                    <div>
                        <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:#f4d37a;font-weight:800;">Asistente Rápido del Profesor</div>
                        <h4 style="margin:0.15rem 0 0;color:#ffffff;font-size:1.08rem;display:flex;align-items:center;gap:0.45rem;">
                            <i class="fas fa-magic" style="color:#f4d37a;"></i> Importar Preguntas con IA o Texto
                        </h4>
                    </div>
                    <button type="button" id="gmImpBtnCerrar" aria-label="Cerrar" style="width:36px;height:36px;border-radius:50%;border:none;background:rgba(255,255,255,0.16);color:#fff;font-size:1.3rem;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">&times;</button>
                </div>

                <div style="padding:1.2rem 1.3rem;display:flex;flex-direction:column;gap:1.05rem;">
                    <!-- PASO 1 -->
                    <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-left:4px solid #0b2b4f;border-radius:1rem;padding:1rem;">
                        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.55rem;">
                            <span style="width:24px;height:24px;border-radius:50%;background:#0b2b4f;color:#f4d37a;font-size:0.78rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">1</span>
                            <strong style="color:#0b1c30;font-size:0.93rem;">Pídele las preguntas a tu IA favorita (opcional)</strong>
                        </div>
                        <p style="margin:0 0 0.75rem;font-size:0.8rem;color:#64748b;line-height:1.45;">
                            Funciona con <strong>cualquier IA</strong> (ChatGPT, Gemini, Claude, DeepSeek). Si ya tienes preguntas en Word o WhatsApp, pasa directo al <strong>Paso 2</strong>.
                        </p>

                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:0.55rem;margin-bottom:0.75rem;">
                            <div style="grid-column:1 / -1;">
                                <label style="display:block;font-size:0.76rem;font-weight:700;color:#334155;margin-bottom:0.2rem;">Tema o capítulo</label>
                                <input type="text" id="gmImpTema" value="${esc(temaInicial)}" placeholder="Ej: El Camino a Cristo - Capítulos 1 al 3" style="width:100%;padding:0.58rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.88rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                            </div>
                            <div>
                                <label style="display:block;font-size:0.74rem;font-weight:700;color:#334155;margin-bottom:0.2rem;">Múltiples</label>
                                <input type="number" id="gmImpMult" min="0" max="50" value="5" style="width:100%;padding:0.52rem 0.65rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.86rem;box-sizing:border-box;" />
                            </div>
                            <div>
                                <label style="display:block;font-size:0.74rem;font-weight:700;color:#334155;margin-bottom:0.2rem;">Verdadero / Falso</label>
                                <input type="number" id="gmImpVf" min="0" max="30" value="3" style="width:100%;padding:0.52rem 0.65rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.86rem;box-sizing:border-box;" />
                            </div>
                            <div>
                                <label style="display:block;font-size:0.74rem;font-weight:700;color:#334155;margin-bottom:0.2rem;">Abiertas</label>
                                <input type="number" id="gmImpAb" min="0" max="20" value="2" style="width:100%;padding:0.52rem 0.65rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.86rem;box-sizing:border-box;" />
                            </div>
                            <div>
                                <label style="display:block;font-size:0.74rem;font-weight:700;color:#334155;margin-bottom:0.2rem;">Puntos c/u</label>
                                <input type="number" id="gmImpPts" min="1" max="100" value="10" style="width:100%;padding:0.52rem 0.65rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.86rem;box-sizing:border-box;" />
                            </div>
                        </div>

                        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
                            <button type="button" id="gmImpBtnCopiar" style="border:none;background:linear-gradient(135deg,#0b2b4f 0%,#153a63 100%);color:#f4d37a;padding:0.58rem 1.05rem;border-radius:999px;font-size:0.82rem;font-weight:800;cursor:pointer;">
                                <i class="fas fa-copy"></i> Copiar instrucción lista
                            </button>
                            <span style="font-size:0.74rem;color:#64748b;font-weight:600;">O copiar y abrir:</span>
                            <button type="button" data-open-ai="https://chatgpt.com/" style="border:1px solid #cbd5e1;background:#fff;color:#0b1c30;padding:0.38rem 0.72rem;border-radius:999px;font-size:0.75rem;font-weight:700;cursor:pointer;">ChatGPT</button>
                            <button type="button" data-open-ai="https://gemini.google.com/" style="border:1px solid #cbd5e1;background:#fff;color:#0b1c30;padding:0.38rem 0.72rem;border-radius:999px;font-size:0.75rem;font-weight:700;cursor:pointer;">Gemini</button>
                            <button type="button" data-open-ai="https://claude.ai/" style="border:1px solid #cbd5e1;background:#fff;color:#0b1c30;padding:0.38rem 0.72rem;border-radius:999px;font-size:0.75rem;font-weight:700;cursor:pointer;">Claude</button>
                            <button type="button" data-open-ai="https://chat.deepseek.com/" style="border:1px solid #cbd5e1;background:#fff;color:#0b1c30;padding:0.38rem 0.72rem;border-radius:999px;font-size:0.75rem;font-weight:700;cursor:pointer;">DeepSeek</button>
                        </div>
                        <div id="gmImpCopiadoMsg" style="display:none;margin-top:0.55rem;font-size:0.78rem;font-weight:700;color:#166534;background:#dcfce7;padding:0.42rem 0.75rem;border-radius:0.6rem;">
                            <i class="fas fa-check-circle"></i> ¡Instrucción copiada! Pégala en la IA, copia su respuesta y pégala abajo en el Paso 2.
                        </div>
                    </div>

                    <!-- PASO 2 -->
                    <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-left:4px solid #c99d3b;border-radius:1rem;padding:1rem;">
                        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">
                            <span style="width:24px;height:24px;border-radius:50%;background:#c99d3b;color:#07192d;font-size:0.78rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">2</span>
                            <strong style="color:#0b1c30;font-size:0.93rem;">Pega aquí las preguntas generadas</strong>
                        </div>
                        <textarea id="gmImpTextarea" rows="7" placeholder="Pega aquí la respuesta de la IA o tus preguntas de Word/WhatsApp...&#10;&#10;Ejemplo:&#10;1. ¿Cuál es el lema de Guías Mayores?&#10;A) El amor de Cristo me motiva&#10;B) Salvación y servicio&#10;C) Por la gracia de Dios&#10;D) Siempre listos&#10;Correcta: A" style="width:100%;padding:0.75rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.86rem;font-family:Inter,sans-serif;box-sizing:border-box;resize:vertical;line-height:1.45;"></textarea>

                        <div id="gmImpPreview" style="margin-top:0.6rem;padding:0.55rem 0.8rem;border-radius:0.7rem;background:#f1f5f9;color:#475569;font-size:0.8rem;font-weight:600;">
                            <i class="fas fa-info-circle"></i> Pega el texto arriba para ver cuántas preguntas se detectan automáticamente.
                        </div>

                        <div style="display:flex;flex-wrap:wrap;gap:0.85rem;margin-top:0.75rem;font-size:0.81rem;color:#334155;">
                            <label style="display:inline-flex;align-items:center;gap:0.4rem;cursor:pointer;font-weight:700;">
                                <input type="radio" name="gmImpModo" value="agregar" checked style="accent-color:#0b2b4f;" />
                                <span>➕ Agregar al final (conserva las que ya tienes)</span>
                            </label>
                            <label style="display:inline-flex;align-items:center;gap:0.4rem;cursor:pointer;font-weight:600;">
                                <input type="radio" name="gmImpModo" value="reemplazar" style="accent-color:#b91c1c;" />
                                <span>🔄 Reemplazar preguntas actuales</span>
                            </label>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div style="display:flex;justify-content:flex-end;gap:0.6rem;flex-wrap:wrap;">
                        <button type="button" id="gmImpBtnCancelar" style="border:1.5px solid #cbd5e1;background:#f8fafc;color:#475569;padding:0.72rem 1.2rem;border-radius:999px;font-size:0.86rem;font-weight:700;cursor:pointer;">Cancelar</button>
                        <button type="button" id="gmImpBtnAplicar" disabled style="border:none;background:linear-gradient(135deg,#16a34a 0%,#15803d 100%);color:#fff;padding:0.75rem 1.45rem;border-radius:999px;font-size:0.88rem;font-weight:800;cursor:not-allowed;opacity:0.55;">
                            <i class="fas fa-check-circle"></i> Cargar preguntas al examen
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const cerrar = () => modal.remove();
        modal.querySelector('#gmImpBtnCerrar')?.addEventListener('click', cerrar);
        modal.querySelector('#gmImpBtnCancelar')?.addEventListener('click', cerrar);
        modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); });

        const obtenerPromptActual = () => {
            const tema = (modal.querySelector('#gmImpTema')?.value || '').trim();
            const nM = Math.max(0, Number(modal.querySelector('#gmImpMult')?.value) || 0);
            const nV = Math.max(0, Number(modal.querySelector('#gmImpVf')?.value) || 0);
            const nA = Math.max(0, Number(modal.querySelector('#gmImpAb')?.value) || 0);
            const pts = Math.max(1, Number(modal.querySelector('#gmImpPts')?.value) || 10);
            return construirPromptIA(tema, nM || (nV === 0 && nA === 0 ? 5 : 0), nV, nA, pts);
        };

        const copiarPrompt = async () => {
            const txt = obtenerPromptActual();
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(txt);
                } else {
                    const tmp = document.createElement('textarea');
                    tmp.value = txt;
                    document.body.appendChild(tmp);
                    tmp.select();
                    document.execCommand('copy');
                    tmp.remove();
                }
            } catch (e) {}
            const msg = modal.querySelector('#gmImpCopiadoMsg');
            if (msg) msg.style.display = 'block';
        };

        modal.querySelector('#gmImpBtnCopiar')?.addEventListener('click', copiarPrompt);
        modal.querySelectorAll('[data-open-ai]').forEach(btn => {
            btn.addEventListener('click', async () => {
                await copiarPrompt();
                window.open(btn.getAttribute('data-open-ai'), '_blank', 'noopener,noreferrer');
            });
        });

        let detectadas = [];
        const actualizarPreview = () => {
            const raw = modal.querySelector('#gmImpTextarea')?.value || '';
            const ptsDef = Math.max(1, Number(modal.querySelector('#gmImpPts')?.value) || 10);
            detectadas = parsearPreguntasImportadas(raw, ptsDef);

            const prevBox = modal.querySelector('#gmImpPreview');
            const btnAp = modal.querySelector('#gmImpBtnAplicar');
            if (detectadas.length > 0) {
                const cM = detectadas.filter(p => p.tipo === 'multiple').length;
                const cV = detectadas.filter(p => p.tipo === 'vf').length;
                const cA = detectadas.filter(p => p.tipo === 'abierta').length;
                const totPts = detectadas.reduce((a, p) => a + (Number(p.puntos) || 0), 0);
                if (prevBox) {
                    prevBox.style.background = '#dcfce7';
                    prevBox.style.color = '#166534';
                    prevBox.innerHTML = `<i class="fas fa-check-circle"></i> <strong>Detectadas: ${detectadas.length} pregunta${detectadas.length === 1 ? '' : 's'}</strong> (${cM} múltiples · ${cV} V/F · ${cA} abiertas · ${totPts} pts)`;
                }
                if (btnAp) {
                    btnAp.disabled = false;
                    btnAp.style.opacity = '1';
                    btnAp.style.cursor = 'pointer';
                    btnAp.innerHTML = `<i class="fas fa-check-circle"></i> Cargar ${detectadas.length} pregunta${detectadas.length === 1 ? '' : 's'}`;
                }
            } else {
                if (prevBox) {
                    prevBox.style.background = raw.trim() ? '#fef3c7' : '#f1f5f9';
                    prevBox.style.color = raw.trim() ? '#92400e' : '#475569';
                    prevBox.innerHTML = raw.trim()
                        ? '<i class="fas fa-exclamation-triangle"></i> Aún no se detectan preguntas válidas. Asegúrate de numerarlas (1., 2., 3...) o usar el formato del Paso 1.'
                        : '<i class="fas fa-info-circle"></i> Pega el texto arriba para ver cuántas preguntas se detectan automáticamente.';
                }
                if (btnAp) {
                    btnAp.disabled = true;
                    btnAp.style.opacity = '0.55';
                    btnAp.style.cursor = 'not-allowed';
                    btnAp.innerHTML = '<i class="fas fa-check-circle"></i> Cargar preguntas al examen';
                }
            }
        };

        modal.querySelector('#gmImpTextarea')?.addEventListener('input', actualizarPreview);
        modal.querySelector('#gmImpPts')?.addEventListener('input', actualizarPreview);

        modal.querySelector('#gmImpBtnAplicar')?.addEventListener('click', () => {
            if (detectadas.length === 0) return;
            const modo = modal.querySelector('input[name="gmImpModo"]:checked')?.value || 'agregar';
            const soloVaciaInicial = draft.preguntas.length === 1
                && !draft.preguntas[0].enunciado.trim()
                && (draft.preguntas[0].tipo !== 'multiple' || draft.preguntas[0].opciones.every(o => !o.trim()));

            if (modo === 'reemplazar' || soloVaciaInicial) {
                draft.preguntas = detectadas;
            } else {
                draft.preguntas = draft.preguntas.concat(detectadas);
            }

            cerrar();
            renderExamenes(container, state, api);
            toast(`<i class="fas fa-magic"></i> ¡${detectadas.length} pregunta${detectadas.length === 1 ? '' : 's'} cargada${detectadas.length === 1 ? '' : 's'}! Revísalas y guarda el examen.`);
            document.getElementById('gmExPreguntasList')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    window._gmLmsRenderExamenes = renderExamenes;
    window._gmLmsParsearPreguntas = parsearPreguntasImportadas;
})();
