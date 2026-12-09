/* ==========================================================================
   PANEL ADMINISTRATIVO LMS · MÓDULO 5: REVISIÓN Y CALIFICACIÓN DE RESULTADOS
   Conectado directamente a public.gm_lms_respuestas en Supabase
   ========================================================================== */
(function () {
    let revisandoId = null;
    let vistaModo = 'carpetas'; // 'carpetas' | 'pendientes' | 'estudiante'
    let filtroCiclo = 'activos'; // 'activos' | 'historial' | 'todos'
    let carpetaActiva = null;
    let examenActivoId = null;
    let estudianteActivoId = null;
    let filtroGrupo = 'todos';
    let filtroEstado = 'todos';
    let filtroBusqueda = '';
    let filtroBusquedaExamen = '';
    let mostrarFaltantes = false;
    let guardandoRevision = false;

    function normalizarCarpeta(val) {
        const s = String(val || '').trim();
        return s || 'General';
    }

    function estudianteAsignadoAExamen(est, ex) {
        if (!est || !ex || est.activo === false) return false;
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

    function fmtFecha(iso) {
        if (!iso) return '-';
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

    function fmtDuracion(seg) {
        const s = Number(seg) || 0;
        if (s <= 0) return '-';
        const m = Math.floor(s / 60);
        const r = s % 60;
        return m > 0 ? `${m}m ${r}s` : `${r}s`;
    }

    function exportarCSV(filas, exMap, estMap, grpMap) {
        const headers = ['Estudiante', 'Documento', 'Grupos', 'Examen', 'Intento', 'Puntaje', 'Total', 'Porcentaje', 'Estado', 'Salidas Pantalla', 'Intentos Copia', 'Comentario', 'Fecha'];
        const csvLines = [headers.join(',')];
        const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';

        filas.forEach(r => {
            const ex = exMap.get(r.examen_id);
            const est = estMap.get(r.estudiante_id);
            const grps = Array.isArray(est?.grupos) ? est.grupos.map(g => grpMap.get(g)?.nombre || g).join(' | ') : '';
            const estadoTxt = r.estado_revision === 'pendiente_revision' ? 'Pendiente revisión' : (r.aprobado ? 'Aprobado' : 'No aprobado');
            const anti = r.antitrampa || {};
            csvLines.push([
                q(r.estudiante_nombre || est?.nombre || ''),
                q(r.estudiante_documento || est?.documento || ''),
                q(grps),
                q(ex ? ex.titulo : r.examen_id),
                q(r.intento || 1),
                q(r.puntos_obtenidos ?? 0),
                q(r.puntos_totales ?? 0),
                q((r.porcentaje ?? 0) + '%'),
                q(estadoTxt),
                q(Number(anti.salidas) || 0),
                q(Number(anti.intentos_copia) || 0),
                q(r.comentario_instructor || ''),
                q(fmtFecha(r.enviado_en))
            ].join(','));
        });

        const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resultados_evaluaciones_guias_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    function renderFilaEntregaCompacta(r, ex, est, grpMap, esc, mostrarContextoExamen) {
        const esPend = r.estado_revision === 'pendiente_revision';
        const badge = esPend
            ? '<span style="background:#fef3c7;color:#92400e;font-size:0.71rem;font-weight:800;padding:0.16rem 0.58rem;border-radius:999px;white-space:nowrap;">⏳ Pendiente</span>'
            : (r.aprobado
                ? '<span style="background:#dcfce7;color:#166534;font-size:0.71rem;font-weight:800;padding:0.16rem 0.58rem;border-radius:999px;white-space:nowrap;">✅ Aprobado</span>'
                : '<span style="background:#fee2e2;color:#991b1b;font-size:0.71rem;font-weight:800;padding:0.16rem 0.58rem;border-radius:999px;white-space:nowrap;">❌ No aprobado</span>');

        const estGrps = Array.isArray(est?.grupos) ? est.grupos : [];
        const grpsTxt = estGrps.length > 0
            ? estGrps.map(gid => grpMap.get(gid)?.nombre || gid).slice(0, 2).join(', ')
            : '';

        const salidas = Number(r.antitrampa?.salidas) || 0;
        const copias = Number(r.antitrampa?.intentos_copia) || 0;

        return `
            <div class="gm-res-row" style="background:${esPend ? '#fffdf5' : '#ffffff'};border:1.5px solid ${esPend ? '#f59e0b' : '#e2e8f0'};border-radius:0.85rem;padding:0.72rem 0.9rem;margin-bottom:0.5rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
                <div style="flex:1;min-width:210px;">
                    <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin-bottom:0.2rem;">
                        <strong style="color:#0b1c30;font-size:0.92rem;">${esc(r.estudiante_nombre || est?.nombre || 'Estudiante')}</strong>
                        <span style="font-size:0.74rem;color:#64748b;">Doc: ${esc(r.estudiante_documento || est?.documento || '-')}</span>
                        ${grpsTxt ? `<span style="font-size:0.71rem;font-weight:700;padding:0.12rem 0.5rem;border-radius:999px;background:#f1f5f9;color:#334155;">${esc(grpsTxt)}</span>` : ''}
                        ${badge}
                    </div>
                    ${mostrarContextoExamen ? `
                        <div style="font-size:0.81rem;font-weight:700;color:#0b2b4f;margin-bottom:0.2rem;">
                            <span style="font-size:0.7rem;background:#fef3c7;color:#92400e;padding:0.1rem 0.45rem;border-radius:999px;margin-right:0.35rem;">📁 ${esc(normalizarCarpeta(ex?.carpeta))}</span>
                            ${esc(ex ? ex.titulo : 'Examen eliminado')}
                        </div>` : ''}
                    <div style="font-size:0.75rem;color:#64748b;display:flex;flex-wrap:wrap;gap:0.6rem;">
                        <span>Intento #${r.intento || 1}</span>
                        <span><i class="far fa-calendar-alt"></i> ${esc(fmtFecha(r.enviado_en))}</span>
                        <span><i class="far fa-clock"></i> ${esc(fmtDuracion(r.duracion_seg))}</span>
                        ${salidas > 0 ? `<span style="color:${r.antitrampa?.enviado_por_salidas ? '#b91c1c' : '#b45309'};font-weight:700;"><i class="fas fa-shield-alt"></i> ${salidas} salida${salidas === 1 ? '' : 's'}${r.antitrampa?.enviado_por_salidas ? ' (auto)' : ''}</span>` : ''}
                        ${copias > 0 ? `<span style="color:#9a3412;font-weight:700;"><i class="fas fa-copy"></i> ${copias} copia</span>` : ''}
                        ${r.comentario_instructor ? '<span style="color:#92400e;"><i class="fas fa-comment-dots"></i> Comentario</span>' : ''}
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
                    <div style="text-align:right;min-width:68px;">
                        <div style="font-size:1.12rem;font-weight:800;color:#0b2b4f;line-height:1.15;">${r.porcentaje}%</div>
                        <div style="font-size:0.71rem;color:#64748b;">${r.puntos_obtenidos}/${r.puntos_totales} pts</div>
                    </div>
                    <button type="button" data-res-open="${esc(r.id)}" style="border:none;background:${esPend ? '#d97706' : '#0b2b4f'};color:#fff;padding:0.42rem 0.85rem;border-radius:999px;font-size:0.77rem;font-weight:700;cursor:pointer;white-space:nowrap;">
                        <i class="fas ${esPend ? 'fa-pen-alt' : 'fa-eye'}"></i> ${esPend ? 'Calificar' : 'Revisar'}
                    </button>
                    <button type="button" data-res-del="${esc(r.id)}" title="Eliminar intento (permite reintentar)" style="border:none;background:#fee2e2;color:#b91c1c;padding:0.42rem 0.68rem;border-radius:999px;font-size:0.76rem;font-weight:700;cursor:pointer;">
                        <i class="fas fa-redo"></i>
                    </button>
                </div>
            </div>`;
    }

    function renderResultados(container, state, api) {
        const { esc, toast, alerta, confirmar, cargarTodoLms, TABLES } = api;
        const exMap = new Map(state.examenes.map(x => [x.id, x]));
        const estMap = new Map(state.estudiantes.map(x => [x.id, x]));
        const grpMap = new Map(state.grupos.map(x => [x.id, x]));

        // Si estamos revisando una entrega específica, mostrar vista de revisión enfocada
        if (revisandoId) {
            const entrega = state.respuestas.find(r => r.id === revisandoId);
            if (entrega) {
                renderDetalleRevision(container, entrega, exMap.get(entrega.examen_id), estMap.get(entrega.estudiante_id), state, api);
                return;
            }
            revisandoId = null;
        }

        // Si el examen o estudiante activo ya no existe, limpiar selección
        if (examenActivoId && !exMap.has(examenActivoId)) {
            examenActivoId = null;
        }
        if (estudianteActivoId && !estMap.has(estudianteActivoId)) {
            estudianteActivoId = null;
        }

        // Métricas globales
        const total = state.respuestas.length;
        const pendientesArr = state.respuestas.filter(r => r.estado_revision === 'pendiente_revision');
        const pendientes = pendientesArr.length;
        const calificadasArr = state.respuestas.filter(r => r.estado_revision !== 'pendiente_revision');
        const aprobados = calificadasArr.filter(r => r.aprobado).length;
        const promedio = calificadasArr.length > 0
            ? Math.round((calificadasArr.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / calificadasArr.length) * 10) / 10
            : 0;

        const cumpleCiclo = (ex) => {
            if (filtroCiclo === 'activos') return ex.estado !== 'cerrado';
            if (filtroCiclo === 'historial') return ex.estado === 'cerrado';
            return true;
        };

        // Determinar filas exportables para el botón CSV del contexto actual
        let filasCsvActual = state.respuestas;
        let contenidoPrincipalHtml = '';

        if (vistaModo === 'estudiante') {
            if (estudianteActivoId) {
                // BOLETÍN INDIVIDUAL DE UN ESTUDIANTE
                const estAct = estMap.get(estudianteActivoId);
                const estGrps = Array.isArray(estAct?.grupos) ? estAct.grupos : [];
                const grpsBadges = estGrps.length > 0
                    ? estGrps.map(gid => `<span style="font-size:0.72rem;font-weight:700;padding:0.14rem 0.55rem;border-radius:999px;background:#e0f2fe;color:#075985;">${esc(grpMap.get(gid)?.nombre || gid)}</span>`).join('')
                    : '<span style="font-size:0.72rem;color:#64748b;">Sin grupo</span>';

                const entregasEst = state.respuestas.filter(r => r.estudiante_id === estudianteActivoId);
                const calEst = entregasEst.filter(r => r.estado_revision !== 'pendiente_revision');
                const pendEst = entregasEst.filter(r => r.estado_revision === 'pendiente_revision').length;
                const aprobEst = calEst.filter(r => r.aprobado).length;
                const promEst = calEst.length > 0
                    ? Math.round((calEst.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / calEst.length) * 10) / 10
                    : 0;

                const exPresentadosIds = new Set(entregasEst.map(r => r.examen_id));
                const faltanEst = state.examenes.filter(ex => ex.estado === 'publicado' && estudianteAsignadoAExamen(estAct, ex) && !exPresentadosIds.has(ex.id));

                filasCsvActual = entregasEst;

                contenidoPrincipalHtml = `
                    <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.9rem;font-size:0.83rem;">
                        <button type="button" id="gmResNavEstudiantes" style="border:none;background:#f1f5f9;color:#0b2b4f;padding:0.35rem 0.78rem;border-radius:999px;font-weight:700;cursor:pointer;">← Todos los estudiantes</button>
                        <span style="color:#94a3b8;">›</span>
                        <strong style="color:#0b1c30;">👤 Boletín de ${esc(estAct?.nombre || 'Estudiante')}</strong>
                    </div>

                    <div style="background:linear-gradient(135deg,#07192d 0%,#0b2b4f 100%);color:#ffffff;border-radius:1rem;padding:1rem 1.15rem;border-bottom:3px solid #c99d3b;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.85rem;">
                        <div>
                            <div style="font-size:1.05rem;font-weight:800;color:#f4d37a;">${esc(estAct?.nombre || 'Estudiante')}</div>
                            <div style="font-size:0.78rem;color:rgba(241,245,249,0.85);margin:0.15rem 0 0.45rem;">Documento: <strong>${esc(estAct?.documento || '-')}</strong></div>
                            <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${grpsBadges}</div>
                        </div>
                        <div style="display:flex;gap:0.7rem;flex-wrap:wrap;text-align:center;">
                            <div style="background:rgba(255,255,255,0.1);padding:0.45rem 0.85rem;border-radius:0.75rem;">
                                <div style="font-size:1.15rem;font-weight:800;color:#f4d37a;">${promEst}%</div>
                                <div style="font-size:0.68rem;color:#cbd5e1;">Promedio</div>
                            </div>
                            <div style="background:rgba(255,255,255,0.1);padding:0.45rem 0.85rem;border-radius:0.75rem;">
                                <div style="font-size:1.15rem;font-weight:800;color:#86efac;">${aprobEst}/${calEst.length}</div>
                                <div style="font-size:0.68rem;color:#cbd5e1;">Aprobados</div>
                            </div>
                            <div style="background:rgba(255,255,255,0.1);padding:0.45rem 0.85rem;border-radius:0.75rem;">
                                <div style="font-size:1.15rem;font-weight:800;color:${pendEst > 0 ? '#fde68a' : '#e2e8f0'};">${pendEst}</div>
                                <div style="font-size:0.68rem;color:#cbd5e1;">Pendientes</div>
                            </div>
                        </div>
                    </div>

                    ${faltanEst.length > 0 ? `
                        <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:0.9rem;padding:0.8rem 1rem;margin-bottom:0.95rem;">
                            <div style="font-size:0.79rem;font-weight:800;color:#92400e;margin-bottom:0.4rem;">
                                <i class="fas fa-clipboard-list"></i> Exámenes activos que aún le faltan por presentar (${faltanEst.length}):
                            </div>
                            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
                                ${faltanEst.map(ex => `<span style="font-size:0.75rem;font-weight:600;background:#ffffff;border:1px solid #fde68a;color:#78350f;padding:0.2rem 0.62rem;border-radius:999px;">📁 ${esc(normalizarCarpeta(ex.carpeta))} · ${esc(ex.titulo)}</span>`).join('')}
                            </div>
                        </div>` : ''}

                    ${entregasEst.length === 0 ? `
                        <div style="text-align:center;padding:2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                            <i class="fas fa-inbox" style="font-size:1.9rem;color:#c99d3b;display:block;margin-bottom:0.45rem;"></i>
                            Este estudiante todavía no ha entregado ninguna evaluación.
                        </div>
                    ` : entregasEst.map(r => renderFilaEntregaCompacta(r, exMap.get(r.examen_id), estAct, grpMap, esc, true)).join('')}
                `;
            } else {
                // DIRECTORIO DE ESTUDIANTES (BOLETÍN)
                const q = filtroBusqueda.trim().toLowerCase();
                const estFiltrados = state.estudiantes.filter(est => {
                    if (filtroGrupo !== 'todos') {
                        const grps = Array.isArray(est.grupos) ? est.grupos : [];
                        if (!grps.includes(filtroGrupo)) return false;
                    }
                    if (q) {
                        const nom = (est.nombre || '').toLowerCase();
                        const doc = (est.documento || '').toLowerCase();
                        if (!nom.includes(q) && !doc.includes(q)) return false;
                    }
                    return true;
                });
                const estIdsVis = new Set(estFiltrados.map(e => e.id));
                filasCsvActual = state.respuestas.filter(r => estIdsVis.has(r.estudiante_id));

                contenidoPrincipalHtml = `
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.65rem;margin-bottom:0.95rem;">
                        <h4 style="margin:0;color:#0b1c30;font-size:0.98rem;display:flex;align-items:center;gap:0.45rem;">
                            <i class="fas fa-user-graduate" style="color:#c99d3b;"></i> Boletín por Estudiante (${estFiltrados.length})
                        </h4>
                        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;flex:1;justify-content:flex-end;min-width:210px;">
                            <select id="gmResFiltroGrp" style="padding:0.45rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.81rem;background:#fff;font-family:Inter,sans-serif;">
                                <option value="todos">Todos los grupos</option>
                                ${state.grupos.map(g => `<option value="${esc(g.id)}" ${filtroGrupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}
                            </select>
                            <input type="search" id="gmResBuscar" value="${esc(filtroBusqueda)}" placeholder="🔍 Buscar nombre o documento..." style="padding:0.45rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.81rem;font-family:Inter,sans-serif;box-sizing:border-box;" />
                        </div>
                    </div>

                    ${estFiltrados.length === 0 ? `
                        <div style="text-align:center;padding:2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                            <i class="fas fa-users" style="font-size:1.9rem;color:#c99d3b;display:block;margin-bottom:0.45rem;"></i>
                            ${state.estudiantes.length === 0 ? 'Aún no hay estudiantes registrados.' : 'No se encontraron estudiantes con ese filtro.'}
                        </div>
                    ` : estFiltrados.map(est => {
                        const ent = state.respuestas.filter(r => r.estudiante_id === est.id);
                        const cal = ent.filter(r => r.estado_revision !== 'pendiente_revision');
                        const pend = ent.filter(r => r.estado_revision === 'pendiente_revision').length;
                        const prom = cal.length > 0 ? Math.round((cal.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / cal.length) * 10) / 10 : null;
                        const estGrps = Array.isArray(est.grupos) ? est.grupos : [];
                        const grpsTxt = estGrps.map(gid => grpMap.get(gid)?.nombre || gid).slice(0, 2).join(', ');
                        const asignadosPub = state.examenes.filter(ex => ex.estado === 'publicado' && estudianteAsignadoAExamen(est, ex)).length;
                        const unicosPresentados = new Set(ent.map(r => r.examen_id)).size;

                        return `
                            <div data-open-estudiante="${esc(est.id)}" style="background:${pend > 0 ? '#fffdf5' : '#ffffff'};border:1.5px solid ${pend > 0 ? '#f59e0b' : '#e2e8f0'};border-radius:0.88rem;padding:0.78rem 0.95rem;margin-bottom:0.55rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;cursor:pointer;">
                                <div style="flex:1;min-width:200px;">
                                    <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin-bottom:0.2rem;">
                                        <strong style="color:#0b1c30;font-size:0.93rem;">${esc(est.nombre)}</strong>
                                        <span style="font-size:0.74rem;color:#64748b;">Doc: ${esc(est.documento)}</span>
                                        ${grpsTxt ? `<span style="font-size:0.7rem;font-weight:700;padding:0.12rem 0.5rem;border-radius:999px;background:#f1f5f9;color:#334155;">${esc(grpsTxt)}</span>` : ''}
                                    </div>
                                    <div style="font-size:0.76rem;color:#64748b;display:flex;flex-wrap:wrap;gap:0.7rem;">
                                        <span><strong>${ent.length}</strong> entrega${ent.length === 1 ? '' : 's'} (${unicosPresentados}/${asignadosPub} activos)</span>
                                        ${pend > 0 ? `<span style="color:#b45309;font-weight:800;">⏳ ${pend} pendiente${pend === 1 ? '' : 's'}</span>` : ''}
                                        ${prom !== null ? `<span>Promedio: <strong style="color:#0b2b4f;">${prom}%</strong></span>` : '<span>Sin calificaciones aún</span>'}
                                    </div>
                                </div>
                                <button type="button" data-open-estudiante="${esc(est.id)}" style="border:none;background:#0b2b4f;color:#fff;padding:0.42rem 0.9rem;border-radius:999px;font-size:0.77rem;font-weight:700;cursor:pointer;white-space:nowrap;">
                                    Ver boletín <i class="fas fa-chevron-right"></i>
                                </button>
                            </div>`;
                    }).join('')}
                `;
            }
        } else if (vistaModo === 'pendientes') {
            const q = filtroBusqueda.trim().toLowerCase();
            const filtradasPend = pendientesArr.filter(r => {
                if (filtroGrupo !== 'todos') {
                    const est = estMap.get(r.estudiante_id);
                    const grps = Array.isArray(est?.grupos) ? est.grupos : [];
                    if (!grps.includes(filtroGrupo)) return false;
                }
                if (q) {
                    const nom = (r.estudiante_nombre || '').toLowerCase();
                    const doc = (r.estudiante_documento || '').toLowerCase();
                    const tit = (exMap.get(r.examen_id)?.titulo || '').toLowerCase();
                    if (!nom.includes(q) && !doc.includes(q) && !tit.includes(q)) return false;
                }
                return true;
            });
            filasCsvActual = filtradasPend;

            contenidoPrincipalHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.65rem;margin-bottom:0.95rem;">
                    <h4 style="margin:0;color:#92400e;font-size:1rem;display:flex;align-items:center;gap:0.45rem;">
                        <i class="fas fa-hourglass-half"></i> Entregas Pendientes por Calificar (${filtradasPend.length})
                    </h4>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;flex:1;justify-content:flex-end;min-width:210px;">
                        <select id="gmResFiltroGrp" style="padding:0.45rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.81rem;background:#fff;font-family:Inter,sans-serif;">
                            <option value="todos">Todos los grupos</option>
                            ${state.grupos.map(g => `<option value="${esc(g.id)}" ${filtroGrupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}
                        </select>
                        <input type="search" id="gmResBuscar" value="${esc(filtroBusqueda)}" placeholder="🔍 Buscar estudiante o examen..." style="padding:0.45rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.81rem;font-family:Inter,sans-serif;box-sizing:border-box;" />
                    </div>
                </div>
                ${filtradasPend.length === 0 ? `
                    <div style="text-align:center;padding:2.3rem 1rem;color:#166534;background:#f0fdf4;border-radius:1rem;border:1.5px dashed #86efac;">
                        <i class="fas fa-check-circle" style="font-size:2.1rem;color:#16a34a;display:block;margin-bottom:0.5rem;"></i>
                        <strong>¡Todo al día!</strong>
                        <div style="font-size:0.86rem;color:#475569;margin-top:0.25rem;">No tienes entregas pendientes por calificar en este momento.</div>
                    </div>
                ` : filtradasPend.map(r => renderFilaEntregaCompacta(r, exMap.get(r.examen_id), estMap.get(r.estudiante_id), grpMap, esc, true)).join('')}
            `;
        } else if (examenActivoId) {
            // NIVEL 3: ENTREGAS DE UN EXAMEN ESPECÍFICO
            const exAct = exMap.get(examenActivoId);
            const carpNom = normalizarCarpeta(exAct?.carpeta);
            const entregasEx = state.respuestas.filter(r => r.examen_id === examenActivoId);
            const q = filtroBusqueda.trim().toLowerCase();

            const filtradasEx = entregasEx.filter(r => {
                if (filtroGrupo !== 'todos') {
                    const est = estMap.get(r.estudiante_id);
                    const grps = Array.isArray(est?.grupos) ? est.grupos : [];
                    if (!grps.includes(filtroGrupo)) return false;
                }
                if (filtroEstado === 'pendiente' && r.estado_revision !== 'pendiente_revision') return false;
                if (filtroEstado === 'aprobado' && !(r.estado_revision !== 'pendiente_revision' && r.aprobado)) return false;
                if (filtroEstado === 'reprobado' && !(r.estado_revision !== 'pendiente_revision' && !r.aprobado)) return false;
                if (q) {
                    const nom = (r.estudiante_nombre || '').toLowerCase();
                    const doc = (r.estudiante_documento || '').toLowerCase();
                    if (!nom.includes(q) && !doc.includes(q)) return false;
                }
                return true;
            });
            filasCsvActual = filtradasEx;

            // Quiénes faltan por presentar este examen
            const yaEntregaronIds = new Set(entregasEx.map(r => r.estudiante_id));
            const asignados = state.estudiantes.filter(est => estudianteAsignadoAExamen(est, exAct));
            const faltantes = asignados.filter(est => !yaEntregaronIds.has(est.id));
            const pendEx = entregasEx.filter(r => r.estado_revision === 'pendiente_revision').length;
            const calEx = entregasEx.filter(r => r.estado_revision !== 'pendiente_revision');
            const promEx = calEx.length > 0 ? Math.round((calEx.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / calEx.length) * 10) / 10 : 0;

            contenidoPrincipalHtml = `
                <!-- Breadcrumb -->
                <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.9rem;font-size:0.82rem;">
                    <button type="button" id="gmResNavRoot" style="border:none;background:#f1f5f9;color:#0b2b4f;padding:0.32rem 0.72rem;border-radius:999px;font-weight:700;cursor:pointer;">📁 Carpetas</button>
                    <span style="color:#94a3b8;">›</span>
                    <button type="button" id="gmResNavCarpeta" data-open-carpeta="${esc(carpNom)}" style="border:none;background:#fef3c7;color:#92400e;padding:0.32rem 0.72rem;border-radius:999px;font-weight:700;cursor:pointer;">📁 ${esc(carpNom)}</button>
                    <span style="color:#94a3b8;">›</span>
                    <strong style="color:#0b1c30;">${esc(exAct?.titulo || 'Examen')}</strong>
                </div>

                <!-- Resumen del examen -->
                <div style="background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #0b2b4f;border-radius:0.9rem;padding:0.85rem 1rem;margin-bottom:0.95rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
                    <div>
                        <div style="font-weight:800;color:#0b1c30;font-size:1rem;">${esc(exAct?.titulo || 'Examen')}</div>
                        <div style="font-size:0.78rem;color:#64748b;margin-top:0.2rem;display:flex;flex-wrap:wrap;gap:0.7rem;">
                            <span><strong>${entregasEx.length}</strong> entrega${entregasEx.length === 1 ? '' : 's'}</span>
                            <span><strong>${pendEx}</strong> pendiente${pendEx === 1 ? '' : 's'}</span>
                            <span>Promedio calificado: <strong>${promEx}%</strong></span>
                            <span>Faltan por presentar: <strong>${faltantes.length}</strong></span>
                        </div>
                    </div>
                    ${faltantes.length > 0 ? `
                        <button type="button" id="gmResToggleFaltantes" style="border:1.5px solid #cbd5e1;background:#ffffff;color:#0b2b4f;padding:0.42rem 0.85rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;">
                            <i class="fas fa-user-clock" style="color:#c99d3b;"></i> ${mostrarFaltantes ? 'Ocultar faltantes' : `Ver quiénes faltan (${faltantes.length})`}
                        </button>` : ''}
                </div>

                ${mostrarFaltantes && faltantes.length > 0 ? `
                    <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:0.9rem;padding:0.85rem 1rem;margin-bottom:0.95rem;">
                        <div style="font-size:0.8rem;font-weight:800;color:#92400e;margin-bottom:0.5rem;">
                            <i class="fas fa-user-clock"></i> Estudiantes asignados que aún no han presentado este examen (${faltantes.length}):
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
                            ${faltantes.map(est => `<span style="font-size:0.76rem;font-weight:600;background:#ffffff;border:1px solid #fde68a;color:#78350f;padding:0.22rem 0.65rem;border-radius:999px;">${esc(est.nombre)} <small style="opacity:0.75;">(${esc(est.documento)})</small></span>`).join('')}
                        </div>
                    </div>` : ''}

                <!-- Filtros dentro del examen -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:0.55rem;margin-bottom:0.9rem;">
                    <select id="gmResFiltroGrp" style="padding:0.48rem 0.78rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.82rem;background:#fff;font-family:Inter,sans-serif;">
                        <option value="todos">Todos los grupos</option>
                        ${state.grupos.map(g => `<option value="${esc(g.id)}" ${filtroGrupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}
                    </select>
                    <select id="gmResFiltroEst" style="padding:0.48rem 0.78rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.82rem;background:#fff;font-family:Inter,sans-serif;">
                        <option value="todos" ${filtroEstado === 'todos' ? 'selected' : ''}>Todos los estados</option>
                        <option value="pendiente" ${filtroEstado === 'pendiente' ? 'selected' : ''}>⏳ Pendientes</option>
                        <option value="aprobado" ${filtroEstado === 'aprobado' ? 'selected' : ''}>✅ Aprobados</option>
                        <option value="reprobado" ${filtroEstado === 'reprobado' ? 'selected' : ''}>❌ No aprobados</option>
                    </select>
                    <input type="search" id="gmResBuscar" value="${esc(filtroBusqueda)}" placeholder="🔍 Buscar estudiante o doc..." style="padding:0.48rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.7rem;font-size:0.82rem;font-family:Inter,sans-serif;box-sizing:border-box;" />
                </div>

                ${filtradasEx.length === 0 ? `
                    <div style="text-align:center;padding:2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                        <i class="fas fa-inbox" style="font-size:1.9rem;color:#c99d3b;display:block;margin-bottom:0.45rem;"></i>
                        ${entregasEx.length === 0 ? 'Todavía ningún estudiante ha entregado este examen.' : 'No hay entregas que coincidan con los filtros.'}
                    </div>
                ` : filtradasEx.map(r => renderFilaEntregaCompacta(r, exAct, estMap.get(r.estudiante_id), grpMap, esc, false)).join('')}
            `;
        } else if (carpetaActiva) {
            // NIVEL 2: EXÁMENES DENTRO DE UNA CARPETA
            const qEx = filtroBusquedaExamen.trim().toLowerCase();
            const examenesCarp = state.examenes.filter(ex => {
                if (!cumpleCiclo(ex)) return false;
                if (normalizarCarpeta(ex.carpeta).toLowerCase() !== carpetaActiva.toLowerCase()) return false;
                if (qEx && !(ex.titulo || '').toLowerCase().includes(qEx)) return false;
                return true;
            });
            const idsCarp = new Set(examenesCarp.map(x => x.id));
            filasCsvActual = state.respuestas.filter(r => idsCarp.has(r.examen_id));

            contenidoPrincipalHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.65rem;margin-bottom:0.95rem;">
                    <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.45rem;font-size:0.85rem;">
                        <button type="button" id="gmResNavRoot" style="border:none;background:#f1f5f9;color:#0b2b4f;padding:0.35rem 0.78rem;border-radius:999px;font-weight:700;cursor:pointer;">← Todas las carpetas</button>
                        <span style="color:#94a3b8;">›</span>
                        <strong style="color:#0b1c30;font-size:0.98rem;">📁 ${esc(carpetaActiva)} (${examenesCarp.length})</strong>
                    </div>
                    <input type="search" id="gmResBuscarEx" value="${esc(filtroBusquedaExamen)}" placeholder="🔍 Buscar examen en esta carpeta..." style="padding:0.45rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.81rem;font-family:Inter,sans-serif;box-sizing:border-box;min-width:210px;" />
                </div>

                ${examenesCarp.length === 0 ? `
                    <div style="text-align:center;padding:2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                        <i class="fas fa-folder-open" style="font-size:1.9rem;color:#c99d3b;display:block;margin-bottom:0.45rem;"></i>
                        No hay exámenes en esta carpeta con el filtro actual (${filtroCiclo === 'activos' ? 'Activos' : (filtroCiclo === 'historial' ? 'Historial / Cerrados' : 'Todos')}).
                    </div>
                ` : examenesCarp.map(ex => {
                    const ent = state.respuestas.filter(r => r.examen_id === ex.id);
                    const pend = ent.filter(r => r.estado_revision === 'pendiente_revision').length;
                    const cal = ent.filter(r => r.estado_revision !== 'pendiente_revision');
                    const prom = cal.length > 0 ? Math.round((cal.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / cal.length) * 10) / 10 : null;
                    const estPill = ex.estado === 'publicado'
                        ? '<span style="background:#dcfce7;color:#166534;font-size:0.7rem;font-weight:800;padding:0.14rem 0.55rem;border-radius:999px;">🟢 Publicado</span>'
                        : (ex.estado === 'cerrado'
                            ? '<span style="background:#fee2e2;color:#b91c1c;font-size:0.7rem;font-weight:800;padding:0.14rem 0.55rem;border-radius:999px;">🔴 Cerrado</span>'
                            : '<span style="background:#fef3c7;color:#92400e;font-size:0.7rem;font-weight:800;padding:0.14rem 0.55rem;border-radius:999px;">🟡 Borrador</span>');

                    return `
                        <div data-open-examen="${esc(ex.id)}" style="background:${pend > 0 ? '#fffdf5' : '#ffffff'};border:1.5px solid ${pend > 0 ? '#f59e0b' : '#e2e8f0'};border-radius:0.95rem;padding:0.88rem 1rem;margin-bottom:0.6rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;cursor:pointer;transition:border-color 0.15s ease;">
                            <div style="flex:1;min-width:210px;">
                                <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin-bottom:0.25rem;">
                                    ${estPill}
                                    <strong style="color:#0b1c30;font-size:0.95rem;">${esc(ex.titulo)}</strong>
                                </div>
                                <div style="font-size:0.77rem;color:#64748b;display:flex;flex-wrap:wrap;gap:0.75rem;">
                                    <span><i class="fas fa-paper-plane" style="color:#c99d3b;"></i> <strong>${ent.length}</strong> entrega${ent.length === 1 ? '' : 's'}</span>
                                    ${pend > 0 ? `<span style="color:#b45309;font-weight:800;"><i class="fas fa-hourglass-half"></i> ${pend} por calificar</span>` : '<span style="color:#166534;">✅ Al día</span>'}
                                    ${prom !== null ? `<span>Promedio: <strong>${prom}%</strong></span>` : ''}
                                </div>
                            </div>
                            <button type="button" data-open-examen="${esc(ex.id)}" style="border:none;background:#0b2b4f;color:#fff;padding:0.45rem 0.95rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;white-space:nowrap;">
                                Ver entregas <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>`;
                }).join('')}
            `;
        } else {
            // NIVEL 1: CARPETAS / MATERIAS
            const examenesCiclo = state.examenes.filter(cumpleCiclo);
            const carpetasMap = new Map();
            examenesCiclo.forEach(ex => {
                const c = normalizarCarpeta(ex.carpeta);
                const key = c.toLowerCase();
                if (!carpetasMap.has(key)) carpetasMap.set(key, { nombre: c, examenes: [] });
                carpetasMap.get(key).examenes.push(ex);
            });

            const listaCarpetas = Array.from(carpetasMap.values()).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
            const idsVis = new Set(examenesCiclo.map(x => x.id));
            filasCsvActual = state.respuestas.filter(r => idsVis.has(r.examen_id));

            contenidoPrincipalHtml = listaCarpetas.length === 0 ? `
                <div style="text-align:center;padding:2.3rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                    <i class="fas fa-folder-open" style="font-size:2.1rem;color:#c99d3b;display:block;margin-bottom:0.5rem;"></i>
                    ${state.examenes.length === 0
                        ? 'Aún no hay exámenes creados. Crea tu primer examen en la pestaña "Exámenes" y aparecerá aquí ordenado por carpeta.'
                        : (filtroCiclo === 'historial'
                            ? 'No hay exámenes cerrados en el historial todavía.'
                            : 'No hay exámenes activos en este momento. Revisa la pestaña "Historial (Cerrados)".')}
                </div>
            ` : `
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(255px,100%),1fr));gap:0.85rem;">
                    ${listaCarpetas.map(carp => {
                        const exIds = new Set(carp.examenes.map(x => x.id));
                        const ent = state.respuestas.filter(r => exIds.has(r.examen_id));
                        const pend = ent.filter(r => r.estado_revision === 'pendiente_revision').length;
                        const cal = ent.filter(r => r.estado_revision !== 'pendiente_revision');
                        const prom = cal.length > 0 ? Math.round((cal.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / cal.length) * 10) / 10 : null;

                        return `
                            <div data-open-carpeta="${esc(carp.nombre)}" style="background:#ffffff;border:1.5px solid ${pend > 0 ? '#f59e0b' : '#cbd5e1'};border-top:4px solid ${pend > 0 ? '#d97706' : '#0b2b4f'};border-radius:1.05rem;padding:1.05rem 1.1rem;cursor:pointer;display:flex;flex-direction:column;gap:0.55rem;box-shadow:0 4px 14px rgba(11,28,48,0.05);">
                                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
                                    <div style="display:flex;align-items:center;gap:0.55rem;min-width:0;">
                                        <span style="width:38px;height:38px;border-radius:0.75rem;background:linear-gradient(135deg,#0b2b4f 0%,#153a63 100%);color:#f4d37a;display:inline-flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0;">
                                            <i class="fas fa-folder"></i>
                                        </span>
                                        <strong style="color:#0b1c30;font-size:0.98rem;line-height:1.25;">${esc(carp.nombre)}</strong>
                                    </div>
                                    ${pend > 0
                                        ? `<span style="background:#fef3c7;color:#92400e;font-size:0.7rem;font-weight:800;padding:0.16rem 0.55rem;border-radius:999px;white-space:nowrap;">⏳ ${pend}</span>`
                                        : '<span style="background:#dcfce7;color:#166534;font-size:0.7rem;font-weight:800;padding:0.16rem 0.52rem;border-radius:999px;white-space:nowrap;">✓ Al día</span>'}
                                </div>
                                <div style="font-size:0.79rem;color:#475569;display:flex;flex-wrap:wrap;gap:0.45rem 0.85rem;">
                                    <span><i class="fas fa-file-alt" style="color:#c99d3b;"></i> <strong>${carp.examenes.length}</strong> examen${carp.examenes.length === 1 ? '' : 'es'}</span>
                                    <span><i class="fas fa-paper-plane" style="color:#c99d3b;"></i> <strong>${ent.length}</strong> entrega${ent.length === 1 ? '' : 's'}</span>
                                    ${prom !== null ? `<span><i class="fas fa-chart-line" style="color:#c99d3b;"></i> Prom: <strong>${prom}%</strong></span>` : ''}
                                </div>
                                <div style="margin-top:auto;padding-top:0.35rem;font-size:0.78rem;font-weight:700;color:#0b2b4f;display:flex;align-items:center;justify-content:space-between;">
                                    <span>Abrir carpeta</span>
                                    <i class="fas fa-arrow-right" style="color:#c99d3b;"></i>
                                </div>
                            </div>`;
                    }).join('')}
                </div>`;
        }

        container.innerHTML = `
            <!-- MÉTRICAS -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:0.75rem;margin-bottom:1.15rem;">
                <div style="background:#fff;border-radius:1rem;padding:0.9rem 1.05rem;border:1px solid #e2e8f0;border-left:4px solid #0b2b4f;">
                    <div style="font-size:0.74rem;font-weight:700;color:#64748b;">Total Entregas</div>
                    <div style="font-size:1.48rem;font-weight:800;color:#0b1c30;">${total}</div>
                </div>
                <div style="background:#fff;border-radius:1rem;padding:0.9rem 1.05rem;border:1px solid #e2e8f0;border-left:4px solid #16a34a;">
                    <div style="font-size:0.74rem;font-weight:700;color:#64748b;">Aprobados</div>
                    <div style="font-size:1.48rem;font-weight:800;color:#166534;">${aprobados}</div>
                </div>
                <div id="gmResKpiPend" style="background:${pendientes > 0 ? '#fffbeb' : '#fff'};border-radius:1rem;padding:0.9rem 1.05rem;border:1px solid ${pendientes > 0 ? '#f59e0b' : '#e2e8f0'};border-left:4px solid #d97706;cursor:pointer;" title="Ver solo pendientes por calificar">
                    <div style="font-size:0.74rem;font-weight:700;color:#92400e;">Pendientes de revisar</div>
                    <div style="font-size:1.48rem;font-weight:800;color:#b45309;">${pendientes}</div>
                </div>
                <div style="background:#fff;border-radius:1rem;padding:0.9rem 1.05rem;border:1px solid #e2e8f0;border-left:4px solid #c99d3b;">
                    <div style="font-size:0.74rem;font-weight:700;color:#64748b;">Promedio Calificado</div>
                    <div style="font-size:1.48rem;font-weight:800;color:#0b2b4f;">${promedio}%</div>
                </div>
            </div>

            <!-- BARRA DE NAVEGACIÓN + CONTENIDO -->
            <div style="background:#fff;border-radius:1.25rem;padding:1.2rem;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.65rem;margin-bottom:1rem;padding-bottom:0.85rem;border-bottom:1px solid #e2e8f0;">
                    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                        <button type="button" data-res-modo="carpetas" style="border:1.5px solid ${vistaModo === 'carpetas' ? '#0b2b4f' : '#cbd5e1'};background:${vistaModo === 'carpetas' ? '#0b2b4f' : '#f8fafc'};color:${vistaModo === 'carpetas' ? '#f4d37a' : '#334155'};padding:0.48rem 0.95rem;border-radius:999px;font-size:0.81rem;font-weight:800;cursor:pointer;">
                            <i class="fas fa-folder"></i> Por Carpetas
                        </button>
                        <button type="button" data-res-modo="pendientes" style="border:1.5px solid ${vistaModo === 'pendientes' ? '#d97706' : (pendientes > 0 ? '#f59e0b' : '#cbd5e1')};background:${vistaModo === 'pendientes' ? '#d97706' : (pendientes > 0 ? '#fffbeb' : '#f8fafc')};color:${vistaModo === 'pendientes' ? '#ffffff' : (pendientes > 0 ? '#92400e' : '#334155')};padding:0.48rem 0.95rem;border-radius:999px;font-size:0.81rem;font-weight:800;cursor:pointer;">
                            <i class="fas fa-hourglass-half"></i> Pendientes (${pendientes})
                        </button>
                        <button type="button" data-res-modo="estudiante" style="border:1.5px solid ${vistaModo === 'estudiante' ? '#0b2b4f' : '#cbd5e1'};background:${vistaModo === 'estudiante' ? '#0b2b4f' : '#f8fafc'};color:${vistaModo === 'estudiante' ? '#f4d37a' : '#334155'};padding:0.48rem 0.95rem;border-radius:999px;font-size:0.81rem;font-weight:800;cursor:pointer;">
                            <i class="fas fa-user-graduate"></i> Por Estudiante
                        </button>
                    </div>

                    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
                        ${vistaModo === 'carpetas' && !examenActivoId ? `
                            <div style="display:inline-flex;background:#f1f5f9;padding:0.2rem;border-radius:999px;border:1px solid #cbd5e1;">
                                <button type="button" data-res-ciclo="activos" style="border:none;background:${filtroCiclo === 'activos' ? '#ffffff' : 'transparent'};color:${filtroCiclo === 'activos' ? '#0b2b4f' : '#64748b'};padding:0.32rem 0.72rem;border-radius:999px;font-size:0.76rem;font-weight:800;cursor:pointer;box-shadow:${filtroCiclo === 'activos' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none'};">🟢 Activos</button>
                                <button type="button" data-res-ciclo="historial" style="border:none;background:${filtroCiclo === 'historial' ? '#ffffff' : 'transparent'};color:${filtroCiclo === 'historial' ? '#0b2b4f' : '#64748b'};padding:0.32rem 0.72rem;border-radius:999px;font-size:0.76rem;font-weight:800;cursor:pointer;box-shadow:${filtroCiclo === 'historial' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none'};">📦 Historial</button>
                                <button type="button" data-res-ciclo="todos" style="border:none;background:${filtroCiclo === 'todos' ? '#ffffff' : 'transparent'};color:${filtroCiclo === 'todos' ? '#0b2b4f' : '#64748b'};padding:0.32rem 0.72rem;border-radius:999px;font-size:0.76rem;font-weight:800;cursor:pointer;box-shadow:${filtroCiclo === 'todos' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none'};">Todos</button>
                            </div>` : ''}
                        <button type="button" id="gmResBtnRefrescar" style="border:1.5px solid #cbd5e1;background:#f8fafc;color:#0b2b4f;padding:0.44rem 0.85rem;border-radius:999px;font-size:0.79rem;font-weight:700;cursor:pointer;">
                            <i class="fas fa-sync-alt"></i> Actualizar
                        </button>
                        <button type="button" id="gmResBtnCsv" ${filasCsvActual.length === 0 ? 'disabled' : ''} style="border:none;background:#0b2b4f;color:#fff;padding:0.44rem 0.9rem;border-radius:999px;font-size:0.79rem;font-weight:700;cursor:${filasCsvActual.length === 0 ? 'not-allowed' : 'pointer'};opacity:${filasCsvActual.length === 0 ? '0.5' : '1'};">
                            <i class="fas fa-file-excel"></i> Excel (CSV)
                        </button>
                    </div>
                </div>

                <div>${contenidoPrincipalHtml}</div>
            </div>
        `;

        // Eventos principales
        container.querySelector('#gmResKpiPend')?.addEventListener('click', () => {
            vistaModo = 'pendientes';
            filtroBusqueda = '';
            renderResultados(container, state, api);
        });
        container.querySelectorAll('[data-res-modo]').forEach(btn => {
            btn.addEventListener('click', () => {
                vistaModo = btn.getAttribute('data-res-modo');
                if (vistaModo === 'carpetas') {
                    examenActivoId = null;
                }
                if (vistaModo === 'estudiante') {
                    estudianteActivoId = null;
                }
                filtroBusqueda = '';
                renderResultados(container, state, api);
            });
        });
        container.querySelector('#gmResNavEstudiantes')?.addEventListener('click', () => {
            estudianteActivoId = null;
            renderResultados(container, state, api);
        });
        container.querySelectorAll('[data-open-estudiante]').forEach(el => {
            el.addEventListener('click', (ev) => {
                ev.stopPropagation();
                estudianteActivoId = el.getAttribute('data-open-estudiante');
                renderResultados(container, state, api);
            });
        });
        container.querySelectorAll('[data-res-ciclo]').forEach(btn => {
            btn.addEventListener('click', () => {
                filtroCiclo = btn.getAttribute('data-res-ciclo');
                examenActivoId = null;
                renderResultados(container, state, api);
            });
        });
        container.querySelector('#gmResNavRoot')?.addEventListener('click', () => {
            carpetaActiva = null;
            examenActivoId = null;
            mostrarFaltantes = false;
            filtroBusqueda = '';
            filtroBusquedaExamen = '';
            renderResultados(container, state, api);
        });
        container.querySelectorAll('[data-open-carpeta]').forEach(el => {
            el.addEventListener('click', () => {
                carpetaActiva = el.getAttribute('data-open-carpeta');
                examenActivoId = null;
                mostrarFaltantes = false;
                filtroBusqueda = '';
                renderResultados(container, state, api);
            });
        });
        container.querySelectorAll('[data-open-examen]').forEach(el => {
            el.addEventListener('click', (ev) => {
                ev.stopPropagation();
                examenActivoId = el.getAttribute('data-open-examen');
                mostrarFaltantes = false;
                filtroEstado = 'todos';
                filtroGrupo = 'todos';
                filtroBusqueda = '';
                renderResultados(container, state, api);
            });
        });
        container.querySelector('#gmResToggleFaltantes')?.addEventListener('click', () => {
            mostrarFaltantes = !mostrarFaltantes;
            renderResultados(container, state, api);
        });

        container.querySelector('#gmResBtnRefrescar')?.addEventListener('click', () => cargarTodoLms());
        container.querySelector('#gmResBtnCsv')?.addEventListener('click', () => exportarCSV(filasCsvActual, exMap, estMap, grpMap));
        container.querySelector('#gmResFiltroGrp')?.addEventListener('change', (e) => { filtroGrupo = e.target.value; renderResultados(container, state, api); });
        container.querySelector('#gmResFiltroEst')?.addEventListener('change', (e) => { filtroEstado = e.target.value; renderResultados(container, state, api); });
        container.querySelector('#gmResBuscar')?.addEventListener('input', (e) => { filtroBusqueda = e.target.value; renderResultados(container, state, api); });
        container.querySelector('#gmResBuscarEx')?.addEventListener('input', (e) => { filtroBusquedaExamen = e.target.value; renderResultados(container, state, api); });

        container.querySelectorAll('[data-res-open]').forEach(btn => {
            btn.addEventListener('click', () => {
                revisandoId = btn.getAttribute('data-res-open');
                renderResultados(container, state, api);
            });
        });

        container.querySelectorAll('[data-res-del]').forEach(btn => {
            btn.addEventListener('click', () => {
                const rid = btn.getAttribute('data-res-del');
                const r = state.respuestas.find(x => x.id === rid);
                if (!r) return;
                confirmar(
                    `¿Eliminar este intento de <strong>${esc(r.estudiante_nombre)}</strong>? Esto borrará esta entrega y permitirá que vuelva a presentar el examen.`,
                    'Habilitar nuevo intento',
                    async () => {
                        const { error } = await window.supabaseClient.from(TABLES.T_RESPUESTAS).delete().eq('id', rid);
                        if (error) { alerta('❌ Error eliminando entrega: ' + error.message); return; }
                        await cargarTodoLms();
                        toast('🔄 Intento eliminado. El estudiante ya puede presentar de nuevo.', '#0b2b4f');
                    }
                );
            });
        });
    }

    function renderDetalleRevision(container, entrega, examen, estudiante, state, api) {
        const { esc, toast, alerta, cargarTodoLms, TABLES } = api;
        const pregs = Array.isArray(examen?.preguntas) ? examen.preguntas : [];
        const resps = entrega.respuestas || {};
        const califs = entrega.calificacion_preguntas || {};
        const notaMin = Number(examen?.nota_minima ?? 70);

        container.innerHTML = `
            <div style="background:#ffffff;border-radius:1.25rem;padding:1.4rem;border:1px solid #e2e8f0;border-top:4px solid #c99d3b;box-shadow:0 6px 22px rgba(11,28,48,0.06);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.1rem;padding-bottom:0.9rem;border-bottom:1px solid #e2e8f0;">
                    <div>
                        <button type="button" id="gmRevVolver" style="border:none;background:#f1f5f9;color:#0b2b4f;padding:0.42rem 0.9rem;border-radius:999px;font-size:0.8rem;font-weight:700;cursor:pointer;margin-bottom:0.5rem;">
                            <i class="fas fa-arrow-left"></i> Volver a todos los resultados
                        </button>
                        <h4 style="margin:0;color:#0b1c30;font-size:1.12rem;">${esc(entrega.estudiante_nombre || estudiante?.nombre || 'Estudiante')} <small style="color:#64748b;font-weight:600;">(Doc: ${esc(entrega.estudiante_documento)})</small></h4>
                        <div style="font-size:0.85rem;color:#0b2b4f;font-weight:700;margin-top:0.2rem;">${esc(examen ? examen.titulo : 'Examen')} · Intento #${entrega.intento || 1} · ${esc(fmtFecha(entrega.enviado_en))}</div>
                    </div>
                    <div id="gmRevResumenLive" style="background:#0b2b4f;color:#fff;padding:0.75rem 1.15rem;border-radius:1rem;text-align:right;min-width:155px;">
                        <div style="font-size:0.72rem;color:#f4d37a;font-weight:700;">NOTA CALCULADA</div>
                        <div id="gmRevPctLive" style="font-size:1.5rem;font-weight:800;">${entrega.porcentaje}%</div>
                        <div id="gmRevPtsLive" style="font-size:0.76rem;color:#cbd5e1;">${entrega.puntos_obtenidos} / ${entrega.puntos_totales} pts (mín. ${notaMin}%)</div>
                    </div>
                </div>

                ${(Number(entrega.antitrampa?.salidas) > 0 || Number(entrega.antitrampa?.intentos_copia) > 0) ? `
                    <div style="background:${entrega.antitrampa?.enviado_por_salidas ? '#fef2f2' : '#fffbeb'};border:1.5px solid ${entrega.antitrampa?.enviado_por_salidas ? '#fca5a5' : '#fcd34d'};border-radius:0.95rem;padding:0.85rem 1rem;margin-bottom:1.1rem;font-size:0.84rem;color:${entrega.antitrampa?.enviado_por_salidas ? '#991b1b' : '#92400e'};">
                        <div style="font-weight:800;margin-bottom:0.25rem;"><i class="fas fa-shield-alt"></i> Reporte de Supervisión Antitrampa</div>
                        <div>
                            Salidas de pantalla detectadas: <strong>${Number(entrega.antitrampa?.salidas) || 0}</strong>
                            ${entrega.antitrampa?.enviado_por_salidas ? ' · <strong>Enviado automáticamente por superar el límite</strong>' : ''}
                            ${Number(entrega.antitrampa?.intentos_copia) > 0 ? ` · Intentos de copiar/pegar bloqueados: <strong>${entrega.antitrampa.intentos_copia}</strong>` : ''}
                        </div>
                    </div>` : ''}

                <!-- Pregunta por pregunta -->
                <div style="margin-bottom:1.2rem;">
                    ${pregs.length === 0 ? '<p style="color:#64748b;">No se encontraron las preguntas originales de este examen.</p>' : pregs.map((p, idx) => {
                        const val = resps[p.id];
                        const c = califs[p.id] || {};
                        const maxPts = Number(c.max ?? p.puntos ?? 10);
                        const ptsActual = Number(c.puntos ?? 0);

                        let respTxt = 'Sin respuesta';
                        if (p.tipo === 'multiple' && val !== undefined && Array.isArray(p.opciones)) {
                            const arrVal = Array.isArray(val) ? val : [val];
                            const txts = arrVal.map(v => p.opciones[Number(v)]).filter(Boolean);
                            respTxt = txts.length > 0 ? txts.join(', ') : 'Sin respuesta';
                        } else if (val !== undefined && String(val).trim() !== '') {
                            respTxt = String(val);
                        }

                        let corrTxt = '';
                        if (p.tipo === 'multiple' && Array.isArray(p.opciones)) {
                            const arrCorr = Array.isArray(p.correcta) ? p.correcta : [p.correcta];
                            corrTxt = arrCorr.map(ci => p.opciones[Number(ci)]).filter(Boolean).join(', ');
                        } else if (p.tipo === 'vf') corrTxt = p.correcta || '';

                        const esAbierta = p.tipo === 'abierta';

                        return `
                            <div style="background:${esAbierta ? '#fffdf5' : '#f8fafc'};border:1.5px solid ${esAbierta ? '#f59e0b' : '#e2e8f0'};border-radius:1rem;padding:1rem;margin-bottom:0.85rem;">
                                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.55rem;">
                                    <div style="flex:1;min-width:210px;">
                                        <span style="font-size:0.72rem;font-weight:800;padding:0.15rem 0.55rem;border-radius:999px;background:${esAbierta ? '#fef3c7' : '#e0f2fe'};color:${esAbierta ? '#92400e' : '#075985'};">
                                            Pregunta #${idx + 1} · ${esAbierta ? 'Abierta (Calificar)' : (p.tipo === 'vf' ? 'V / F' : 'Múltiple')}
                                        </span>
                                        <div style="font-weight:700;color:#0b1c30;font-size:0.95rem;margin-top:0.4rem;">${esc(p.enunciado)}</div>
                                    </div>
                                    <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;">
                                        <button type="button" data-quick-pts="${esc(p.id)}" data-val="0" style="border:1px solid #fca5a5;background:#fee2e2;color:#991b1b;padding:0.25rem 0.55rem;border-radius:0.5rem;font-size:0.74rem;font-weight:700;cursor:pointer;">0</button>
                                        <button type="button" data-quick-pts="${esc(p.id)}" data-val="${Math.round(maxPts / 2)}" style="border:1px solid #fde68a;background:#fef3c7;color:#92400e;padding:0.25rem 0.55rem;border-radius:0.5rem;font-size:0.74rem;font-weight:700;cursor:pointer;">${Math.round(maxPts / 2)}</button>
                                        <button type="button" data-quick-pts="${esc(p.id)}" data-val="${maxPts}" style="border:1px solid #86efac;background:#dcfce7;color:#166534;padding:0.25rem 0.55rem;border-radius:0.5rem;font-size:0.74rem;font-weight:700;cursor:pointer;">${maxPts}</button>
                                        <input type="number" class="gm-rev-pts-input" data-qid="${esc(p.id)}" data-max="${maxPts}" min="0" max="${maxPts}" step="0.5" value="${ptsActual}" style="width:64px;padding:0.35rem 0.45rem;border:1.5px solid #0b2b4f;border-radius:0.55rem;font-weight:800;text-align:center;font-size:0.88rem;" />
                                        <span style="font-size:0.8rem;color:#64748b;font-weight:700;">/ ${maxPts}</span>
                                    </div>
                                </div>
                                <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:0.7rem;padding:0.7rem 0.85rem;font-size:0.88rem;color:#1e293b;white-space:pre-wrap;">
                                    <strong style="color:#475569;font-size:0.78rem;display:block;margin-bottom:0.2rem;">Respuesta del estudiante:</strong>${esc(respTxt)}
                                </div>
                                ${corrTxt ? `<div style="font-size:0.8rem;color:#166534;margin-top:0.4rem;font-weight:600;"><i class="fas fa-check-circle"></i> Respuesta correcta esperada: <strong>${esc(corrTxt)}</strong></div>` : ''}
                            </div>`;
                    }).join('')}
                </div>

                <!-- Comentario del instructor -->
                <div style="margin-bottom:1.1rem;">
                    <label style="display:block;font-size:0.84rem;font-weight:700;color:#0b1c30;margin-bottom:0.35rem;">
                        <i class="fas fa-comment-dots" style="color:#c99d3b;"></i> Comentario / retroalimentación para el estudiante (visible en Mis Resultados):
                    </label>
                    <textarea id="gmRevComentario" rows="3" placeholder="Ej: ¡Excelente trabajo! Repasa el capítulo 3 para afianzar el tema..." style="width:100%;padding:0.75rem 0.95rem;border:1.5px solid #cbd5e1;border-radius:0.85rem;font-size:0.9rem;font-family:Inter,sans-serif;box-sizing:border-box;resize:vertical;">${esc(entrega.comentario_instructor || '')}</textarea>
                </div>

                <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
                    <button type="button" id="gmRevBtnGuardar" style="flex:1;min-width:220px;background:linear-gradient(135deg,#16a34a 0%,#15803d 100%);color:#fff;border:none;padding:0.88rem 1.5rem;border-radius:999px;font-weight:800;font-size:0.94rem;cursor:pointer;box-shadow:0 6px 18px rgba(22,163,74,0.3);">
                        <i class="fas fa-check-double"></i> Guardar Calificación y Publicar Nota al Estudiante
                    </button>
                </div>
            </div>
        `;

        const recalcularLive = () => {
            let obt = 0;
            let tot = 0;
            container.querySelectorAll('.gm-rev-pts-input').forEach(inp => {
                const max = Number(inp.getAttribute('data-max')) || 0;
                const val = Math.max(0, Math.min(max, Number(inp.value) || 0));
                obt += val;
                tot += max;
            });
            const pct = tot > 0 ? Math.round((obt / tot) * 1000) / 10 : 0;
            const pctEl = document.getElementById('gmRevPctLive');
            const ptsEl = document.getElementById('gmRevPtsLive');
            if (pctEl) pctEl.textContent = pct + '%';
            if (ptsEl) ptsEl.textContent = `${obt} / ${tot} pts (mín. ${notaMin}%) · ${pct >= notaMin ? 'APROBADO' : 'NO APROBADO'}`;
            return { obt, tot, pct };
        };

        container.querySelector('#gmRevVolver')?.addEventListener('click', () => {
            revisandoId = null;
            renderResultados(container, state, api);
        });

        container.querySelectorAll('.gm-rev-pts-input').forEach(inp => {
            inp.addEventListener('input', recalcularLive);
        });
        container.querySelectorAll('[data-quick-pts]').forEach(btn => {
            btn.addEventListener('click', () => {
                const qid = btn.getAttribute('data-quick-pts');
                const val = btn.getAttribute('data-val');
                const inp = container.querySelector(`.gm-rev-pts-input[data-qid="${CSS.escape(qid)}"]`);
                if (inp) {
                    inp.value = val;
                    recalcularLive();
                }
            });
        });

        recalcularLive();

        container.querySelector('#gmRevBtnGuardar')?.addEventListener('click', async () => {
            if (guardandoRevision || !window.supabaseClient) return;
            guardandoRevision = true;
            const btn = container.querySelector('#gmRevBtnGuardar');
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando calificación...';
            }

            try {
                const { obt, tot, pct } = recalcularLive();
                const nuevaCalif = { ...(entrega.calificacion_preguntas || {}) };
                container.querySelectorAll('.gm-rev-pts-input').forEach(inp => {
                    const qid = inp.getAttribute('data-qid');
                    const max = Number(inp.getAttribute('data-max')) || 0;
                    const val = Math.max(0, Math.min(max, Number(inp.value) || 0));
                    nuevaCalif[qid] = {
                        ...(nuevaCalif[qid] || {}),
                        puntos: val,
                        max,
                        pendiente: false,
                        correcta: val >= max && max > 0
                    };
                });

                const comentario = (container.querySelector('#gmRevComentario')?.value || '').trim();
                const { error } = await window.supabaseClient
                    .from(TABLES.T_RESPUESTAS)
                    .update({
                        calificacion_preguntas: nuevaCalif,
                        puntos_obtenidos: obt,
                        puntos_totales: tot,
                        porcentaje: pct,
                        aprobado: pct >= notaMin,
                        requiere_revision: false,
                        estado_revision: 'revisado',
                        comentario_instructor: comentario,
                        revisado_en: new Date().toISOString()
                    })
                    .eq('id', entrega.id);

                if (error) throw error;
                revisandoId = null;
                await cargarTodoLms();
                toast('<i class="fas fa-check-circle"></i> Calificación y comentario guardados en Supabase');
            } catch (err) {
                alerta('❌ Error guardando revisión: ' + (err.message || 'Verifica tu conexión.'));
            } finally {
                guardandoRevision = false;
                if (btn) btn.disabled = false;
            }
        });
    }

    window._gmLmsRenderResultados = renderResultados;
})();
