/* ==========================================================================
   PANEL ADMINISTRATIVO: LMS DE EVALUACIONES · GUÍAS MAYORES
   Tablas dedicadas en Supabase:
   - public.gm_lms_grupos
   - public.gm_lms_estudiantes
   - public.gm_lms_examenes
   - public.gm_lms_respuestas
   ========================================================================== */
(function () {
    const T_GRUPOS = 'gm_lms_grupos';
    const T_ESTUDIANTES = 'gm_lms_estudiantes';
    const T_EXAMENES = 'gm_lms_examenes';
    const T_RESPUESTAS = 'gm_lms_respuestas';

    const state = {
        tab: 'estudiantes', // 'estudiantes' | 'examenes' | 'resultados'
        grupos: [],
        estudiantes: [],
        examenes: [],
        respuestas: [],
        editGrupoId: null,
        editEstudianteId: null,
        guardando: false
    };

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function toast(msg, bg = '#15803d') {
        if (typeof window.mostrarToastAnuncios === 'function') {
            window.mostrarToastAnuncios(msg, bg);
            return;
        }
        const t = document.createElement('div');
        t.style.cssText = `position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:${bg};color:#fff;padding:0.8rem 1.6rem;border-radius:2rem;font-weight:600;z-index:100025;font-family:Inter,sans-serif;box-shadow:0 8px 25px rgba(0,0,0,0.25);`;
        t.innerHTML = msg;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2500);
    }

    function alerta(msg) {
        if (typeof window.mostrarAlertaAdmin === 'function') {
            window.mostrarAlertaAdmin(msg);
        } else {
            alert(msg.replace(/<[^>]+>/g, ''));
        }
    }

    function confirmar(msg, titulo, cb) {
        if (typeof window.mostrarConfirmAdmin === 'function') {
            window.mostrarConfirmAdmin(msg, titulo, cb);
        } else if (confirm(msg.replace(/<[^>]+>/g, ''))) {
            cb();
        }
    }

    function setEstado(html, color = '#86efac') {
        const el = document.getElementById('gmLmsEstadoNube');
        if (!el) return;
        el.innerHTML = html;
        el.style.color = color;
    }

    function generarPin4() {
        return String(Math.floor(1000 + Math.random() * 9000));
    }

    async function cargarTodoLms() {
        if (!window.supabaseClient) {
            setEstado('<i class="fas fa-exclamation-triangle"></i> Sin conexión a Supabase', '#fca5a5');
            renderTabActual();
            return;
        }
        setEstado('<i class="fas fa-spinner fa-spin"></i> Sincronizando con Supabase...', '#fde68a');
        try {
            const [rGrp, rEst, rEx, rRes] = await Promise.all([
                window.supabaseClient.from(T_GRUPOS).select('*').order('orden', { ascending: true }).order('creado_en', { ascending: true }),
                window.supabaseClient.from(T_ESTUDIANTES).select('*').order('nombre', { ascending: true }),
                window.supabaseClient.from(T_EXAMENES).select('*').order('creado_en', { ascending: false }),
                window.supabaseClient.from(T_RESPUESTAS).select('*').order('enviado_en', { ascending: false })
            ]);
            if (rGrp.error) throw rGrp.error;
            if (rEst.error) throw rEst.error;
            if (rEx.error) throw rEx.error;
            if (rRes.error) throw rRes.error;

            state.grupos = Array.isArray(rGrp.data) ? rGrp.data : [];
            state.estudiantes = Array.isArray(rEst.data) ? rEst.data : [];
            state.examenes = Array.isArray(rEx.data) ? rEx.data : [];
            state.respuestas = Array.isArray(rRes.data) ? rRes.data : [];

            setEstado(`<i class="fas fa-check-circle"></i> Conectado · ${state.estudiantes.length} estudiantes · ${state.grupos.length} grupos · ${state.examenes.length} exámenes`, '#86efac');
            actualizarContadoresTabs();
            renderTabActual();
        } catch (err) {
            console.error('❌ Error cargando LMS Guías Mayores:', err);
            setEstado('<i class="fas fa-exclamation-triangle"></i> Error cargando datos de Supabase', '#fca5a5');
            renderTabActual();
        }
    }

    function actualizarContadoresTabs() {
        const cEst = document.getElementById('gmLmsCountEst');
        const cEx = document.getElementById('gmLmsCountEx');
        const cRes = document.getElementById('gmLmsCountRes');
        const pendientes = state.respuestas.filter(r => r.estado_revision === 'pendiente_revision').length;
        if (cEst) cEst.textContent = String(state.estudiantes.length);
        if (cEx) cEx.textContent = String(state.examenes.length);
        if (cRes) cRes.textContent = pendientes > 0 ? `${state.respuestas.length} (${pendientes} pend.)` : String(state.respuestas.length);
    }

    function cambiarTab(tabName) {
        state.tab = tabName;
        document.querySelectorAll('[data-gm-lms-tab]').forEach(btn => {
            const active = btn.getAttribute('data-gm-lms-tab') === tabName;
            btn.style.background = active ? '#ffffff' : 'transparent';
            btn.style.color = active ? '#0b2b4f' : '#64748b';
            btn.style.borderTop = active ? '3px solid #c99d3b' : '3px solid transparent';
        });
        renderTabActual();
    }

    function renderTabActual() {
        const body = document.getElementById('gmLmsTabBody');
        if (!body) return;

        if (state.tab === 'estudiantes') {
            renderTabEstudiantesYGrupos(body);
        } else if (state.tab === 'examenes') {
            if (typeof window._gmLmsRenderExamenes === 'function') {
                window._gmLmsRenderExamenes(body, state, apiCompartida);
            } else {
                body.innerHTML = `
                    <div style="text-align:center;padding:3rem 1.5rem;background:#fff;border-radius:1.2rem;border:1px dashed #cbd5e1;color:#475569;">
                        <i class="fas fa-file-signature" style="font-size:2.4rem;color:#c99d3b;margin-bottom:0.8rem;display:block;"></i>
                        <h4 style="margin:0 0 0.4rem;color:#0b1c30;">Módulo de Exámenes</h4>
                        <p style="margin:0;font-size:0.9rem;">Aquí se integrará el creador y gestor de exámenes en el <strong>Módulo 3</strong>.</p>
                    </div>`;
            }
        } else if (state.tab === 'resultados') {
            if (typeof window._gmLmsRenderResultados === 'function') {
                window._gmLmsRenderResultados(body, state, apiCompartida);
            } else {
                body.innerHTML = `
                    <div style="text-align:center;padding:3rem 1.5rem;background:#fff;border-radius:1.2rem;border:1px dashed #cbd5e1;color:#475569;">
                        <i class="fas fa-chart-bar" style="font-size:2.4rem;color:#c99d3b;margin-bottom:0.8rem;display:block;"></i>
                        <h4 style="margin:0 0 0.4rem;color:#0b1c30;">Módulo de Revisión de Resultados</h4>
                        <p style="margin:0;font-size:0.9rem;">Aquí se integrará la revisión de entregas y calificación en el <strong>Módulo 5</strong>.</p>
                    </div>`;
            }
        }
    }

    // ==================== TAB 1: ESTUDIANTES Y GRUPOS ====================
    function renderTabEstudiantesYGrupos(container) {
        const editGrp = state.editGrupoId ? state.grupos.find(g => g.id === state.editGrupoId) : null;
        const editEst = state.editEstudianteId ? state.estudiantes.find(e => e.id === state.editEstudianteId) : null;
        const estGruposSel = new Set(Array.isArray(editEst?.grupos) ? editEst.grupos : []);

        const grupoMap = new Map(state.grupos.map(g => [g.id, g]));

        container.innerHTML = `
            <!-- SECCIÓN A: GRUPOS / CLASES -->
            <div style="background:#ffffff;border-radius:1.25rem;padding:1.4rem;margin-bottom:1.4rem;border:1px solid #e2e8f0;border-top:4px solid #0b2b4f;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
                    <div>
                        <h4 style="margin:0;color:#0b1c30;font-size:1.05rem;display:flex;align-items:center;gap:0.45rem;">
                            <i class="fas fa-layer-group" style="color:#c99d3b;"></i> 1. Grupos / Clases del Club (${state.grupos.length})
                        </h4>
                        <p style="margin:0.2rem 0 0;font-size:0.82rem;color:#64748b;">Divide a los miembros por grupo para que a cada persona solo le salgan los exámenes que le corresponden.</p>
                    </div>
                </div>

                <!-- Form Crear/Editar Grupo -->
                <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:1rem;padding:1rem;margin-bottom:1rem;">
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0.75rem;align-items:end;">
                        <div>
                            <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Nombre del grupo *</label>
                            <input type="text" id="gmLmsGrupoNombre" maxlength="80" value="${esc(editGrp ? editGrp.nombre : '')}" placeholder="Ej: Especialidad Primeros Auxilios" style="width:100%;padding:0.62rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                        </div>
                        <div>
                            <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Descripción corta (opcional)</label>
                            <input type="text" id="gmLmsGrupoDesc" maxlength="160" value="${esc(editGrp ? editGrp.descripcion : '')}" placeholder="Para quién es este grupo..." style="width:100%;padding:0.62rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.88rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                        </div>
                        <div style="display:flex;gap:0.5rem;align-items:center;">
                            <div>
                                <label style="display:block;font-size:0.78rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Color</label>
                                <input type="color" id="gmLmsGrupoColor" value="${esc(editGrp ? (editGrp.color || '#0b2b4f') : '#0b2b4f')}" style="width:46px;height:40px;border:1.5px solid #cbd5e1;border-radius:0.65rem;cursor:pointer;padding:2px;background:#fff;" />
                            </div>
                            <button type="button" id="gmLmsBtnGuardarGrupo" style="flex:1;height:40px;background:#0b2b4f;color:#fff;border:none;border-radius:999px;font-weight:700;font-size:0.84rem;cursor:pointer;padding:0 1rem;white-space:nowrap;">
                                <i class="fas ${editGrp ? 'fa-save' : 'fa-plus'}"></i> ${editGrp ? 'Guardar grupo' : 'Crear grupo'}
                            </button>
                            ${editGrp ? `<button type="button" id="gmLmsBtnCancelarGrupo" style="height:40px;background:#e2e8f0;color:#334155;border:none;border-radius:999px;font-weight:700;font-size:0.8rem;cursor:pointer;padding:0 0.85rem;">Cancelar</button>` : ''}
                        </div>
                    </div>
                </div>

                <!-- Lista de Grupos -->
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.75rem;">
                    ${state.grupos.length === 0
                        ? '<p style="color:#64748b;font-size:0.86rem;margin:0;">No hay grupos creados todavía.</p>'
                        : state.grupos.map(g => {
                            const totalEnGrupo = state.estudiantes.filter(e => Array.isArray(e.grupos) && e.grupos.includes(g.id)).length;
                            return `
                            <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-left:5px solid ${esc(g.color || '#0b2b4f')};border-radius:0.9rem;padding:0.85rem 1rem;display:flex;flex-direction:column;justify-content:space-between;gap:0.6rem;">
                                <div>
                                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                                        <strong style="color:#0b1c30;font-size:0.92rem;">${esc(g.nombre)}</strong>
                                        <span style="font-size:0.72rem;font-weight:800;background:#f1f5f9;color:#0b2b4f;padding:0.15rem 0.55rem;border-radius:999px;white-space:nowrap;">${totalEnGrupo} est.</span>
                                    </div>
                                    ${g.descripcion ? `<div style="font-size:0.78rem;color:#64748b;margin-top:0.25rem;">${esc(g.descripcion)}</div>` : ''}
                                </div>
                                <div style="display:flex;gap:0.4rem;justify-content:flex-end;">
                                    <button type="button" data-grp-edit="${esc(g.id)}" style="border:none;background:#fef3c7;color:#92400e;padding:0.3rem 0.65rem;border-radius:999px;font-size:0.74rem;font-weight:700;cursor:pointer;">✏️ Editar</button>
                                    <button type="button" data-grp-del="${esc(g.id)}" style="border:none;background:#fee2e2;color:#b91c1c;padding:0.3rem 0.65rem;border-radius:999px;font-size:0.74rem;font-weight:700;cursor:pointer;">🗑️ Quitar</button>
                                </div>
                            </div>`;
                        }).join('')}
                </div>
            </div>

            <!-- SECCIÓN B: REGISTRAR / EDITAR ESTUDIANTE -->
            <div id="gmLmsFormEstCard" style="background:#ffffff;border-radius:1.25rem;padding:1.4rem;margin-bottom:1.4rem;border:1px solid #e2e8f0;border-top:4px solid #c99d3b;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <h4 style="margin:0 0 0.9rem;color:#0b1c30;font-size:1.05rem;display:flex;align-items:center;gap:0.45rem;">
                    <i class="fas ${editEst ? 'fa-user-edit' : 'fa-user-plus'}" style="color:#c99d3b;"></i>
                    ${editEst ? `Editando Estudiante: ${esc(editEst.nombre)}` : '2. Registrar Nuevo Estudiante'}
                </h4>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.8rem;margin-bottom:0.9rem;">
                    <div>
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Nombre completo *</label>
                        <input type="text" id="gmLmsEstNombre" maxlength="120" value="${esc(editEst ? editEst.nombre : '')}" placeholder="Ej: Juan Sebastián Pérez" style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.9rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                    <div>
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">Número de documento (Login) *</label>
                        <input type="text" id="gmLmsEstDoc" maxlength="30" value="${esc(editEst ? editEst.documento : '')}" placeholder="Ej: 1002345678" style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.9rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                    <div>
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">PIN de acceso (4 dígitos) *</label>
                        <div style="display:flex;gap:0.4rem;">
                            <input type="text" id="gmLmsEstPin" maxlength="8" value="${esc(editEst ? editEst.pin : generarPin4())}" placeholder="4 dígitos" style="flex:1;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.9rem;font-family:monospace;font-weight:700;letter-spacing:0.12em;box-sizing:border-box;" />
                            <button type="button" id="gmLmsBtnGenPin" title="Generar PIN aleatorio" style="background:#f1f5f9;border:1.5px solid #cbd5e1;border-radius:0.8rem;padding:0 0.85rem;cursor:pointer;font-size:0.85rem;font-weight:700;color:#0b2b4f;">🎲</button>
                        </div>
                    </div>
                    <div>
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.25rem;">WhatsApp (opcional)</label>
                        <input type="tel" id="gmLmsEstWa" maxlength="25" value="${esc(editEst ? editEst.whatsapp : '')}" placeholder="Ej: 3001234567" style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-size:0.9rem;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                </div>

                <!-- Asignación de Grupos (Checkboxes) -->
                <div style="margin-bottom:1rem;">
                    <label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:0.45rem;">Grupos asignados (elige uno o varios):</label>
                    <div id="gmLmsEstGruposWrap" style="display:flex;flex-wrap:wrap;gap:0.5rem;">
                        ${state.grupos.length === 0
                            ? '<span style="font-size:0.82rem;color:#94a3b8;">Crea al menos un grupo arriba para asignar estudiantes.</span>'
                            : state.grupos.map(g => {
                                const checked = estGruposSel.has(g.id);
                                return `
                                <label style="display:inline-flex;align-items:center;gap:0.45rem;padding:0.45rem 0.85rem;border-radius:999px;border:1.5px solid ${checked ? (g.color || '#0b2b4f') : '#cbd5e1'};background:${checked ? '#f0f9ff' : '#fff'};cursor:pointer;font-size:0.83rem;font-weight:600;color:#0b1c30;">
                                    <input type="checkbox" class="gm-lms-est-grp-chk" value="${esc(g.id)}" ${checked ? 'checked' : ''} style="accent-color:${esc(g.color || '#0b2b4f')};width:16px;height:16px;cursor:pointer;" />
                                    <span>${esc(g.nombre)}</span>
                                </label>`;
                            }).join('')}
                    </div>
                </div>

                <label style="display:inline-flex;align-items:center;gap:0.45rem;font-size:0.84rem;font-weight:700;color:#0b1c30;cursor:pointer;margin-bottom:1rem;">
                    <input type="checkbox" id="gmLmsEstActivo" ${editEst ? (editEst.activo !== false ? 'checked' : '') : 'checked'} style="width:17px;height:17px;accent-color:#15803d;cursor:pointer;" />
                    <span>Cuenta activa (puede iniciar sesión y presentar exámenes)</span>
                </label>

                <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
                    <button type="button" id="gmLmsBtnGuardarEst" style="flex:1;min-width:220px;background:linear-gradient(135deg,#d4a038 0%,#c99d3b 100%);color:#0b1c30;border:none;padding:0.82rem 1.4rem;border-radius:999px;font-weight:800;font-size:0.92rem;cursor:pointer;box-shadow:0 5px 16px rgba(201,157,59,0.3);">
                        <i class="fas ${editEst ? 'fa-save' : 'fa-user-check'}"></i> ${editEst ? 'Guardar Cambios del Estudiante' : 'Registrar Estudiante en la Nube'}
                    </button>
                    ${editEst ? `<button type="button" id="gmLmsBtnCancelarEst" style="background:#e2e8f0;color:#334155;border:none;padding:0.82rem 1.2rem;border-radius:999px;font-weight:700;font-size:0.86rem;cursor:pointer;">Cancelar edición</button>` : ''}
                </div>
            </div>

            <!-- SECCIÓN C: LISTA DE ESTUDIANTES -->
            <div style="background:#ffffff;border-radius:1.25rem;padding:1.4rem;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
                    <h4 style="margin:0;color:#0b1c30;font-size:1.02rem;display:flex;align-items:center;gap:0.45rem;">
                        <i class="fas fa-users" style="color:#c99d3b;"></i> 3. Estudiantes Registrados (${state.estudiantes.length})
                    </h4>
                    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;flex:1;justify-content:flex-end;min-width:220px;">
                        <select id="gmLmsFiltroGrupo" style="padding:0.5rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.84rem;background:#fff;font-family:Inter,sans-serif;">
                            <option value="todos">Todos los grupos</option>
                            ${state.grupos.map(g => `<option value="${esc(g.id)}">${esc(g.nombre)}</option>`).join('')}
                            <option value="__sin_grupo__">Sin grupo asignado</option>
                        </select>
                        <input type="search" id="gmLmsBuscarEst" placeholder="🔍 Buscar nombre o documento..." style="padding:0.5rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.84rem;flex:1 1 180px;max-width:280px;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                </div>
                <div id="gmLmsListaEstudiantes"></div>
            </div>
        `;

        // Eventos Grupos
        document.getElementById('gmLmsBtnGuardarGrupo')?.addEventListener('click', guardarGrupo);
        document.getElementById('gmLmsBtnCancelarGrupo')?.addEventListener('click', () => {
            state.editGrupoId = null;
            renderTabActual();
        });
        container.querySelectorAll('[data-grp-edit]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.editGrupoId = btn.getAttribute('data-grp-edit');
                renderTabActual();
            });
        });
        container.querySelectorAll('[data-grp-del]').forEach(btn => {
            btn.addEventListener('click', () => eliminarGrupo(btn.getAttribute('data-grp-del')));
        });

        // Eventos Estudiante
        document.getElementById('gmLmsBtnGenPin')?.addEventListener('click', () => {
            const p = document.getElementById('gmLmsEstPin');
            if (p) p.value = generarPin4();
        });
        document.getElementById('gmLmsBtnGuardarEst')?.addEventListener('click', guardarEstudiante);
        document.getElementById('gmLmsBtnCancelarEst')?.addEventListener('click', () => {
            state.editEstudianteId = null;
            renderTabActual();
        });

        // Filtros lista
        const renderListaEst = () => {
            const wrap = document.getElementById('gmLmsListaEstudiantes');
            if (!wrap) return;
            const q = (document.getElementById('gmLmsBuscarEst')?.value || '').trim().toLowerCase();
            const fGrp = document.getElementById('gmLmsFiltroGrupo')?.value || 'todos';

            const filtrados = state.estudiantes.filter(e => {
                const grps = Array.isArray(e.grupos) ? e.grupos : [];
                if (fGrp === '__sin_grupo__' && grps.length > 0) return false;
                if (fGrp !== 'todos' && fGrp !== '__sin_grupo__' && !grps.includes(fGrp)) return false;
                if (q) {
                    const matchNom = (e.nombre || '').toLowerCase().includes(q);
                    const matchDoc = (e.documento || '').toLowerCase().includes(q);
                    if (!matchNom && !matchDoc) return false;
                }
                return true;
            });

            if (filtrados.length === 0) {
                wrap.innerHTML = `
                    <div style="text-align:center;padding:2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                        <i class="fas fa-user-graduate" style="font-size:1.9rem;color:#c99d3b;display:block;margin-bottom:0.5rem;"></i>
                        ${state.estudiantes.length === 0
                            ? 'Aún no hay estudiantes registrados. Agrega el primero usando el formulario de arriba.'
                            : 'No se encontraron estudiantes con ese filtro.'}
                    </div>`;
                return;
            }

            wrap.innerHTML = filtrados.map(e => {
                const grps = Array.isArray(e.grupos) ? e.grupos : [];
                const badgesHtml = grps.length > 0
                    ? grps.map(gid => {
                        const g = grupoMap.get(gid);
                        const label = g ? g.nombre : gid;
                        const col = g ? (g.color || '#0b2b4f') : '#475569';
                        return `<span style="font-size:0.72rem;font-weight:700;padding:0.18rem 0.6rem;border-radius:999px;background:${esc(col)}18;color:${esc(col)};border:1px solid ${esc(col)}40;">${esc(label)}</span>`;
                    }).join('')
                    : '<span style="font-size:0.72rem;color:#94a3b8;font-style:italic;">Sin grupo</span>';

                const waNum = (e.whatsapp || '').replace(/\D/g, '');
                const msgWa = `Hola ${e.nombre} 👋\n\nYa tienes acceso a las *Evaluaciones de Guías Mayores · IASD Belén*.\n\n🪪 *Documento:* ${e.documento}\n🔑 *PIN:* ${e.pin}\n🔗 *Entrar aquí:* https://belen7.com/evaluaciones-guias.html`;
                const waUrl = `https://wa.me/${waNum ? (waNum.length === 10 ? '57' + waNum : waNum) : ''}?text=${encodeURIComponent(msgWa)}`;

                return `
                    <div style="background:${e.activo === false ? '#f8fafc' : '#ffffff'};border:1.5px solid #e2e8f0;border-radius:1rem;padding:0.95rem 1rem;margin-bottom:0.7rem;display:flex;justify-content:space-between;align-items:center;gap:0.85rem;flex-wrap:wrap;opacity:${e.activo === false ? '0.72' : '1'};">
                        <div style="flex:1;min-width:210px;">
                            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.3rem;">
                                <strong style="color:#0b1c30;font-size:0.96rem;">${esc(e.nombre)}</strong>
                                <span style="font-size:0.7rem;font-weight:800;padding:0.14rem 0.55rem;border-radius:999px;background:${e.activo !== false ? '#dcfce7' : '#fee2e2'};color:${e.activo !== false ? '#166534' : '#b91c1c'};">
                                    ${e.activo !== false ? 'Activo' : 'Suspendido'}
                                </span>
                            </div>
                            <div style="font-size:0.82rem;color:#475569;margin-bottom:0.4rem;display:flex;flex-wrap:wrap;gap:0.65rem;">
                                <span><i class="fas fa-id-card" style="color:#c99d3b;"></i> Doc: <strong>${esc(e.documento)}</strong></span>
                                <span><i class="fas fa-key" style="color:#c99d3b;"></i> PIN: <strong class="gm-lms-pin-mask" data-pin="${esc(e.pin)}" style="font-family:monospace;">••••</strong>
                                    <button type="button" data-toggle-pin style="border:none;background:none;color:#0b2b4f;cursor:pointer;font-size:0.78rem;padding:0 0.25rem;" title="Ver / ocultar PIN"><i class="fas fa-eye"></i></button>
                                </span>
                            </div>
                            <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${badgesHtml}</div>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
                            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="background:#16a34a;color:#fff;text-decoration:none;padding:0.4rem 0.78rem;border-radius:999px;font-size:0.76rem;font-weight:700;display:inline-flex;align-items:center;gap:0.35rem;" title="Enviar credenciales por WhatsApp">
                                <i class="fab fa-whatsapp"></i> Enviar acceso
                            </a>
                            <button type="button" data-est-edit="${esc(e.id)}" style="border:none;background:#f0a800;color:#fff;padding:0.4rem 0.78rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">✏️ Editar</button>
                            <button type="button" data-est-toggle="${esc(e.id)}" style="border:none;background:#e2e8f0;color:#334155;padding:0.4rem 0.75rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">${e.activo !== false ? '⏸ Pausar' : '▶ Activar'}</button>
                            <button type="button" data-est-del="${esc(e.id)}" style="border:none;background:#c62828;color:#fff;padding:0.4rem 0.75rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">🗑️</button>
                        </div>
                    </div>`;
            }).join('');

            wrap.querySelectorAll('[data-toggle-pin]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const span = btn.parentElement.querySelector('.gm-lms-pin-mask');
                    if (!span) return;
                    const showing = span.dataset.shown === '1';
                    span.textContent = showing ? '••••' : span.dataset.pin;
                    span.dataset.shown = showing ? '0' : '1';
                });
            });
            wrap.querySelectorAll('[data-est-edit]').forEach(btn => {
                btn.addEventListener('click', () => {
                    state.editEstudianteId = btn.getAttribute('data-est-edit');
                    renderTabActual();
                    document.getElementById('gmLmsFormEstCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });
            wrap.querySelectorAll('[data-est-toggle]').forEach(btn => {
                btn.addEventListener('click', () => toggleActivoEstudiante(btn.getAttribute('data-est-toggle')));
            });
            wrap.querySelectorAll('[data-est-del]').forEach(btn => {
                btn.addEventListener('click', () => eliminarEstudiante(btn.getAttribute('data-est-del')));
            });
        };

        document.getElementById('gmLmsBuscarEst')?.addEventListener('input', renderListaEst);
        document.getElementById('gmLmsFiltroGrupo')?.addEventListener('change', renderListaEst);
        renderListaEst();
    }

    async function guardarGrupo() {
        if (state.guardando || !window.supabaseClient) return;
        const nombre = (document.getElementById('gmLmsGrupoNombre')?.value || '').trim();
        const descripcion = (document.getElementById('gmLmsGrupoDesc')?.value || '').trim();
        const color = document.getElementById('gmLmsGrupoColor')?.value || '#0b2b4f';

        if (!nombre) {
            alerta('⚠️ Escribe el nombre del grupo.');
            return;
        }

        const dup = state.grupos.find(g => g.nombre.toLowerCase() === nombre.toLowerCase() && g.id !== state.editGrupoId);
        if (dup) {
            alerta('⚠️ Ya existe un grupo con ese nombre.');
            return;
        }

        state.guardando = true;
        try {
            const id = state.editGrupoId || ('grp_' + Date.now());
            const payload = {
                id,
                nombre,
                descripcion,
                color,
                orden: state.editGrupoId ? (state.grupos.find(g => g.id === id)?.orden || 0) : (state.grupos.length + 1),
                activo: true
            };
            const { error } = await window.supabaseClient.from(T_GRUPOS).upsert([payload], { onConflict: 'id' });
            if (error) throw error;
            state.editGrupoId = null;
            await cargarTodoLms();
            toast('<i class="fas fa-check-circle"></i> Grupo guardado en Supabase');
        } catch (err) {
            alerta('❌ Error guardando el grupo: ' + (err.message || 'Verifica tu conexión.'));
        } finally {
            state.guardando = false;
        }
    }

    function eliminarGrupo(id) {
        const g = state.grupos.find(x => x.id === id);
        if (!g) return;
        confirmar(
            `¿Eliminar el grupo "<strong>${esc(g.nombre)}</strong>"? Los estudiantes seguirán registrados, solo se les quitará esta etiqueta.`,
            'Eliminar grupo',
            async () => {
                try {
                    const { error } = await window.supabaseClient.from(T_GRUPOS).delete().eq('id', id);
                    if (error) throw error;
                    // Limpiar referencia en estudiantes que tenían este grupo
                    const afectados = state.estudiantes.filter(e => Array.isArray(e.grupos) && e.grupos.includes(id));
                    for (const est of afectados) {
                        const nuevos = est.grupos.filter(gid => gid !== id);
                        await window.supabaseClient.from(T_ESTUDIANTES).update({ grupos: nuevos }).eq('id', est.id);
                    }
                    if (state.editGrupoId === id) state.editGrupoId = null;
                    await cargarTodoLms();
                    toast('<i class="fas fa-trash"></i> Grupo eliminado', '#c62828');
                } catch (err) {
                    alerta('❌ Error eliminando grupo: ' + (err.message || 'Error de red'));
                }
            }
        );
    }

    async function guardarEstudiante() {
        if (state.guardando || !window.supabaseClient) return;
        const nombre = (document.getElementById('gmLmsEstNombre')?.value || '').trim();
        const documento = (document.getElementById('gmLmsEstDoc')?.value || '').trim().replace(/\s+/g, '');
        const pin = (document.getElementById('gmLmsEstPin')?.value || '').trim();
        const whatsapp = (document.getElementById('gmLmsEstWa')?.value || '').trim();
        const activo = Boolean(document.getElementById('gmLmsEstActivo')?.checked);
        const grupos = Array.from(document.querySelectorAll('.gm-lms-est-grp-chk:checked')).map(c => c.value);

        if (!nombre || !documento) {
            alerta('⚠️ Completa el nombre completo y el número de documento.');
            return;
        }
        if (pin.length < 4) {
            alerta('⚠️ El PIN debe tener al menos 4 dígitos.');
            return;
        }
        const dupDoc = state.estudiantes.find(e => e.documento.toLowerCase() === documento.toLowerCase() && e.id !== state.editEstudianteId);
        if (dupDoc) {
            alerta(`⚠️ El documento <strong>${esc(documento)}</strong> ya pertenece a ${esc(dupDoc.nombre)}.`);
            return;
        }

        state.guardando = true;
        const btn = document.getElementById('gmLmsBtnGuardarEst');
        if (btn) btn.disabled = true;

        try {
            const id = state.editEstudianteId || ('est_' + Date.now());
            const payload = {
                id,
                documento,
                nombre,
                pin,
                grupos,
                whatsapp,
                activo,
                actualizado_en: new Date().toISOString()
            };
            const { error } = await window.supabaseClient.from(T_ESTUDIANTES).upsert([payload], { onConflict: 'id' });
            if (error) throw error;
            const fueEdicion = Boolean(state.editEstudianteId);
            state.editEstudianteId = null;
            await cargarTodoLms();
            toast(fueEdicion
                ? '<i class="fas fa-check-circle"></i> Estudiante actualizado en Supabase'
                : '<i class="fas fa-user-check"></i> Estudiante registrado en Supabase');
        } catch (err) {
            alerta('❌ Error guardando estudiante: ' + (err.message || 'Verifica tu conexión.'));
        } finally {
            state.guardando = false;
            if (btn) btn.disabled = false;
        }
    }

    async function toggleActivoEstudiante(id) {
        const est = state.estudiantes.find(e => e.id === id);
        if (!est || !window.supabaseClient) return;
        const nuevo = !(est.activo !== false);
        try {
            const { error } = await window.supabaseClient
                .from(T_ESTUDIANTES)
                .update({ activo: nuevo, actualizado_en: new Date().toISOString() })
                .eq('id', id);
            if (error) throw error;
            await cargarTodoLms();
            toast(nuevo ? '<i class="fas fa-check"></i> Cuenta activada' : '<i class="fas fa-pause"></i> Cuenta pausada', '#0b2b4f');
        } catch (err) {
            alerta('❌ Error cambiando estado: ' + (err.message || 'Error de conexión'));
        }
    }

    function eliminarEstudiante(id) {
        const est = state.estudiantes.find(e => e.id === id);
        if (!est) return;
        confirmar(
            `¿Eliminar a <strong>${esc(est.nombre)}</strong> (Doc: ${esc(est.documento)})? También se eliminarán sus evaluaciones entregadas.`,
            'Eliminar estudiante',
            async () => {
                try {
                    const { error } = await window.supabaseClient.from(T_ESTUDIANTES).delete().eq('id', id);
                    if (error) throw error;
                    if (state.editEstudianteId === id) state.editEstudianteId = null;
                    await cargarTodoLms();
                    toast('<i class="fas fa-trash"></i> Estudiante eliminado', '#c62828');
                } catch (err) {
                    alerta('❌ Error eliminando estudiante: ' + (err.message || 'Error de red'));
                }
            }
        );
    }

    // ==================== SHELL DEL PANEL LMS ====================
    const apiCompartida = {
        esc,
        toast,
        alerta,
        confirmar,
        setEstado,
        cargarTodoLms,
        renderTabActual,
        TABLES: { T_GRUPOS, T_ESTUDIANTES, T_EXAMENES, T_RESPUESTAS }
    };

    function inyectarEstilosResponsivosAdmin() {
        if (document.getElementById('gmLmsAdminResponsiveStyles')) return;
        const style = document.createElement('style');
        style.id = 'gmLmsAdminResponsiveStyles';
        style.textContent = `
            #seccionLmsGuiasAdmin,
            #seccionLmsGuiasAdmin * {
                box-sizing: border-box;
            }
            #seccionLmsGuiasAdmin {
                overflow-x: hidden;
                -webkit-overflow-scrolling: touch;
            }
            #seccionLmsGuiasAdmin .gm-lms-admin-sticky {
                position: sticky;
                top: 0;
                z-index: 25;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
            }
            #seccionLmsGuiasAdmin .gm-lms-admin-header {
                background: linear-gradient(135deg, #07192d 0%, #0b2b4f 60%, #153a63 100%);
                padding: 0.95rem 1.4rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex-wrap: wrap;
                gap: 0.65rem;
            }
            #seccionLmsGuiasAdmin .gm-lms-admin-tabs {
                background: #e2e8f0;
                padding: 0.45rem 1rem 0;
                display: flex;
                gap: 0.35rem;
                overflow-x: auto;
                scrollbar-width: none;
                border-bottom: 1px solid #cbd5e1;
            }
            #seccionLmsGuiasAdmin .gm-lms-admin-tabs::-webkit-scrollbar {
                display: none;
            }
            #seccionLmsGuiasAdmin .gm-lms-admin-tabs button {
                padding: 0.72rem 1.15rem;
                border: none;
                border-radius: 0.75rem 0.75rem 0 0;
                font-weight: 700;
                font-size: 0.86rem;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 0.42rem;
                white-space: nowrap;
                font-family: Inter, sans-serif;
                flex-shrink: 0;
            }
            #seccionLmsGuiasAdmin #gmLmsTabBody {
                max-width: 1120px;
                margin: 1.35rem auto;
                padding: 0 1.25rem calc(3.5rem + env(safe-area-inset-bottom, 0px));
            }
            #seccionLmsGuiasAdmin button,
            #seccionLmsGuiasAdmin a {
                touch-action: manipulation;
                -webkit-tap-highlight-color: transparent;
            }
            #seccionLmsGuiasAdmin strong,
            #seccionLmsGuiasAdmin h4,
            #seccionLmsGuiasAdmin p {
                overflow-wrap: anywhere;
            }
            @media (min-width: 1280px) {
                #seccionLmsGuiasAdmin .gm-lms-admin-header {
                    padding: 1rem 2rem;
                }
                #seccionLmsGuiasAdmin .gm-lms-admin-tabs {
                    padding: 0.45rem 2rem 0;
                }
                #seccionLmsGuiasAdmin #gmLmsTabBody {
                    max-width: 1180px;
                    padding: 0 1.75rem 4rem;
                }
            }
            @media (max-width: 768px) {
                #seccionLmsGuiasAdmin .gm-lms-admin-header {
                    padding: 0.75rem 0.9rem;
                }
                #seccionLmsGuiasAdmin .gm-lms-admin-header h3 {
                    font-size: 1rem !important;
                }
                #seccionLmsGuiasAdmin #gmLmsBtnVolver {
                    padding: 0.42rem 0.95rem !important;
                    font-size: 0.8rem !important;
                }
                #seccionLmsGuiasAdmin .gm-lms-admin-tabs {
                    padding: 0.4rem 0.6rem 0;
                }
                #seccionLmsGuiasAdmin .gm-lms-admin-tabs button {
                    padding: 0.64rem 0.85rem;
                    font-size: 0.8rem;
                }
                #seccionLmsGuiasAdmin #gmLmsTabBody {
                    margin: 0.9rem auto;
                    padding: 0 0.65rem calc(3rem + env(safe-area-inset-bottom, 0px));
                }
                #seccionLmsGuiasAdmin input[type="text"],
                #seccionLmsGuiasAdmin input[type="tel"],
                #seccionLmsGuiasAdmin input[type="number"],
                #seccionLmsGuiasAdmin input[type="search"],
                #seccionLmsGuiasAdmin select,
                #seccionLmsGuiasAdmin textarea {
                    font-size: 16px !important;
                    max-width: 100% !important;
                }
                #seccionLmsGuiasAdmin #gmLmsFiltroGrupo,
                #seccionLmsGuiasAdmin #gmLmsBuscarEst,
                #seccionLmsGuiasAdmin #gmExFiltroCarpeta,
                #seccionLmsGuiasAdmin #gmExFiltroEstado,
                #seccionLmsGuiasAdmin #gmExBuscar,
                #seccionLmsGuiasAdmin #gmResFiltroGrp,
                #seccionLmsGuiasAdmin #gmResFiltroEst,
                #seccionLmsGuiasAdmin #gmResBuscar,
                #seccionLmsGuiasAdmin #gmResBuscarEx {
                    width: 100% !important;
                    min-width: 0 !important;
                    flex: 1 1 100% !important;
                }
                #seccionLmsGuiasAdmin #gmRevResumenLive {
                    width: 100% !important;
                    min-width: 0 !important;
                    text-align: left !important;
                }
            }
            @media (min-width: 769px) {
                #seccionLmsGuiasAdmin [data-open-carpeta],
                #seccionLmsGuiasAdmin [data-open-examen],
                #seccionLmsGuiasAdmin [data-open-estudiante] {
                    transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
                }
                #seccionLmsGuiasAdmin [data-open-carpeta]:hover,
                #seccionLmsGuiasAdmin [data-open-examen]:hover,
                #seccionLmsGuiasAdmin [data-open-estudiante]:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 22px rgba(11, 28, 48, 0.1) !important;
                }
            }
            @media (max-width: 480px) {
                #seccionLmsGuiasAdmin .gm-lms-admin-header {
                    flex-direction: column;
                    align-items: stretch;
                    gap: 0.5rem;
                }
                #seccionLmsGuiasAdmin #gmLmsBtnVolver {
                    align-self: flex-start;
                }
                #seccionLmsGuiasAdmin #gmLmsTabBody > div {
                    padding: 1rem 0.85rem !important;
                    border-radius: 1rem !important;
                }
                #seccionLmsGuiasAdmin #gmLmsTabBody div[style*="min-width:200px"],
                #seccionLmsGuiasAdmin #gmLmsTabBody div[style*="min-width:210px"],
                #seccionLmsGuiasAdmin #gmLmsTabBody div[style*="min-width:220px"],
                #seccionLmsGuiasAdmin #gmLmsTabBody div[style*="min-width:230px"] {
                    min-width: 0 !important;
                    flex-basis: 100% !important;
                }
                #seccionLmsGuiasAdmin .gm-res-row {
                    padding: 0.85rem !important;
                    gap: 0.6rem !important;
                }
                #seccionLmsGuiasAdmin .gm-res-row > div:last-child {
                    width: 100%;
                    justify-content: space-between;
                    padding-top: 0.45rem;
                    border-top: 1px dashed #e2e8f0;
                }
                #seccionLmsGuiasAdmin [data-res-modo] {
                    flex: 1 1 auto;
                    justify-content: center;
                    text-align: center;
                }
                #seccionLmsGuiasAdmin button,
                #seccionLmsGuiasAdmin a[href*="wa.me"] {
                    min-height: 38px;
                }
                #seccionLmsGuiasAdmin #gmLmsBtnGuardarGrupo {
                    white-space: normal !important;
                    height: auto !important;
                    min-height: 42px;
                    padding: 0.5rem 0.9rem !important;
                }
                #seccionLmsGuiasAdmin #gmLmsBtnGuardarEst,
                #seccionLmsGuiasAdmin #gmExBtnGuardar,
                #seccionLmsGuiasAdmin #gmRevBtnGuardar {
                    min-width: 0 !important;
                    width: 100% !important;
                    min-height: 46px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function construirShell() {
        inyectarEstilosResponsivosAdmin();
        let sec = document.getElementById('seccionLmsGuiasAdmin');
        if (sec) return sec;

        sec = document.createElement('div');
        sec.id = 'seccionLmsGuiasAdmin';
        sec.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;background:#f1f5f9;z-index:9999;overflow-y:auto;font-family:Inter,sans-serif;display:none;';
        sec.innerHTML = `
            <div class="gm-lms-admin-sticky">
                <div class="gm-lms-admin-header">
                    <div style="min-width:0;">
                        <h3 style="color:#f4d37a;margin:0;font-size:1.15rem;display:flex;align-items:center;gap:0.5rem;">
                            <i class="fas fa-graduation-cap"></i> Evaluaciones · Club de Guías Mayores
                        </h3>
                        <div id="gmLmsEstadoNube" style="font-size:0.78rem;color:#86efac;margin-top:0.2rem;font-weight:600;">
                            <i class="fas fa-check-circle"></i> Conectado a Supabase
                        </div>
                    </div>
                    <button type="button" id="gmLmsBtnVolver" style="background:rgba(255,255,255,0.16);color:#ffffff;border:1px solid rgba(255,255,255,0.28);padding:0.5rem 1.25rem;border-radius:999px;cursor:pointer;font-weight:700;font-size:0.85rem;font-family:Inter,sans-serif;">
                        <i class="fas fa-arrow-left"></i> Volver al Panel
                    </button>
                </div>

                <!-- PESTAÑAS -->
                <div class="gm-lms-admin-tabs">
                    <button type="button" data-gm-lms-tab="estudiantes" style="background:#ffffff;color:#0b2b4f;border-top:3px solid #c99d3b;">
                        <i class="fas fa-users"></i> Estudiantes y Grupos <span id="gmLmsCountEst" style="background:#0b2b4f;color:#fff;font-size:0.72rem;padding:0.12rem 0.5rem;border-radius:999px;">0</span>
                    </button>
                    <button type="button" data-gm-lms-tab="examenes" style="background:transparent;color:#64748b;border-top:3px solid transparent;">
                        <i class="fas fa-file-alt"></i> Exámenes <span id="gmLmsCountEx" style="background:#475569;color:#fff;font-size:0.72rem;padding:0.12rem 0.5rem;border-radius:999px;">0</span>
                    </button>
                    <button type="button" data-gm-lms-tab="resultados" style="background:transparent;color:#64748b;border-top:3px solid transparent;">
                        <i class="fas fa-clipboard-check"></i> Revisar Resultados <span id="gmLmsCountRes" style="background:#475569;color:#fff;font-size:0.72rem;padding:0.12rem 0.5rem;border-radius:999px;">0</span>
                    </button>
                </div>
            </div>

            <div id="gmLmsTabBody"></div>
        `;

        document.body.appendChild(sec);
        document.getElementById('gmLmsBtnVolver').addEventListener('click', cerrarLmsGuiasAdmin);
        sec.querySelectorAll('[data-gm-lms-tab]').forEach(btn => {
            btn.addEventListener('click', () => cambiarTab(btn.getAttribute('data-gm-lms-tab')));
        });
        return sec;
    }

    function abrirLmsGuiasAdmin() {
        if (typeof window.cerrarModalClub === 'function') {
            window.cerrarModalClub();
        }
        const panel = document.getElementById('panelAdminGeneral');
        const sec = construirShell();
        sec.style.display = 'block';
        sec.scrollTop = 0;
        if (panel) panel.style.display = 'none';
        document.body.style.overflow = 'hidden';
        cambiarTab('estudiantes');
        cargarTodoLms();
    }

    function cerrarLmsGuiasAdmin() {
        const sec = document.getElementById('seccionLmsGuiasAdmin');
        const panel = document.getElementById('panelAdminGeneral');
        if (sec) sec.style.display = 'none';
        if (panel) {
            panel.style.display = 'flex';
            panel.style.setProperty('display', 'flex', 'important');
        }
        const mainContent = document.getElementById('adminMainContent');
        if (mainContent) mainContent.scrollTop = 0;
        if (typeof window.renderizarTarjetasAdmin === 'function') {
            window.renderizarTarjetasAdmin();
        }
    }

    window.abrirLmsGuiasAdmin = abrirLmsGuiasAdmin;
    window.cerrarLmsGuiasAdmin = cerrarLmsGuiasAdmin;
    window._gmLmsAdminApi = apiCompartida;
})();
