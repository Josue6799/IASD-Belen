/* ==========================================================================
   ANUNCIOS EXCLUSIVOS DEL CLUB DE GUÍAS MAYORES
   Lectura directa desde Supabase (public.anuncios_guias_mayores)
   ========================================================================== */
(function () {
    const TABLE_NAME = 'anuncios_guias_mayores';
    const CACHE_KEY = 'iasd_anuncios_guias_mayores_v1';
    let anunciosCache = [];
    let cargando = false;

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatearFecha(fechaStr) {
        const limpia = (fechaStr || '').trim();
        if (!limpia || limpia === '0001-01-01') return '';
        try {
            const d = new Date(limpia + 'T00:00:00');
            if (isNaN(d.getTime())) return limpia;
            return d.toLocaleDateString('es-CO', {
                weekday: 'short',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch (e) {
            return limpia;
        }
    }

    function formatearHora(horaStr) {
        const h = (horaStr || '').trim();
        if (!h || h === '00:00' || h === '00:00:00' || h === '0:00') return '';
        const partes = h.split(':');
        if (partes.length >= 2) {
            let hh = parseInt(partes[0], 10);
            const mm = partes[1].padStart(2, '0');
            if (!isNaN(hh)) {
                const ampm = hh >= 12 ? 'p. m.' : 'a. m.';
                const h12 = hh % 12 === 0 ? 12 : hh % 12;
                return `${h12}:${mm} ${ampm}`;
            }
        }
        return h;
    }

    function ordenarAnuncios(lista) {
        return [...(Array.isArray(lista) ? lista : [])]
            .filter(a => a && a.activo !== false)
            .sort((a, b) => {
                const fijA = a.fijado ? 1 : 0;
                const fijB = b.fijado ? 1 : 0;
                if (fijB !== fijA) return fijB - fijA;
                const ordA = Number.isFinite(Number(a.orden)) ? Number(a.orden) : 9999;
                const ordB = Number.isFinite(Number(b.orden)) ? Number(b.orden) : 9999;
                if (ordA !== ordB) return ordA - ordB;
                return String(b.creado_en || b.id || '').localeCompare(String(a.creado_en || a.id || ''));
            });
    }

    function claseUniforme(uniforme) {
        const u = (uniforme || '').toLowerCase();
        if (u.includes('gala')) return 'gm-uniforme-gala';
        if (u.includes('campo')) return 'gm-uniforme-campo';
        if (u.includes('camiseta')) return 'gm-uniforme-camiseta';
        return '';
    }

    function claseCategoria(cat) {
        const c = (cat || '').toLowerCase();
        if (c.includes('urgente')) return 'gm-cat-urgente';
        if (c.includes('campamento')) return 'gm-cat-campamento';
        if (c.includes('investidura')) return 'gm-cat-investidura';
        return 'gm-cat-default';
    }

    function construirEnlaceWhatsApp(a) {
        const lineas = ['📢 *Anuncio · Club de Guías Mayores IASD Belén*'];
        if (a.titulo) lineas.push(`*${a.titulo}*`);
        const fecha = formatearFecha(a.fecha_evento);
        const hora = formatearHora(a.hora_evento);
        if (fecha || hora) lineas.push(`📅 ${[fecha, hora].filter(Boolean).join(' · ')}`);
        if (a.lugar) lineas.push(`📍 ${a.lugar}`);
        if (a.uniforme && a.uniforme !== 'No aplica') lineas.push(`👕 Uniforme: ${a.uniforme}`);
        if (a.contenido) {
            const resumen = a.contenido.trim();
            lineas.push('', resumen.length > 260 ? resumen.slice(0, 257) + '...' : resumen);
        }
        lineas.push('', '🔗 Ver anuncio completo: https://belen7.com/#anuncios-guias');
        return 'https://wa.me/?text=' + encodeURIComponent(lineas.join('\n'));
    }

    function renderizarAnunciosGuias(lista) {
        const grid = document.getElementById('gmAnunciosGrid');
        const contador = document.getElementById('gmAnunciosCount');
        if (!grid) return;

        const ordenados = ordenarAnuncios(lista);
        anunciosCache = ordenados;

        if (contador) {
            contador.textContent = ordenados.length === 1
                ? '1 aviso activo'
                : `${ordenados.length} avisos activos`;
        }

        if (ordenados.length === 0) {
            grid.innerHTML = `
                <div class="gm-anuncios-empty">
                    <div class="gm-anuncios-empty-icon"><i class="fas fa-bullhorn"></i></div>
                    <h4>Sin anuncios nuevos por ahora</h4>
                    <p>Cuando la directiva de Guías Mayores publique avisos de reuniones, campamentos, especialidades o investiduras, aparecerán aquí al instante.</p>
                </div>`;
            return;
        }

        grid.innerHTML = ordenados.map(a => {
            const idSafe = escapeHtml(a.id);
            const titulo = escapeHtml(a.titulo || '');
            const contenidoRaw = (a.contenido || '').trim();
            const contenidoHtml = escapeHtml(contenidoRaw).replace(/\n/g, '<br>');
            const imagen = (a.imagen || '').trim();
            const categoria = escapeHtml(a.categoria || 'Reunión');
            const uniforme = (a.uniforme || '').trim();
            const mostrarUniforme = Boolean(uniforme && uniforme !== 'No aplica');
            const fecha = formatearFecha(a.fecha_evento);
            const hora = formatearHora(a.hora_evento);
            const lugar = escapeHtml(a.lugar || '');
            const waHref = construirEnlaceWhatsApp(a);

            return `
                <article class="gm-anuncio-card ${a.fijado ? 'is-pinned' : ''}" data-gm-anuncio-id="${idSafe}">
                    ${imagen ? `
                    <div class="gm-anuncio-media" data-gm-open="${idSafe}" role="button" tabindex="0" aria-label="Ver imagen completa del anuncio">
                        <img src="${escapeHtml(imagen)}" alt="${titulo || 'Anuncio Guías Mayores'}" loading="lazy" />
                        ${a.fijado ? '<span class="gm-anuncio-pin-float"><i class="fas fa-thumbtack"></i> Fijado</span>' : ''}
                    </div>` : ''}
                    <div class="gm-anuncio-body">
                        <div class="gm-anuncio-badges">
                            <span class="gm-anuncio-cat ${claseCategoria(a.categoria)}">${categoria}</span>
                            ${(!imagen && a.fijado) ? '<span class="gm-anuncio-pin-inline"><i class="fas fa-thumbtack"></i> Fijado</span>' : ''}
                            ${mostrarUniforme ? `<span class="gm-anuncio-uniforme ${claseUniforme(uniforme)}"><i class="fas fa-tshirt"></i> ${escapeHtml(uniforme)}</span>` : ''}
                        </div>
                        ${titulo ? `<h3 class="gm-anuncio-title">${titulo}</h3>` : ''}
                        ${(fecha || hora || lugar) ? `
                        <div class="gm-anuncio-meta">
                            ${fecha ? `<span><i class="far fa-calendar-alt"></i> ${escapeHtml(fecha)}</span>` : ''}
                            ${hora ? `<span><i class="far fa-clock"></i> ${escapeHtml(hora)}</span>` : ''}
                            ${lugar ? `<span><i class="fas fa-map-marker-alt"></i> ${lugar}</span>` : ''}
                        </div>` : ''}
                        ${contenidoHtml ? `<div class="gm-anuncio-text">${contenidoHtml}</div>` : ''}
                        <div class="gm-anuncio-actions">
                            <button type="button" class="gm-anuncio-btn-ver" data-gm-open="${idSafe}">
                                <i class="fas fa-expand-alt"></i> Ver completo
                            </button>
                            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="gm-anuncio-btn-wa" aria-label="Compartir anuncio por WhatsApp">
                                <i class="fab fa-whatsapp"></i> Compartir
                            </a>
                        </div>
                    </div>
                </article>`;
        }).join('');

        grid.querySelectorAll('[data-gm-open]').forEach(el => {
            el.addEventListener('click', () => {
                const id = el.getAttribute('data-gm-open');
                abrirDetalleAnuncioGuias(id);
            });
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    abrirDetalleAnuncioGuias(el.getAttribute('data-gm-open'));
                }
            });
        });
    }

    function asegurarModalDetalle() {
        let modal = document.getElementById('gmAnuncioDetalleModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'gmAnuncioDetalleModal';
            modal.className = 'gm-anuncio-modal';
            modal.setAttribute('aria-hidden', 'true');
            modal.setAttribute('role', 'dialog');
            modal.innerHTML = `
                <div class="gm-anuncio-modal-dialog">
                    <button type="button" class="gm-anuncio-modal-close" id="gmAnuncioModalClose" aria-label="Cerrar anuncio">&times;</button>
                    <div id="gmAnuncioModalContent" class="gm-anuncio-modal-content"></div>
                </div>`;
            document.body.appendChild(modal);

            modal.addEventListener('click', (e) => {
                if (e.target === modal) cerrarDetalleAnuncioGuias();
            });
            const closeBtn = document.getElementById('gmAnuncioModalClose');
            if (closeBtn) closeBtn.addEventListener('click', cerrarDetalleAnuncioGuias);
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('open')) {
                    cerrarDetalleAnuncioGuias();
                }
            });
        }
        return modal;
    }

    function abrirDetalleAnuncioGuias(id) {
        const anuncio = anunciosCache.find(a => String(a.id) === String(id));
        if (!anuncio) return;

        const modal = asegurarModalDetalle();
        const content = document.getElementById('gmAnuncioModalContent');
        if (!content) return;

        const titulo = escapeHtml(anuncio.titulo || 'Anuncio de Guías Mayores');
        const contenidoHtml = escapeHtml((anuncio.contenido || '').trim()).replace(/\n/g, '<br>');
        const imagen = (anuncio.imagen || '').trim();
        const categoria = escapeHtml(anuncio.categoria || 'Reunión');
        const uniforme = (anuncio.uniforme || '').trim();
        const mostrarUniforme = Boolean(uniforme && uniforme !== 'No aplica');
        const fecha = formatearFecha(anuncio.fecha_evento);
        const hora = formatearHora(anuncio.hora_evento);
        const lugar = escapeHtml(anuncio.lugar || '');
        const waHref = construirEnlaceWhatsApp(anuncio);

        content.innerHTML = `
            ${imagen ? `<div class="gm-anuncio-modal-img-wrap"><img src="${escapeHtml(imagen)}" alt="${titulo}" /></div>` : ''}
            <div class="gm-anuncio-modal-body">
                <div class="gm-anuncio-badges">
                    <span class="gm-anuncio-cat ${claseCategoria(anuncio.categoria)}">${categoria}</span>
                    ${anuncio.fijado ? '<span class="gm-anuncio-pin-inline"><i class="fas fa-thumbtack"></i> Fijado</span>' : ''}
                    ${mostrarUniforme ? `<span class="gm-anuncio-uniforme ${claseUniforme(uniforme)}"><i class="fas fa-tshirt"></i> ${escapeHtml(uniforme)}</span>` : ''}
                </div>
                <h3 class="gm-anuncio-modal-title">${titulo}</h3>
                ${(fecha || hora || lugar) ? `
                <div class="gm-anuncio-meta">
                    ${fecha ? `<span><i class="far fa-calendar-alt"></i> ${escapeHtml(fecha)}</span>` : ''}
                    ${hora ? `<span><i class="far fa-clock"></i> ${escapeHtml(hora)}</span>` : ''}
                    ${lugar ? `<span><i class="fas fa-map-marker-alt"></i> ${lugar}</span>` : ''}
                </div>` : ''}
                ${contenidoHtml ? `<div class="gm-anuncio-modal-text">${contenidoHtml}</div>` : ''}
                <div class="gm-anuncio-modal-footer">
                    <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="gm-anuncio-btn-wa">
                        <i class="fab fa-whatsapp"></i> Compartir en WhatsApp
                    </a>
                </div>
            </div>`;

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function cerrarDetalleAnuncioGuias() {
        const modal = document.getElementById('gmAnuncioDetalleModal');
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    async function cargarAnunciosGuias() {
        const grid = document.getElementById('gmAnunciosGrid');
        if (!grid || cargando) return;

        // Mostrar caché local si existe mientras llega la respuesta fresca
        if (anunciosCache.length === 0) {
            try {
                const raw = localStorage.getItem(CACHE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        renderizarAnunciosGuias(parsed);
                    }
                }
            } catch (e) {}
        }

        if (!window.supabaseClient) {
            if (anunciosCache.length === 0) renderizarAnunciosGuias([]);
            return;
        }

        cargando = true;
        try {
            const { data, error } = await window.supabaseClient
                .from(TABLE_NAME)
                .select('*')
                .eq('activo', true)
                .order('fijado', { ascending: false })
                .order('orden', { ascending: true })
                .order('creado_en', { ascending: false });

            if (error) {
                console.warn('⚠️ Error cargando anuncios de Guías Mayores:', error);
                if (anunciosCache.length === 0) renderizarAnunciosGuias([]);
                return;
            }

            const lista = Array.isArray(data) ? data : [];
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(lista));
            } catch (e) {}
            renderizarAnunciosGuias(lista);
        } catch (err) {
            console.warn('⚠️ Error de red cargando anuncios de Guías Mayores:', err);
            if (anunciosCache.length === 0) renderizarAnunciosGuias([]);
        } finally {
            cargando = false;
        }
    }

    function initGuiasAnuncios() {
        cargarAnunciosGuias();
        window.addEventListener('pageChanged', (e) => {
            if (e && e.detail && e.detail.pageId === 'guias') {
                cargarAnunciosGuias();
            }
        });
        window.addEventListener('anunciosGuiasActualizados', cargarAnunciosGuias);
    }

    window.GuiasAnuncios = {
        cargar: cargarAnunciosGuias,
        abrirDetalle: abrirDetalleAnuncioGuias,
        cerrarDetalle: cerrarDetalleAnuncioGuias
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(initGuiasAnuncios, 150));
    } else {
        setTimeout(initGuiasAnuncios, 150);
    }
})();
