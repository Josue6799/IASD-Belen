/* ==========================================================================
   GESTOR ADMINISTRATIVO: ANUNCIOS DEL CLUB DE GUÍAS MAYORES
   Persistencia directa en Supabase (public.anuncios_guias_mayores) + R2
   ========================================================================== */
(function () {
    const TABLE_NAME = 'anuncios_guias_mayores';
    const R2_UPLOAD_URL = 'https://iasd-belen-media.adventista.workers.dev/upload';
    const R2_UPLOAD_TOKEN = 'iasd_belen_c0429af56d964678802d1f8b6fcfaeab';

    let listaAnuncios = [];
    let editandoId = null;
    let guardando = false;
    let subiendoImagen = false;
    let imagenUrlActual = '';

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function ordenarLista(arr) {
        return [...(Array.isArray(arr) ? arr : [])].sort((a, b) => {
            const fA = a.fijado ? 1 : 0;
            const fB = b.fijado ? 1 : 0;
            if (fB !== fA) return fB - fA;
            const oA = Number.isFinite(Number(a.orden)) ? Number(a.orden) : 9999;
            const oB = Number.isFinite(Number(b.orden)) ? Number(b.orden) : 9999;
            if (oA !== oB) return oA - oB;
            return String(b.creado_en || b.id || '').localeCompare(String(a.creado_en || a.id || ''));
        });
    }

    function toast(msg, bg = '#15803d') {
        if (typeof window.mostrarToastAnuncios === 'function') {
            window.mostrarToastAnuncios(msg, bg);
            return;
        }
        const t = document.createElement('div');
        t.style.cssText = `position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:${bg};color:#fff;padding:0.8rem 1.6rem;border-radius:2rem;font-weight:600;z-index:100020;font-family:Inter,sans-serif;box-shadow:0 8px 25px rgba(0,0,0,0.25);`;
        t.innerHTML = msg;
        document.body.appendChild(t);
        setTimeout(() => { t.remove(); }, 2400);
    }

    function alerta(msg) {
        if (typeof window.mostrarAlertaAdmin === 'function') {
            window.mostrarAlertaAdmin(msg);
        } else {
            alert(msg.replace(/<[^>]+>/g, ''));
        }
    }

    function setEstadoNube(html, color = '#15803d') {
        const el = document.getElementById('gmAdminEstadoNube');
        if (!el) return;
        el.innerHTML = html;
        el.style.color = color;
    }

    async function optimizarImagen(file) {
        if (!file || (file.type || '').toLowerCase() === 'image/gif') return file;
        try {
            const bitmap = typeof createImageBitmap === 'function'
                ? await createImageBitmap(file)
                : await new Promise((resolve, reject) => {
                    const img = new Image();
                    const objUrl = URL.createObjectURL(file);
                    img.onload = () => { URL.revokeObjectURL(objUrl); resolve(img); };
                    img.onerror = (err) => { URL.revokeObjectURL(objUrl); reject(err); };
                    img.src = objUrl;
                });

            const maxDim = 1400;
            let w = bitmap.width;
            let h = bitmap.height;
            if (w > maxDim || h > maxDim) {
                if (w >= h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
            if (typeof bitmap.close === 'function') bitmap.close();

            let blob = await new Promise(res => canvas.toBlob(res, 'image/webp', 0.84));
            let mime = 'image/webp';
            let ext = 'webp';
            if (!blob) {
                blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.84));
                mime = 'image/jpeg';
                ext = 'jpg';
            }
            if (blob && blob.size < file.size) {
                const base = (file.name || 'anuncio-gm').replace(/\.[^.]+$/, '');
                return new File([blob], `${base}.${ext}`, { type: mime });
            }
        } catch (e) {}
        return file;
    }

    function actualizarPreviewImagen(url, textoEstado) {
        imagenUrlActual = (url || '').trim();
        const hidden = document.getElementById('gmAnuncioImagenUrl');
        const estado = document.getElementById('gmAnuncioImagenEstado');
        const box = document.getElementById('gmAnuncioImagenPreviewBox');
        const img = document.getElementById('gmAnuncioImagenPreview');
        const fileIn = document.getElementById('gmAnuncioImagenFile');

        if (hidden) hidden.value = imagenUrlActual;
        if (estado) {
            estado.textContent = textoEstado || (imagenUrlActual ? 'Imagen lista en R2' : 'Ninguna imagen seleccionada (clic, arrastra o pega con Ctrl+V)');
        }
        if (box && img) {
            if (imagenUrlActual) {
                img.src = imagenUrlActual;
                box.style.display = 'flex';
            } else {
                img.src = '';
                box.style.display = 'none';
                if (fileIn) fileIn.value = '';
            }
        }
    }

    async function subirImagenAR2(file) {
        if (!file) return;
        const permitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
        if (!permitidos.includes((file.type || '').toLowerCase())) {
            alerta('⚠️ Formato no compatible. Usa JPG, PNG, WEBP o GIF.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alerta('⚠️ La imagen supera el límite de 10 MB.');
            return;
        }

        const btnSubir = document.getElementById('gmBtnSeleccionarImagen');
        const btnGuardar = document.getElementById('gmBtnGuardarAnuncio');
        const urlAnterior = imagenUrlActual;

        subiendoImagen = true;
        if (btnSubir) btnSubir.disabled = true;
        if (btnGuardar) btnGuardar.disabled = true;
        actualizarPreviewImagen(urlAnterior, 'Optimizando y subiendo imagen a R2...');

        try {
            const finalFile = await optimizarImagen(file);
            const fd = new FormData();
            fd.append('file', finalFile);
            const resp = await fetch(R2_UPLOAD_URL, {
                method: 'POST',
                headers: { 'X-Upload-Token': R2_UPLOAD_TOKEN },
                body: fd
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok || !data.ok || !data.url) {
                throw new Error(data.error || 'Error subiendo imagen a R2');
            }
            const kb = Math.max(1, Math.round(finalFile.size / 1024));
            actualizarPreviewImagen(data.url, `Imagen lista en R2 (${kb} KB)`);
            toast('<i class="fas fa-cloud-upload-alt"></i> Imagen subida a R2 correctamente');
        } catch (err) {
            actualizarPreviewImagen(urlAnterior, urlAnterior ? 'Imagen actual cargada' : 'Error al subir imagen');
            alerta('❌ No se pudo subir la imagen a R2: ' + (err.message || 'Inténtalo de nuevo.'));
        } finally {
            subiendoImagen = false;
            if (btnSubir) btnSubir.disabled = false;
            if (btnGuardar) btnGuardar.disabled = false;
        }
    }

    const CATEGORIAS_BASE = ['General', 'Reunión', 'Campamento', 'Investidura', 'Especialidad', 'Servicio', 'Urgente'];

    function actualizarCampoCategoriaOtra() {
        const sel = document.getElementById('gmAnuncioCategoria');
        const inputOtra = document.getElementById('gmAnuncioCategoriaOtra');
        if (!sel || !inputOtra) return;
        const mostrar = sel.value === '__otra__';
        inputOtra.style.display = mostrar ? 'block' : 'none';
        if (!mostrar) inputOtra.value = '';
    }

    function limpiarFormulario() {
        editandoId = null;
        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
        setVal('gmAnuncioTitulo', '');
        setVal('gmAnuncioCategoria', 'General');
        setVal('gmAnuncioCategoriaOtra', '');
        actualizarCampoCategoriaOtra();
        setVal('gmAnuncioUniforme', 'No aplica');
        setVal('gmAnuncioFecha', '');
        setVal('gmAnuncioHora', '');
        setVal('gmAnuncioLugar', 'Templo Principal');
        setVal('gmAnuncioContenido', '');
        const chk = document.getElementById('gmAnuncioFijado');
        if (chk) chk.checked = false;
        actualizarPreviewImagen('', 'Ninguna imagen seleccionada (clic, arrastra o pega con Ctrl+V)');

        const formTitulo = document.getElementById('gmFormAnuncioTitulo');
        const btnGuardar = document.getElementById('gmBtnGuardarAnuncio');
        const btnCancelar = document.getElementById('gmBtnCancelarEdicion');
        if (formTitulo) formTitulo.innerHTML = '<i class="fas fa-plus-circle" style="color:#c99d3b;"></i> Publicar Nuevo Anuncio de Guías Mayores';
        if (btnGuardar) btnGuardar.innerHTML = '<i class="fas fa-paper-plane"></i> Publicar Anuncio en la Nube';
        if (btnCancelar) btnCancelar.style.display = 'none';
    }

    async function cargarDesdeSupabase() {
        if (!window.supabaseClient) {
            setEstadoNube('<i class="fas fa-exclamation-triangle"></i> Sin conexión a Supabase', '#c62828');
            renderizarLista();
            return;
        }
        setEstadoNube('<i class="fas fa-spinner fa-spin"></i> Sincronizando con Supabase...', '#b45309');
        try {
            const { data, error } = await window.supabaseClient
                .from(TABLE_NAME)
                .select('*')
                .order('fijado', { ascending: false })
                .order('orden', { ascending: true })
                .order('creado_en', { ascending: false });

            if (error) throw new Error(error.message || 'Error al leer anuncios');
            listaAnuncios = ordenarLista(data || []);
            setEstadoNube('<i class="fas fa-check-circle"></i> Conectado · Todo se guarda automáticamente en la nube', '#15803d');
            renderizarLista();
        } catch (err) {
            console.error('❌ Error cargando anuncios Guías Mayores:', err);
            setEstadoNube('<i class="fas fa-exclamation-triangle"></i> Error cargando desde la nube', '#c62828');
            renderizarLista();
        }
    }

    function renderizarLista() {
        const cont = document.getElementById('gmAdminListaAnuncios');
        const countEl = document.getElementById('gmAdminContadorAnuncios');
        const buscador = document.getElementById('gmAdminBuscarAnuncio');
        if (!cont) return;

        const q = (buscador ? buscador.value : '').trim().toLowerCase();
        const filtrados = q
            ? listaAnuncios.filter(a =>
                (a.titulo || '').toLowerCase().includes(q) ||
                (a.contenido || '').toLowerCase().includes(q) ||
                (a.categoria || '').toLowerCase().includes(q) ||
                (a.uniforme || '').toLowerCase().includes(q)
            )
            : listaAnuncios;

        if (countEl) {
            countEl.textContent = `${listaAnuncios.length} anuncio${listaAnuncios.length === 1 ? '' : 's'}`;
        }

        if (filtrados.length === 0) {
            cont.innerHTML = `
                <div style="text-align:center; padding:2.2rem 1rem; color:#64748b; background:#f8fafc; border-radius:1rem; border:1px dashed #cbd5e1;">
                    <i class="fas fa-bullhorn" style="font-size:2rem; color:#c99d3b; display:block; margin-bottom:0.6rem;"></i>
                    ${listaAnuncios.length === 0
                        ? 'Aún no hay anuncios publicados para Guías Mayores. Usa el formulario de arriba para crear el primero.'
                        : 'No hay anuncios que coincidan con tu búsqueda.'}
                </div>`;
            return;
        }

        cont.innerHTML = filtrados.map((a) => {
            const fullIdx = listaAnuncios.findIndex(x => String(x.id) === String(a.id));
            const esPrimero = fullIdx <= 0;
            const esUltimo = fullIdx === listaAnuncios.length - 1;
            const idSafe = esc(a.id);
            const tituloRaw = (a.titulo || '').trim();
            const resumen = (a.contenido || '').trim().replace(/\s+/g, ' ').slice(0, 65);
            const visibleTitle = tituloRaw || (resumen ? resumen + ((a.contenido || '').trim().length > 65 ? '…' : '') : (a.imagen ? '📷 Anuncio solo imagen' : '(Sin título)'));

            return `
                <div style="background:#ffffff; border:1.5px solid ${a.fijado ? '#c99d3b' : '#e2e8f0'}; border-radius:1rem; padding:1rem; margin-bottom:0.85rem; display:flex; gap:1rem; align-items:center; flex-wrap:wrap; box-shadow:0 3px 10px rgba(11,28,48,0.04);">
                    ${a.imagen ? `<img src="${esc(a.imagen)}" alt="" style="width:74px; height:58px; object-fit:cover; border-radius:0.65rem; border:1px solid #e2e8f0; flex-shrink:0;" />` : ''}
                    <div style="flex:1; min-width:210px;">
                        <div style="display:flex; flex-wrap:wrap; gap:0.4rem; align-items:center; margin-bottom:0.35rem;">
                            <span style="font-size:0.72rem; font-weight:800; color:#475569; background:#f1f5f9; padding:0.15rem 0.5rem; border-radius:999px;">#${fullIdx + 1}</span>
                            ${a.fijado ? '<span style="font-size:0.72rem; font-weight:800; color:#f4d37a; background:#0b1c30; padding:0.18rem 0.6rem; border-radius:999px;"><i class="fas fa-thumbtack"></i> Fijado</span>' : ''}
                            <span style="font-size:0.72rem; font-weight:700; color:#075985; background:#e0f2fe; padding:0.18rem 0.6rem; border-radius:999px;">${esc(a.categoria || 'Reunión')}</span>
                            ${a.uniforme && a.uniforme !== 'No aplica' ? `<span style="font-size:0.72rem; font-weight:700; color:#92400e; background:#fef3c7; padding:0.18rem 0.6rem; border-radius:999px;"><i class="fas fa-tshirt"></i> ${esc(a.uniforme)}</span>` : ''}
                        </div>
                        <div style="font-weight:700; color:#0b1c30; font-size:0.98rem; margin-bottom:0.2rem;">${esc(visibleTitle)}</div>
                        <div style="font-size:0.8rem; color:#64748b;">
                            ${a.fecha_evento ? `<span><i class="far fa-calendar-alt" style="color:#c99d3b;"></i> ${esc(a.fecha_evento)}</span>` : ''}
                            ${a.hora_evento ? `<span style="margin-left:0.6rem;"><i class="far fa-clock" style="color:#c99d3b;"></i> ${esc(a.hora_evento)}</span>` : ''}
                            ${a.lugar ? `<span style="margin-left:0.6rem;"><i class="fas fa-map-marker-alt" style="color:#c99d3b;"></i> ${esc(a.lugar)}</span>` : ''}
                        </div>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:0.4rem; align-items:center;">
                        <button type="button" data-gm-action="up" data-gm-id="${idSafe}" ${esPrimero ? 'disabled' : ''} title="Subir" style="width:32px; height:32px; border-radius:50%; border:none; background:${esPrimero ? '#e2e8f0' : '#0b2b4f'}; color:${esPrimero ? '#94a3b8' : '#fff'}; cursor:${esPrimero ? 'not-allowed' : 'pointer'};"><i class="fas fa-arrow-up"></i></button>
                        <button type="button" data-gm-action="down" data-gm-id="${idSafe}" ${esUltimo ? 'disabled' : ''} title="Bajar" style="width:32px; height:32px; border-radius:50%; border:none; background:${esUltimo ? '#e2e8f0' : '#0b2b4f'}; color:${esUltimo ? '#94a3b8' : '#fff'}; cursor:${esUltimo ? 'not-allowed' : 'pointer'};"><i class="fas fa-arrow-down"></i></button>
                        <button type="button" data-gm-action="pin" data-gm-id="${idSafe}" title="${a.fijado ? 'Desfijar' : 'Fijar arriba'}" style="border:none; padding:0.42rem 0.72rem; border-radius:999px; background:${a.fijado ? '#0b1c30' : '#f1f5f9'}; color:${a.fijado ? '#f4d37a' : '#334155'}; font-weight:700; font-size:0.78rem; cursor:pointer;"><i class="fas fa-thumbtack"></i> ${a.fijado ? 'Fijado' : 'Fijar'}</button>
                        <button type="button" data-gm-action="edit" data-gm-id="${idSafe}" title="Editar" style="border:none; padding:0.42rem 0.78rem; border-radius:999px; background:#f0a800; color:#fff; font-weight:700; font-size:0.78rem; cursor:pointer;">✏️ Editar</button>
                        <button type="button" data-gm-action="delete" data-gm-id="${idSafe}" title="Eliminar" style="border:none; padding:0.42rem 0.78rem; border-radius:999px; background:#c62828; color:#fff; font-weight:700; font-size:0.78rem; cursor:pointer;">🗑️ Eliminar</button>
                    </div>
                </div>`;
        }).join('');

        cont.querySelectorAll('[data-gm-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-gm-action');
                const id = btn.getAttribute('data-gm-id');
                if (action === 'up') moverAnuncio(id, -1);
                else if (action === 'down') moverAnuncio(id, 1);
                else if (action === 'pin') toggleFijarAnuncio(id);
                else if (action === 'edit') cargarParaEditar(id);
                else if (action === 'delete') solicitarEliminar(id);
            });
        });
    }

    async function guardarAnuncio() {
        if (guardando) return;
        if (subiendoImagen) {
            alerta('⏳ Espera a que termine de subir la imagen a R2 antes de guardar.');
            return;
        }
        if (!window.supabaseClient) {
            alerta('❌ No hay conexión con Supabase. Recarga la página e inténtalo de nuevo.');
            return;
        }

        const titulo = (document.getElementById('gmAnuncioTitulo')?.value || '').trim();
        const catSelect = document.getElementById('gmAnuncioCategoria')?.value || 'General';
        const catOtra = (document.getElementById('gmAnuncioCategoriaOtra')?.value || '').trim();
        const categoria = catSelect === '__otra__' ? (catOtra || 'General') : catSelect;
        const uniforme = document.getElementById('gmAnuncioUniforme')?.value || 'No aplica';
        const fecha_evento = document.getElementById('gmAnuncioFecha')?.value || '';
        const hora_evento = document.getElementById('gmAnuncioHora')?.value || '';
        const lugar = (document.getElementById('gmAnuncioLugar')?.value || '').trim();
        const contenido = (document.getElementById('gmAnuncioContenido')?.value || '').trim();
        const fijado = Boolean(document.getElementById('gmAnuncioFijado')?.checked);
        const imagen = (imagenUrlActual || '').trim();

        if (!titulo && !contenido && !imagen) {
            alerta('⚠️ Agrega al menos un título, contenido o imagen para publicar el anuncio.');
            return;
        }
        if (titulo.length > 200) {
            alerta('⚠️ El título no puede superar los 200 caracteres.');
            return;
        }

        const btnGuardar = document.getElementById('gmBtnGuardarAnuncio');
        const originalHtml = btnGuardar ? btnGuardar.innerHTML : '';
        guardando = true;
        if (btnGuardar) {
            btnGuardar.disabled = true;
            btnGuardar.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando en la nube...';
        }
        setEstadoNube('<i class="fas fa-spinner fa-spin"></i> Guardando anuncio en Supabase...', '#b45309');

        try {
            const esEdicion = editandoId !== null;
            const targetId = esEdicion ? String(editandoId) : ('gm_' + Date.now());
            const existente = esEdicion ? listaAnuncios.find(a => String(a.id) === targetId) : null;
            const minOrden = listaAnuncios.reduce((min, item) => Math.min(min, Number(item.orden) || 0), 0);
            const ordenFinal = esEdicion && existente ? (Number(existente.orden) || 0) : (minOrden - 1);

            const payload = {
                id: targetId,
                titulo,
                contenido,
                categoria,
                uniforme,
                fecha_evento,
                hora_evento,
                lugar: lugar || 'Templo Principal',
                imagen,
                fijado,
                orden: ordenFinal,
                activo: true,
                actualizado_en: new Date().toISOString()
            };

            const { error } = await window.supabaseClient
                .from(TABLE_NAME)
                .upsert([payload], { onConflict: 'id' });

            if (error) throw new Error(error.message || 'No se pudo guardar en Supabase');

            limpiarFormulario();
            await cargarDesdeSupabase();
            window.dispatchEvent(new CustomEvent('anunciosGuiasActualizados'));
            toast(esEdicion
                ? '<i class="fas fa-check-circle"></i> Anuncio actualizado en la nube'
                : '<i class="fas fa-check-circle"></i> Anuncio de Guías Mayores publicado en la nube');
        } catch (err) {
            console.error('❌ Error guardando anuncio Guías Mayores:', err);
            setEstadoNube('<i class="fas fa-exclamation-triangle"></i> Error al guardar', '#c62828');
            alerta('❌ No se pudo guardar el anuncio: ' + (err.message || 'Revisa tu conexión a internet.'));
        } finally {
            guardando = false;
            if (btnGuardar) {
                btnGuardar.disabled = false;
                btnGuardar.innerHTML = originalHtml || '<i class="fas fa-paper-plane"></i> Publicar Anuncio en la Nube';
            }
        }
    }

    function cargarParaEditar(id) {
        const a = listaAnuncios.find(x => String(x.id) === String(id));
        if (!a) return;
        editandoId = String(a.id);

        const setVal = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = v; };
        setVal('gmAnuncioTitulo', a.titulo || '');
        const catActual = (a.categoria || 'General').trim();
        if (CATEGORIAS_BASE.includes(catActual)) {
            setVal('gmAnuncioCategoria', catActual);
            setVal('gmAnuncioCategoriaOtra', '');
        } else {
            setVal('gmAnuncioCategoria', '__otra__');
            setVal('gmAnuncioCategoriaOtra', catActual);
        }
        actualizarCampoCategoriaOtra();
        setVal('gmAnuncioUniforme', a.uniforme || 'No aplica');
        setVal('gmAnuncioFecha', a.fecha_evento || '');
        setVal('gmAnuncioHora', a.hora_evento || '');
        setVal('gmAnuncioLugar', a.lugar || 'Templo Principal');
        setVal('gmAnuncioContenido', a.contenido || '');
        const chk = document.getElementById('gmAnuncioFijado');
        if (chk) chk.checked = Boolean(a.fijado);
        actualizarPreviewImagen(a.imagen || '', a.imagen ? 'Imagen actual cargada' : 'Ninguna imagen seleccionada (clic, arrastra o pega con Ctrl+V)');

        const formTitulo = document.getElementById('gmFormAnuncioTitulo');
        const btnGuardar = document.getElementById('gmBtnGuardarAnuncio');
        const btnCancelar = document.getElementById('gmBtnCancelarEdicion');
        if (formTitulo) formTitulo.innerHTML = '<i class="fas fa-edit" style="color:#f0a800;"></i> Editando Anuncio de Guías Mayores';
        if (btnGuardar) btnGuardar.innerHTML = '<i class="fas fa-save"></i> Guardar Cambios en la Nube';
        if (btnCancelar) btnCancelar.style.display = 'inline-flex';

        const seccion = document.getElementById('seccionAnunciosGuiasAdmin');
        if (seccion) seccion.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function toggleFijarAnuncio(id) {
        const a = listaAnuncios.find(x => String(x.id) === String(id));
        if (!a || !window.supabaseClient) return;
        const nuevoEstado = !a.fijado;
        setEstadoNube('<i class="fas fa-spinner fa-spin"></i> Actualizando fijado...', '#b45309');
        try {
            const { error } = await window.supabaseClient
                .from(TABLE_NAME)
                .update({ fijado: nuevoEstado, actualizado_en: new Date().toISOString() })
                .eq('id', String(id));
            if (error) throw new Error(error.message);
            await cargarDesdeSupabase();
            window.dispatchEvent(new CustomEvent('anunciosGuiasActualizados'));
            toast(nuevoEstado ? '<i class="fas fa-thumbtack"></i> Anuncio fijado arriba' : '<i class="fas fa-thumbtack"></i> Anuncio desfijado', '#0b2b4f');
        } catch (err) {
            alerta('❌ No se pudo cambiar el estado fijado: ' + (err.message || 'Error de conexión'));
        }
    }

    async function moverAnuncio(id, dir) {
        const idx = listaAnuncios.findIndex(x => String(x.id) === String(id));
        const nuevoIdx = idx + dir;
        if (idx === -1 || nuevoIdx < 0 || nuevoIdx >= listaAnuncios.length || !window.supabaseClient) return;

        const copia = [...listaAnuncios];
        const tmp = copia[idx];
        copia[idx] = copia[nuevoIdx];
        copia[nuevoIdx] = tmp;
        listaAnuncios = copia;
        renderizarLista();

        setEstadoNube('<i class="fas fa-spinner fa-spin"></i> Guardando nuevo orden en Supabase...', '#b45309');
        try {
            const updates = copia.map((item, i) => ({
                id: String(item.id),
                titulo: item.titulo || '',
                contenido: item.contenido || '',
                categoria: item.categoria || 'Reunión',
                uniforme: item.uniforme || 'No aplica',
                fecha_evento: item.fecha_evento || '',
                hora_evento: item.hora_evento || '',
                lugar: item.lugar || 'Templo Principal',
                imagen: item.imagen || '',
                fijado: Boolean(item.fijado),
                orden: i + 1,
                activo: item.activo !== false,
                actualizado_en: new Date().toISOString()
            }));
            const { error } = await window.supabaseClient
                .from(TABLE_NAME)
                .upsert(updates, { onConflict: 'id' });
            if (error) throw new Error(error.message);
            setEstadoNube('<i class="fas fa-check-circle"></i> Orden guardado automáticamente en la nube', '#15803d');
            window.dispatchEvent(new CustomEvent('anunciosGuiasActualizados'));
            toast('<i class="fas fa-check-circle"></i> Orden guardado al instante', '#0b2b4f');
        } catch (err) {
            setEstadoNube('<i class="fas fa-exclamation-triangle"></i> Error guardando orden', '#c62828');
            alerta('❌ No se pudo guardar el orden: ' + (err.message || 'Error de conexión'));
            cargarDesdeSupabase();
        }
    }

    function solicitarEliminar(id) {
        const a = listaAnuncios.find(x => String(x.id) === String(id));
        if (!a) return;
        const nombre = esc((a.titulo || '').trim() || (a.contenido || '').trim().slice(0, 45) || 'este anuncio');

        const ejecutar = async () => {
            if (!window.supabaseClient) return;
            setEstadoNube('<i class="fas fa-spinner fa-spin"></i> Eliminando anuncio...', '#b45309');
            try {
                const { error } = await window.supabaseClient
                    .from(TABLE_NAME)
                    .delete()
                    .eq('id', String(id));
                if (error) throw new Error(error.message);
                if (editandoId === String(id)) limpiarFormulario();
                await cargarDesdeSupabase();
                window.dispatchEvent(new CustomEvent('anunciosGuiasActualizados'));
                toast('<i class="fas fa-trash"></i> Anuncio eliminado de la nube', '#c62828');
            } catch (err) {
                setEstadoNube('<i class="fas fa-exclamation-triangle"></i> Error al eliminar', '#c62828');
                alerta('❌ No se pudo eliminar el anuncio: ' + (err.message || 'Error de conexión'));
            }
        };

        if (typeof window.mostrarConfirmAdmin === 'function') {
            window.mostrarConfirmAdmin(
                `¿Eliminar el anuncio de Guías Mayores "<strong>${nombre}</strong>"? Se quitará de inmediato de la página pública.`,
                'Eliminar anuncio de Guías Mayores',
                ejecutar
            );
        } else if (confirm('¿Deseas eliminar este anuncio de Guías Mayores?')) {
            ejecutar();
        }
    }

    function construirSeccionDOM() {
        let seccion = document.getElementById('seccionAnunciosGuiasAdmin');
        if (seccion) return seccion;

        seccion = document.createElement('div');
        seccion.id = 'seccionAnunciosGuiasAdmin';
        seccion.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;background:#f8fafc;z-index:9999;overflow-y:auto;font-family:Inter,sans-serif;display:none;';
        seccion.innerHTML = `
            <div style="background:linear-gradient(135deg,#07192d 0%,#0b2b4f 60%,#153a63 100%);padding:1rem 1.5rem;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:20;box-shadow:0 4px 16px rgba(0,0,0,0.18);flex-wrap:wrap;gap:0.75rem;">
                <div>
                    <h3 style="color:#f4d37a;margin:0;font-size:1.18rem;display:flex;align-items:center;gap:0.5rem;"><i class="fas fa-bullhorn"></i> Anuncios · Club de Guías Mayores</h3>
                    <div id="gmAdminEstadoNube" style="font-size:0.78rem;color:#86efac;margin-top:0.2rem;font-weight:600;"><i class="fas fa-check-circle"></i> Todo se guarda automáticamente en la nube</div>
                </div>
                <button type="button" id="gmBtnVolverPanel" style="background:rgba(255,255,255,0.16);color:#ffffff;border:1px solid rgba(255,255,255,0.28);padding:0.52rem 1.3rem;border-radius:999px;cursor:pointer;font-weight:700;font-size:0.86rem;font-family:Inter,sans-serif;"><i class="fas fa-arrow-left"></i> Volver al Panel</button>
            </div>

            <div style="max-width:920px;margin:1.5rem auto;padding:0 1rem 3rem;">
                <!-- FORMULARIO -->
                <div style="background:#ffffff;border-radius:1.35rem;padding:1.5rem;margin-bottom:1.5rem;box-shadow:0 6px 22px rgba(11,28,48,0.06);border:1px solid #e2e8f0;border-top:4px solid #c99d3b;">
                    <h4 id="gmFormAnuncioTitulo" style="margin:0 0 1.1rem;color:#0b1c30;font-size:1.08rem;display:flex;align-items:center;gap:0.5rem;">
                        <i class="fas fa-plus-circle" style="color:#c99d3b;"></i> Publicar Nuevo Anuncio de Guías Mayores
                    </h4>

                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.85rem;margin-bottom:0.85rem;">
                        <div style="grid-column:1 / -1;">
                            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Título del anuncio</label>
                            <input type="text" id="gmAnuncioTitulo" maxlength="200" placeholder="Ej: Campamento de Guías Mayores · Inscripciones abiertas" style="width:100%;padding:0.7rem 0.95rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.92rem;box-sizing:border-box;" />
                        </div>
                        <div>
                            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Categoría</label>
                            <select id="gmAnuncioCategoria" style="width:100%;padding:0.7rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.9rem;background:#fff;box-sizing:border-box;">
                                <option value="General">General</option>
                                <option value="Reunión">Reunión</option>
                                <option value="Campamento">Campamento</option>
                                <option value="Investidura">Investidura</option>
                                <option value="Especialidad">Especialidad</option>
                                <option value="Servicio">Servicio / Misión</option>
                                <option value="Urgente">Urgente</option>
                                <option value="__otra__">✏️ Otra categoría...</option>
                            </select>
                            <input type="text" id="gmAnuncioCategoriaOtra" maxlength="60" placeholder="Escribe la categoría personalizada..." style="display:none;margin-top:0.5rem;width:100%;padding:0.65rem 0.9rem;border:1.5px solid #c99d3b;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.88rem;box-sizing:border-box;background:#fffdf7;" />
                        </div>
                        <div>
                            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Uniforme requerido</label>
                            <select id="gmAnuncioUniforme" style="width:100%;padding:0.7rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.9rem;background:#fff;box-sizing:border-box;">
                                <option value="No aplica">No aplica</option>
                                <option value="Uniforme de Gala">Uniforme de Gala</option>
                                <option value="Uniforme de Campo">Uniforme de Campo</option>
                                <option value="Camiseta del Club">Camiseta del Club</option>
                            </select>
                        </div>
                        <div>
                            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Fecha (opcional)</label>
                            <input type="date" id="gmAnuncioFecha" style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.9rem;box-sizing:border-box;" />
                        </div>
                        <div>
                            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Hora (opcional)</label>
                            <input type="time" id="gmAnuncioHora" style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.9rem;box-sizing:border-box;" />
                        </div>
                        <div style="grid-column:1 / -1;">
                            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Lugar</label>
                            <input type="text" id="gmAnuncioLugar" value="Templo Principal" placeholder="Ej: Templo Principal / Salón J.A." style="width:100%;padding:0.68rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.9rem;box-sizing:border-box;" />
                        </div>
                    </div>

                    <!-- SUBIDA DE IMAGEN A R2 -->
                    <div id="gmAnuncioUploadBox" style="background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:0.95rem;padding:0.95rem;margin-bottom:0.9rem;">
                        <input type="hidden" id="gmAnuncioImagenUrl" />
                        <input type="file" id="gmAnuncioImagenFile" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none;" />
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">
                            <div>
                                <div style="font-size:0.84rem;font-weight:700;color:#0b1c30;"><i class="fas fa-image" style="color:#c99d3b;"></i> Afiche o foto del anuncio (opcional · Cloudflare R2)</div>
                                <div id="gmAnuncioImagenEstado" style="font-size:0.78rem;color:#64748b;margin-top:0.15rem;">Ninguna imagen seleccionada (clic, arrastra o pega con Ctrl+V)</div>
                            </div>
                            <button type="button" id="gmBtnSeleccionarImagen" style="background:#0b2b4f;color:#fff;border:none;padding:0.5rem 1rem;border-radius:999px;font-weight:700;font-size:0.82rem;cursor:pointer;display:inline-flex;align-items:center;gap:0.4rem;">
                                <i class="fas fa-cloud-upload-alt"></i> Subir imagen
                            </button>
                        </div>
                        <div id="gmAnuncioImagenPreviewBox" style="display:none;margin-top:0.8rem;align-items:center;gap:0.8rem;flex-wrap:wrap;">
                            <img id="gmAnuncioImagenPreview" src="" alt="Vista previa" style="max-height:110px;border-radius:0.65rem;border:1px solid #cbd5e1;" />
                            <button type="button" id="gmBtnQuitarImagen" style="background:#fee2e2;color:#b91c1c;border:none;padding:0.4rem 0.85rem;border-radius:999px;font-weight:700;font-size:0.78rem;cursor:pointer;">
                                <i class="fas fa-times"></i> Quitar imagen
                            </button>
                        </div>
                    </div>

                    <div style="margin-bottom:0.9rem;">
                        <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:0.3rem;">Descripción / detalles del aviso</label>
                        <textarea id="gmAnuncioContenido" rows="3" placeholder="Escribe los detalles, qué deben llevar, horarios o instrucciones..." style="width:100%;padding:0.75rem 0.95rem;border:1.5px solid #cbd5e1;border-radius:0.8rem;font-family:Inter,sans-serif;font-size:0.9rem;resize:vertical;box-sizing:border-box;"></textarea>
                    </div>

                    <label style="display:inline-flex;align-items:center;gap:0.5rem;font-size:0.86rem;font-weight:700;color:#0b1c30;cursor:pointer;margin-bottom:1.1rem;">
                        <input type="checkbox" id="gmAnuncioFijado" style="width:17px;height:17px;accent-color:#c99d3b;cursor:pointer;" />
                        <span>📌 Fijar este anuncio arriba (aviso destacado)</span>
                    </label>

                    <div style="display:flex;gap:0.7rem;flex-wrap:wrap;">
                        <button type="button" id="gmBtnGuardarAnuncio" style="flex:1;min-width:220px;background:linear-gradient(135deg,#d4a038 0%,#c99d3b 100%);color:#0b1c30;border:none;padding:0.85rem 1.5rem;border-radius:999px;font-weight:800;font-size:0.94rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:0.5rem;box-shadow:0 6px 18px rgba(201,157,59,0.32);">
                            <i class="fas fa-paper-plane"></i> Publicar Anuncio en la Nube
                        </button>
                        <button type="button" id="gmBtnCancelarEdicion" style="display:none;background:#e2e8f0;color:#334155;border:none;padding:0.85rem 1.3rem;border-radius:999px;font-weight:700;font-size:0.88rem;cursor:pointer;align-items:center;gap:0.4rem;">
                            <i class="fas fa-times"></i> Cancelar edición
                        </button>
                    </div>
                </div>

                <!-- LISTA DE ANUNCIOS PUBLICADOS -->
                <div style="background:#ffffff;border-radius:1.35rem;padding:1.5rem;box-shadow:0 6px 22px rgba(11,28,48,0.06);border:1px solid #e2e8f0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.8rem;flex-wrap:wrap;margin-bottom:1rem;">
                        <h4 style="margin:0;color:#0b1c30;font-size:1.05rem;display:flex;align-items:center;gap:0.5rem;">
                            <i class="fas fa-list-ul" style="color:#c99d3b;"></i> Anuncios Publicados
                            <span id="gmAdminContadorAnuncios" style="font-size:0.78rem;background:#0b2b4f;color:#fff;padding:0.2rem 0.65rem;border-radius:999px;">0 anuncios</span>
                        </h4>
                        <input type="search" id="gmAdminBuscarAnuncio" placeholder="🔍 Buscar anuncio..." style="padding:0.55rem 0.9rem;border:1.5px solid #cbd5e1;border-radius:999px;font-size:0.88rem;flex:1 1 200px;max-width:100%;box-sizing:border-box;font-family:Inter,sans-serif;" />
                    </div>
                    <div id="gmAdminListaAnuncios"></div>
                </div>
            </div>`;

        document.body.appendChild(seccion);

        document.getElementById('gmBtnVolverPanel').addEventListener('click', cerrarAnunciosGuiasAdmin);
        document.getElementById('gmBtnGuardarAnuncio').addEventListener('click', guardarAnuncio);
        document.getElementById('gmBtnCancelarEdicion').addEventListener('click', limpiarFormulario);
        document.getElementById('gmAdminBuscarAnuncio').addEventListener('input', renderizarLista);
        document.getElementById('gmAnuncioCategoria').addEventListener('change', actualizarCampoCategoriaOtra);

        const fileIn = document.getElementById('gmAnuncioImagenFile');
        document.getElementById('gmBtnSeleccionarImagen').addEventListener('click', () => {
            if (!subiendoImagen && fileIn) fileIn.click();
        });
        fileIn.addEventListener('change', () => {
            const f = fileIn.files && fileIn.files[0];
            if (f) subirImagenAR2(f);
        });
        document.getElementById('gmBtnQuitarImagen').addEventListener('click', () => {
            actualizarPreviewImagen('', 'Ninguna imagen seleccionada (clic, arrastra o pega con Ctrl+V)');
        });

        const uploadBox = document.getElementById('gmAnuncioUploadBox');
        uploadBox.addEventListener('dragover', (e) => { e.preventDefault(); uploadBox.style.borderColor = '#c99d3b'; });
        uploadBox.addEventListener('dragleave', () => { uploadBox.style.borderColor = '#cbd5e1'; });
        uploadBox.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadBox.style.borderColor = '#cbd5e1';
            if (subiendoImagen) return;
            const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
            if (f) subirImagenAR2(f);
        });

        document.addEventListener('paste', (e) => {
            const sec = document.getElementById('seccionAnunciosGuiasAdmin');
            if (!sec || sec.style.display === 'none' || subiendoImagen) return;
            const items = e.clipboardData && e.clipboardData.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type && items[i].type.startsWith('image/')) {
                    const f = items[i].getAsFile();
                    if (f) {
                        e.preventDefault();
                        subirImagenAR2(f);
                        break;
                    }
                }
            }
        });

        return seccion;
    }

    function abrirAnunciosGuiasAdmin() {
        if (typeof window.cerrarModalClub === 'function') {
            window.cerrarModalClub();
        }
        const panel = document.getElementById('panelAdminGeneral');
        const seccion = construirSeccionDOM();
        limpiarFormulario();
        seccion.style.display = 'block';
        seccion.scrollTop = 0;
        if (panel) panel.style.display = 'none';
        document.body.style.overflow = 'hidden';
        cargarDesdeSupabase();
    }

    function cerrarAnunciosGuiasAdmin() {
        const seccion = document.getElementById('seccionAnunciosGuiasAdmin');
        const panel = document.getElementById('panelAdminGeneral');
        if (seccion) seccion.style.display = 'none';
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

    window.abrirAnunciosGuiasAdmin = abrirAnunciosGuiasAdmin;
    window.cerrarAnunciosGuiasAdmin = cerrarAnunciosGuiasAdmin;
})();
