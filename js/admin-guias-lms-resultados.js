/* ==========================================================================
   PANEL ADMINISTRATIVO LMS · MÓDULO 5: REVISIÓN Y CALIFICACIÓN DE RESULTADOS
   Conectado directamente a public.gm_lms_respuestas en Supabase
   ========================================================================== */
(function () {
    let revisandoId = null;
    let filtroExamen = 'todos';
    let filtroGrupo = 'todos';
    let filtroEstado = 'todos';
    let filtroBusqueda = '';
    let guardandoRevision = false;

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

        // Métricas globales
        const total = state.respuestas.length;
        const pendientes = state.respuestas.filter(r => r.estado_revision === 'pendiente_revision').length;
        const aprobados = state.respuestas.filter(r => r.estado_revision !== 'pendiente_revision' && r.aprobado).length;
        const promedio = total > 0
            ? Math.round((state.respuestas.reduce((a, r) => a + (Number(r.porcentaje) || 0), 0) / total) * 10) / 10
            : 0;

        // Aplicar filtros
        const filtrados = state.respuestas.filter(r => {
            if (filtroExamen !== 'todos' && r.examen_id !== filtroExamen) return false;
            if (filtroGrupo !== 'todos') {
                const est = estMap.get(r.estudiante_id);
                const grps = Array.isArray(est?.grupos) ? est.grupos : [];
                if (!grps.includes(filtroGrupo)) return false;
            }
            if (filtroEstado === 'pendiente' && r.estado_revision !== 'pendiente_revision') return false;
            if (filtroEstado === 'aprobado' && !(r.estado_revision !== 'pendiente_revision' && r.aprobado)) return false;
            if (filtroEstado === 'reprobado' && !(r.estado_revision !== 'pendiente_revision' && !r.aprobado)) return false;
            if (filtroBusqueda) {
                const q = filtroBusqueda.toLowerCase();
                const nom = (r.estudiante_nombre || '').toLowerCase();
                const doc = (r.estudiante_documento || '').toLowerCase();
                const tit = (exMap.get(r.examen_id)?.titulo || '').toLowerCase();
                if (!nom.includes(q) && !doc.includes(q) && !tit.includes(q)) return false;
            }
            return true;
        });

        container.innerHTML = `
            <!-- MÉTRICAS -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:0.75rem;margin-bottom:1.25rem;">
                <div style="background:#fff;border-radius:1rem;padding:1rem 1.15rem;border:1px solid #e2e8f0;border-left:4px solid #0b2b4f;">
                    <div style="font-size:0.76rem;font-weight:700;color:#64748b;">Total Entregas</div>
                    <div style="font-size:1.6rem;font-weight:800;color:#0b1c30;">${total}</div>
                </div>
                <div style="background:#fff;border-radius:1rem;padding:1rem 1.15rem;border:1px solid #e2e8f0;border-left:4px solid #16a34a;">
                    <div style="font-size:0.76rem;font-weight:700;color:#64748b;">Aprobados</div>
                    <div style="font-size:1.6rem;font-weight:800;color:#166534;">${aprobados}</div>
                </div>
                <div style="background:${pendientes > 0 ? '#fffbeb' : '#fff'};border-radius:1rem;padding:1rem 1.15rem;border:1px solid ${pendientes > 0 ? '#f59e0b' : '#e2e8f0'};border-left:4px solid #d97706;">
                    <div style="font-size:0.76rem;font-weight:700;color:#92400e;">Pendientes de revisar</div>
                    <div style="font-size:1.6rem;font-weight:800;color:#b45309;">${pendientes}</div>
                </div>
                <div style="background:#fff;border-radius:1rem;padding:1rem 1.15rem;border:1px solid #e2e8f0;border-left:4px solid #c99d3b;">
                    <div style="font-size:0.76rem;font-weight:700;color:#64748b;">Promedio General</div>
                    <div style="font-size:1.6rem;font-weight:800;color:#0b2b4f;">${promedio}%</div>
                </div>
            </div>

            <!-- FILTROS Y EXPORTACIÓN -->
            <div style="background:#fff;border-radius:1.25rem;padding:1.25rem;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(11,28,48,0.05);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.7rem;margin-bottom:1rem;">
                    <h4 style="margin:0;color:#0b1c30;font-size:1.02rem;display:flex;align-items:center;gap:0.45rem;">
                        <i class="fas fa-clipboard-check" style="color:#c99d3b;"></i> Entregas y Calificaciones (${filtrados.length})
                    </h4>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                        <button type="button" id="gmResBtnRefrescar" style="border:1.5px solid #cbd5e1;background:#f8fafc;color:#0b2b4f;padding:0.45rem 0.9rem;border-radius:999px;font-size:0.8rem;font-weight:700;cursor:pointer;">
                            <i class="fas fa-sync-alt"></i> Actualizar
                        </button>
                        <button type="button" id="gmResBtnCsv" ${filtrados.length === 0 ? 'disabled' : ''} style="border:none;background:#0b2b4f;color:#fff;padding:0.45rem 0.95rem;border-radius:999px;font-size:0.8rem;font-weight:700;cursor:${filtrados.length === 0 ? 'not-allowed' : 'pointer'};opacity:${filtrados.length === 0 ? '0.5' : '1'};">
                            <i class="fas fa-file-excel"></i> Exportar Excel (CSV)
                        </button>
                    </div>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.6rem;margin-bottom:1.1rem;">
                    <select id="gmResFiltroEx" style="padding:0.52rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.83rem;background:#fff;font-family:Inter,sans-serif;">
                        <option value="todos">Todos los exámenes</option>
                        ${state.examenes.map(ex => `<option value="${esc(ex.id)}" ${filtroExamen === ex.id ? 'selected' : ''}>${esc(ex.titulo)}</option>`).join('')}
                    </select>
                    <select id="gmResFiltroGrp" style="padding:0.52rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.83rem;background:#fff;font-family:Inter,sans-serif;">
                        <option value="todos">Todos los grupos</option>
                        ${state.grupos.map(g => `<option value="${esc(g.id)}" ${filtroGrupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}
                    </select>
                    <select id="gmResFiltroEst" style="padding:0.52rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.83rem;background:#fff;font-family:Inter,sans-serif;">
                        <option value="todos" ${filtroEstado === 'todos' ? 'selected' : ''}>Todos los estados</option>
                        <option value="pendiente" ${filtroEstado === 'pendiente' ? 'selected' : ''}>⏳ Pendientes de revisar</option>
                        <option value="aprobado" ${filtroEstado === 'aprobado' ? 'selected' : ''}>✅ Aprobados</option>
                        <option value="reprobado" ${filtroEstado === 'reprobado' ? 'selected' : ''}>❌ No aprobados</option>
                    </select>
                    <input type="search" id="gmResBuscar" value="${esc(filtroBusqueda)}" placeholder="🔍 Buscar estudiante o doc..." style="padding:0.52rem 0.85rem;border:1.5px solid #cbd5e1;border-radius:0.75rem;font-size:0.83rem;font-family:Inter,sans-serif;box-sizing:border-box;" />
                </div>

                <div>
                    ${filtrados.length === 0 ? `
                        <div style="text-align:center;padding:2.2rem 1rem;color:#64748b;background:#f8fafc;border-radius:1rem;border:1px dashed #cbd5e1;">
                            <i class="fas fa-inbox" style="font-size:2rem;color:#c99d3b;display:block;margin-bottom:0.5rem;"></i>
                            ${total === 0
                                ? 'Todavía ningún estudiante ha entregado un examen. Cuando presenten evaluaciones aparecerán aquí al instante.'
                                : 'No hay entregas que coincidan con los filtros seleccionados.'}
                        </div>
                    ` : filtrados.map(r => {
                        const ex = exMap.get(r.examen_id);
                        const est = estMap.get(r.estudiante_id);
                        const esPend = r.estado_revision === 'pendiente_revision';
                        const badge = esPend
                            ? '<span style="background:#fef3c7;color:#92400e;font-size:0.72rem;font-weight:800;padding:0.18rem 0.65rem;border-radius:999px;">⏳ Pendiente revisar</span>'
                            : (r.aprobado
                                ? '<span style="background:#dcfce7;color:#166534;font-size:0.72rem;font-weight:800;padding:0.18rem 0.65rem;border-radius:999px;">✅ Aprobado</span>'
                                : '<span style="background:#fee2e2;color:#991b1b;font-size:0.72rem;font-weight:800;padding:0.18rem 0.65rem;border-radius:999px;">❌ No aprobado</span>');

                        return `
                            <div style="background:${esPend ? '#fffdf5' : '#ffffff'};border:1.5px solid ${esPend ? '#f59e0b' : '#e2e8f0'};border-radius:1rem;padding:1rem;margin-bottom:0.75rem;display:flex;justify-content:space-between;align-items:center;gap:0.9rem;flex-wrap:wrap;">
                                <div style="flex:1;min-width:220px;">
                                    <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;margin-bottom:0.3rem;">
                                        <strong style="color:#0b1c30;font-size:0.96rem;">${esc(r.estudiante_nombre || est?.nombre || 'Estudiante')}</strong>
                                        <span style="font-size:0.76rem;color:#64748b;">(Doc: ${esc(r.estudiante_documento || est?.documento || '-')})</span>
                                        ${badge}
                                    </div>
                                    <div style="font-size:0.86rem;font-weight:700;color:#0b2b4f;margin-bottom:0.25rem;">
                                        <i class="fas fa-file-alt" style="color:#c99d3b;"></i> ${esc(ex ? ex.titulo : 'Examen eliminado')} · <span style="color:#64748b;font-weight:600;">Intento #${r.intento || 1}</span>
                                    </div>
                                    <div style="font-size:0.78rem;color:#64748b;display:flex;flex-wrap:wrap;gap:0.7rem;">
                                        <span><i class="far fa-calendar-alt"></i> ${esc(fmtFecha(r.enviado_en))}</span>
                                        <span><i class="far fa-clock"></i> Duración: ${esc(fmtDuracion(r.duracion_seg))}</span>
                                        ${Number(r.antitrampa?.salidas) > 0
                                            ? `<span style="color:${r.antitrampa?.enviado_por_salidas ? '#b91c1c' : '#b45309'};font-weight:700;"><i class="fas fa-shield-alt"></i> ${r.antitrampa.salidas} salida${r.antitrampa.salidas === 1 ? '' : 's'} de pantalla${r.antitrampa?.enviado_por_salidas ? ' (envío automático)' : ''}</span>`
                                            : ''}
                                        ${Number(r.antitrampa?.intentos_copia) > 0
                                            ? `<span style="color:#9a3412;font-weight:700;"><i class="fas fa-copy"></i> ${r.antitrampa.intentos_copia} intento(s) copiar/pegar</span>`
                                            : ''}
                                        ${r.comentario_instructor ? '<span style="color:#92400e;"><i class="fas fa-comment-dots"></i> Con comentario</span>' : ''}
                                    </div>
                                </div>
                                <div style="display:flex;align-items:center;gap:0.7rem;flex-wrap:wrap;">
                                    <div style="text-align:right;min-width:78px;">
                                        <div style="font-size:1.25rem;font-weight:800;color:#0b2b4f;">${r.porcentaje}%</div>
                                        <div style="font-size:0.74rem;color:#64748b;">${r.puntos_obtenidos} / ${r.puntos_totales} pts</div>
                                    </div>
                                    <button type="button" data-res-open="${esc(r.id)}" style="border:none;background:${esPend ? '#d97706' : '#0b2b4f'};color:#fff;padding:0.48rem 0.9rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;">
                                        <i class="fas ${esPend ? 'fa-pen-alt' : 'fa-eye'}"></i> ${esPend ? 'Calificar' : 'Revisar'}
                                    </button>
                                    <button type="button" data-res-del="${esc(r.id)}" title="Eliminar intento (permite reintentar)" style="border:none;background:#fee2e2;color:#b91c1c;padding:0.48rem 0.75rem;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;">
                                        <i class="fas fa-redo"></i>
                                    </button>
                                </div>
                            </div>`;
                    }).join('')}
                </div>
            </div>
        `;

        container.querySelector('#gmResBtnRefrescar')?.addEventListener('click', () => cargarTodoLms());
        container.querySelector('#gmResBtnCsv')?.addEventListener('click', () => exportarCSV(filtrados, exMap, estMap, grpMap));
        container.querySelector('#gmResFiltroEx')?.addEventListener('change', (e) => { filtroExamen = e.target.value; renderResultados(container, state, api); });
        container.querySelector('#gmResFiltroGrp')?.addEventListener('change', (e) => { filtroGrupo = e.target.value; renderResultados(container, state, api); });
        container.querySelector('#gmResFiltroEst')?.addEventListener('change', (e) => { filtroEstado = e.target.value; renderResultados(container, state, api); });
        container.querySelector('#gmResBuscar')?.addEventListener('input', (e) => { filtroBusqueda = e.target.value; renderResultados(container, state, api); });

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
                            respTxt = p.opciones[Number(val)] || 'Sin respuesta';
                        } else if (val !== undefined && String(val).trim() !== '') {
                            respTxt = String(val);
                        }

                        let corrTxt = '';
                        if (p.tipo === 'multiple' && Array.isArray(p.opciones)) corrTxt = p.opciones[Number(p.correcta)] || '';
                        else if (p.tipo === 'vf') corrTxt = p.correcta || '';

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
