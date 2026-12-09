const ClubesManager=function(){"use strict";let _particleCanvases={};let _animationFrameId=null;let _tiltInitialized=false;class ParticleEngine{constructor(canvasId){this.canvas=document.getElementById(canvasId);if(!this.canvas)return;this.ctx=this.canvas.getContext("2d");this.particles=[];this.isRunning=false;this.width=0;this.height=0;this.resizeHandler=this.resize.bind(this);this.init()}init(){this.resize();window.addEventListener("resize",this.resizeHandler);this.createParticles(45)}resize(){if(!this.canvas)return;const rect=this.canvas.parentElement.getBoundingClientRect();this.width=this.canvas.width=rect.width;this.height=this.canvas.height=rect.height}createParticles(count){this.particles=[];for(let i=0;i<count;i++){this.particles.push({x:Math.random()*this.width,y:Math.random()*this.height,radius:Math.random()*2.2+.8,speedY:-(Math.random()*.45+.15),speedX:(Math.random()-.5)*.35,opacity:Math.random()*.65+.25,pulseSpeed:Math.random()*.02+.01,pulseVal:Math.random()*Math.PI,color:Math.random()>.4?"#fde047":"#f59e0b"})}}update(){if(!this.ctx||!this.canvas)return;this.ctx.clearRect(0,0,this.width,this.height);for(let i=0;i<this.particles.length;i++){const p=this.particles[i];p.y+=p.speedY;p.x+=p.speedX;p.pulseVal+=p.pulseSpeed;const currentOpacity=p.opacity+Math.sin(p.pulseVal)*.2;const safeOpacity=Math.max(.1,Math.min(.9,currentOpacity));if(p.y<-10){p.y=this.height+10;p.x=Math.random()*this.width}if(p.x<-10)p.x=this.width+10;if(p.x>this.width+10)p.x=-10;this.ctx.beginPath();this.ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);this.ctx.fillStyle=p.color;this.ctx.globalAlpha=safeOpacity;this.ctx.shadowBlur=8;this.ctx.shadowColor="#f59e0b";this.ctx.fill()}this.ctx.globalAlpha=1;this.ctx.shadowBlur=0}destroy(){window.removeEventListener("resize",this.resizeHandler)}}function _startAnimationLoop(){if(_animationFrameId)cancelAnimationFrame(_animationFrameId);function loop(){for(const key in _particleCanvases){if(_particleCanvases[key]){_particleCanvases[key].update()}}_animationFrameId=requestAnimationFrame(loop)}loop()}function initParticles(clubId){const canvasId=`canvas-particles-${clubId}`;const canvasEl=document.getElementById(canvasId);if(!canvasEl)return;if(!_particleCanvases[clubId]){_particleCanvases[clubId]=new ParticleEngine(canvasId)}else{_particleCanvases[clubId].resize()}_startAnimationLoop()}function initTiltCards(){const isTouchDevice=window.matchMedia("(hover: none) and (pointer: coarse)").matches;const tiltCards=document.querySelectorAll(".tilt-card");tiltCards.forEach(card=>{if(card._tiltAttached)return;card._tiltAttached=true;if(isTouchDevice){return}card.addEventListener("mousemove",e=>{const rect=card.getBoundingClientRect();const x=e.clientX-rect.left;const y=e.clientY-rect.top;const centerX=rect.width/2;const centerY=rect.height/2;const rotateX=(y-centerY)/centerY*-9;const rotateY=(x-centerX)/centerX*9;card.style.transform=`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;const glowX=(x/rect.width*100).toFixed(1)+"%";const glowY=(y/rect.height*100).toFixed(1)+"%";card.style.setProperty("--glow-x",glowX);card.style.setProperty("--glow-y",glowY)});card.addEventListener("mouseleave",()=>{card.style.transform="perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";card.style.transition="transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)"});card.addEventListener("mouseenter",()=>{card.style.transition="none"})});_tiltInitialized=true}function togglePergamino(pergaminoId){const card=document.getElementById(pergaminoId);if(!card)return;const estaAbierto=card.classList.contains("abierto");const btnAction=card.querySelector(".pergamino-btn-action span");if(estaAbierto){card.classList.remove("abierto");if(btnAction)btnAction.textContent="Desenrollar"}else{card.classList.add("abierto");if(btnAction)btnAction.textContent="Enrollar"}}function scrollToSection(targetId){const el=document.getElementById(targetId);if(el){el.scrollIntoView({behavior:"smooth",block:"start"})}}function initClubPage(clubId){setTimeout(()=>{initParticles(clubId);initTiltCards()},100)}document.addEventListener("DOMContentLoaded",()=>{initTiltCards()});return{initClubPage:initClubPage,initParticles:initParticles,initTiltCards:initTiltCards,togglePergamino:togglePergamino,scrollToSection:scrollToSection}}();window.ClubesManager=ClubesManager;


/* ===== LIBRO DE ESTUDIO DE CLUBES: EL CAMINO A CRISTO (PDF + AUDIOLIBRO) ===== */
(function () {
    'use strict';

    const CC_PDF_URL = 'https://media4.egwwritings.org/pdf/es_CC(SC).pdf';
    const CC_CHAPTERS = [
        { num: 1, title: 'El amor supremo', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-01%20-%20El%20amor%20supremo.mp3' },
        { num: 2, title: 'La más urgente necesidad del hombre', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-02%20-%20La%20m%C3%A1s%20urgente%20necesidad%20del%20hombre.mp3' },
        { num: 3, title: 'Un poder misterioso que convence', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-03%20-%20Un%20poder%20misterioso%20que%20convence.mp3' },
        { num: 4, title: 'Para obtener la paz interior', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-04%20-%20Para%20obtener%20la%20paz%20interior.mp3' },
        { num: 5, title: 'La consagración', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-05%20-%20La%20consagraci%C3%B3n.mp3' },
        { num: 6, title: 'Maravillas obradas por la fe', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-06%20-%20Maravillas%20obradas%20por%20la%20fe.mp3' },
        { num: 7, title: 'Cómo lograr una magnífica renovación', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-07%20-%20C%C3%B3mo%20lograr%20una%20magnifica%20renovaci%C3%B3n.mp3' },
        { num: 8, title: 'El secreto del crecimiento', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-08%20-%20El%20secreto%20del%20crecimiento.mp3' },
        { num: 9, title: 'El gozo de la colaboración', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-09%20-%20El%20gozo%20de%20la%20colaboraci%C3%B3n.mp3' },
        { num: 10, title: 'Los dos lenguajes de la Providencia', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-10%20-%20Los%20dos%20lenguajes%20de%20la%20Providencia.mp3' },
        { num: 11, title: '¿Puede el hombre comunicarse con la divinidad?', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-11%20-%20Puede%20el%20hombre%20comunicarse%20con%20la%20divinidad.mp3' },
        { num: 12, title: '¿Qué debe hacerse con la duda?', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-12%20-%20Qu%C3%A9%20debe%20hacerse%20con%20la%20duda.mp3' },
        { num: 13, title: 'La fuente de regocijo y felicidad', url: 'https://ellenwhiteaudio.org/audio/sp/sc/CC-13%20-%20La%20fuente%20de%20regocijo%20y%20felicidad.mp3' }
    ];

    function initCaminoCristo() {
        const listEl = document.getElementById('ccChaptersList');
        const player = document.getElementById('ccAudioPlayer');
        const titleEl = document.getElementById('ccAudioCurrentTitle');
        const prevBtn = document.getElementById('ccPrevBtn');
        const nextBtn = document.getElementById('ccNextBtn');
        const speedBtns = document.querySelectorAll('[data-cc-speed]');
        const playPauseBtn = document.getElementById('ccPlayPauseBtn');
        const seekBar = document.getElementById('ccSeekBar');
        const timeCurrentEl = document.getElementById('ccTimeCurrent');
        const timeDurationEl = document.getElementById('ccTimeDuration');
        const rewindBtn = document.getElementById('ccRewindBtn');
        const forwardBtn = document.getElementById('ccForwardBtn');

        let currentIndex = 0;
        let isSeeking = false;

        function formatTime(secs) {
            if (!isFinite(secs) || secs < 0) return '0:00';
            const total = Math.floor(secs);
            const mins = Math.floor(total / 60);
            const rem = total % 60;
            return `${mins}:${String(rem).padStart(2, '0')}`;
        }

        function updatePlayButtonUI() {
            if (!playPauseBtn || !player) return;
            const icon = playPauseBtn.querySelector('i');
            if (icon) {
                icon.className = player.paused ? 'fas fa-play' : 'fas fa-pause';
            }
            playPauseBtn.classList.toggle('is-playing', !player.paused);
        }

        function updateSeekUI() {
            if (!player || !seekBar) return;
            const dur = isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
            const cur = isFinite(player.currentTime) ? player.currentTime : 0;
            const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
            if (!isSeeking) {
                seekBar.value = pct.toFixed(2);
            }
            seekBar.style.setProperty('--cc-progress', `${pct.toFixed(2)}%`);
            if (timeCurrentEl) timeCurrentEl.textContent = formatTime(cur);
            if (timeDurationEl) timeDurationEl.textContent = formatTime(dur);
        }

        function renderList() {
            if (!listEl) return;
            listEl.innerHTML = CC_CHAPTERS.map((ch, idx) => `
                <button type="button" class="cc-chapter-btn ${idx === currentIndex ? 'active' : ''}" data-cc-idx="${idx}" role="listitem">
                    <span class="cc-chapter-main">
                        <span class="cc-chapter-num">${ch.num}</span>
                        <span class="cc-chapter-name">${ch.title}</span>
                    </span>
                    <i class="fas ${idx === currentIndex ? 'fa-volume-up' : 'fa-play-circle'}"></i>
                </button>
            `).join('');

            listEl.querySelectorAll('[data-cc-idx]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const idx = parseInt(btn.getAttribute('data-cc-idx'), 10);
                    selectChapter(idx, true);
                });
            });
        }

        function selectChapter(idx, autoplay) {
            if (idx < 0 || idx >= CC_CHAPTERS.length) return;
            currentIndex = idx;
            const ch = CC_CHAPTERS[idx];
            if (titleEl) titleEl.textContent = `Capítulo ${ch.num} · ${ch.title}`;
            if (player) {
                const rate = player.playbackRate || 1;
                player.src = ch.url;
                player.load();
                player.playbackRate = rate;
                if (autoplay) player.play().catch(() => {});
            }
            updateSeekUI();
            updatePlayButtonUI();
            renderList();
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                const prev = currentIndex > 0 ? currentIndex - 1 : CC_CHAPTERS.length - 1;
                selectChapter(prev, true);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const next = (currentIndex + 1) % CC_CHAPTERS.length;
                selectChapter(next, true);
            });
        }

        if (player) {
            player.addEventListener('play', updatePlayButtonUI);
            player.addEventListener('pause', updatePlayButtonUI);
            player.addEventListener('loadedmetadata', updateSeekUI);
            player.addEventListener('durationchange', updateSeekUI);
            player.addEventListener('timeupdate', updateSeekUI);
            player.addEventListener('ended', () => {
                updatePlayButtonUI();
                if (currentIndex + 1 < CC_CHAPTERS.length) {
                    selectChapter(currentIndex + 1, true);
                }
            });
        }

        if (playPauseBtn && player) {
            playPauseBtn.addEventListener('click', () => {
                if (player.paused) {
                    player.play().catch(() => {});
                } else {
                    player.pause();
                }
            });
        }

        if (seekBar && player) {
            const applySeek = () => {
                const dur = isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
                const pct = parseFloat(seekBar.value) || 0;
                seekBar.style.setProperty('--cc-progress', `${pct}%`);
                if (dur > 0) {
                    const targetTime = (pct / 100) * dur;
                    if (timeCurrentEl) timeCurrentEl.textContent = formatTime(targetTime);
                    player.currentTime = targetTime;
                }
            };
            seekBar.addEventListener('pointerdown', () => { isSeeking = true; });
            seekBar.addEventListener('pointerup', () => { isSeeking = false; applySeek(); });
            seekBar.addEventListener('input', applySeek);
            seekBar.addEventListener('change', () => { isSeeking = false; applySeek(); });
        }

        if (rewindBtn && player) {
            rewindBtn.addEventListener('click', () => {
                player.currentTime = Math.max(0, (player.currentTime || 0) - 15);
                updateSeekUI();
            });
        }

        if (forwardBtn && player) {
            forwardBtn.addEventListener('click', () => {
                const dur = isFinite(player.duration) && player.duration > 0 ? player.duration : (player.currentTime || 0) + 15;
                player.currentTime = Math.min(dur, (player.currentTime || 0) + 15);
                updateSeekUI();
            });
        }

        updatePlayButtonUI();
        updateSeekUI();

        speedBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const spd = parseFloat(btn.getAttribute('data-cc-speed')) || 1;
                speedBtns.forEach(b => b.classList.toggle('active', b === btn));
                if (player) player.playbackRate = spd;
            });
        });

        renderList();

        // Modal Visor PDF Integrado (mover directo a <body> para centrado real en el viewport)
        const openBtn = document.getElementById('btnAbrirLibroCC');
        const modal = document.getElementById('modalLibroCC');
        const iframe = document.getElementById('ccPdfIframe');
        const closeBtn = document.getElementById('ccPdfCloseBtn');
        const toggleBtn = document.getElementById('ccPdfToggleViewer');
        const fsBtn = document.getElementById('ccPdfFullscreenBtn');

        if (modal && modal.parentElement !== document.body) {
            document.body.appendChild(modal);
        }

        let usePdfJs = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

        function updateFsButtonUI() {
            if (!fsBtn || !modal) return;
            const isFs = modal.classList.contains('is-fullscreen') || document.fullscreenElement === modal;
            fsBtn.innerHTML = isFs
                ? '<i class="fas fa-compress"></i> Reducir'
                : '<i class="fas fa-expand"></i> Pantalla grande';
        }

        function togglePdfFullscreen() {
            if (!modal) return;
            const isFs = modal.classList.contains('is-fullscreen') || document.fullscreenElement === modal;
            if (!isFs) {
                modal.classList.add('is-fullscreen');
                if (modal.requestFullscreen) {
                    modal.requestFullscreen().catch(() => {});
                }
            } else {
                modal.classList.remove('is-fullscreen');
                if (document.fullscreenElement === modal && document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                }
            }
            updateFsButtonUI();
        }

        function loadPdfFrame() {
            if (!iframe) return;
            iframe.src = usePdfJs
                ? `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(CC_PDF_URL)}#zoom=page-width`
                : `${CC_PDF_URL}#toolbar=1&navpanes=0&zoom=page-width`;
        }

        function openPdfModal() {
            if (!modal) return;
            if (modal.parentElement !== document.body) {
                document.body.appendChild(modal);
            }
            loadPdfFrame();
            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            updateFsButtonUI();
        }

        function closePdfModal() {
            if (!modal) return;
            if (document.fullscreenElement === modal && document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            }
            modal.classList.remove('is-fullscreen');
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
            if (iframe) iframe.src = 'about:blank';
            document.body.style.overflow = '';
            updateFsButtonUI();
        }

        if (openBtn) openBtn.addEventListener('click', openPdfModal);
        if (closeBtn) closeBtn.addEventListener('click', closePdfModal);
        if (fsBtn) fsBtn.addEventListener('click', togglePdfFullscreen);
        document.addEventListener('fullscreenchange', () => {
            if (modal && document.fullscreenElement !== modal) {
                modal.classList.remove('is-fullscreen');
            }
            updateFsButtonUI();
        });
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                usePdfJs = !usePdfJs;
                loadPdfFrame();
            });
        }
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closePdfModal();
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
                closePdfModal();
            }
        });

        // Modal Reproductor Tipo YouTube (13 Capítulos de El Camino a Cristo)
        const CC_YT_PLAYLIST_ID = 'PLrr_XJlhUGIR4XOx15Prxn9E4G1EQPcan';
        const CC_YT_VIDEOS = [
            { num: 1, id: 'QMHos1G6pl0', title: 'El amor supremo' },
            { num: 2, id: '-dKO8fxftjg', title: 'La más urgente necesidad del hombre' },
            { num: 3, id: 'MO_vUXFJeZ8', title: 'Un poder misterioso que convence' },
            { num: 4, id: 't2K6JEniGF0', title: 'Para obtener la paz interior' },
            { num: 5, id: 'iNWEQyNM7W0', title: 'La consagración' },
            { num: 6, id: '28HKUvtfyfY', title: 'Maravillas obradas por la fe' },
            { num: 7, id: 'DLgu5VN2btE', title: 'Cómo lograr una magnífica renovación' },
            { num: 8, id: 'YB8xmSyaDAo', title: 'El secreto del crecimiento' },
            { num: 9, id: '0tiz5mKRqdw', title: 'El gozo de la colaboración' },
            { num: 10, id: 'UQbqI4lRmrM', title: 'Los dos lenguajes de la Providencia' },
            { num: 11, id: '-yarPjc2kck', title: '¿Puede el hombre comunicarse con la divinidad?' },
            { num: 12, id: 'U8VXvUmcvLs', title: '¿Qué debe hacerse con la duda?' },
            { num: 13, id: '2NASGeU6mAQ', title: 'La fuente de regocijo y felicidad' }
        ];

        const ytModal = document.getElementById('modalVideosCC');
        const ytOpenBtn = document.getElementById('btnAbrirVideosCC');
        const ytThumbBtn = document.getElementById('btnThumbVideosCC');
        const ytCloseBtn = document.getElementById('ccYtCloseBtn');
        const ytFsBtn = document.getElementById('ccYtFullscreenBtn');
        const ytIframe = document.getElementById('ccYtIframe');
        const ytTitleEl = document.getElementById('ccYtCurrentTitle');
        const ytBadgeEl = document.getElementById('ccYtChapterBadge');
        const ytCounterEl = document.getElementById('ccYtCounter');
        const ytExtLink = document.getElementById('ccYtExternalLink');
        const ytPrevBtn = document.getElementById('ccYtPrevBtn');
        const ytNextBtn = document.getElementById('ccYtNextBtn');
        const ytListEl = document.getElementById('ccYtPlaylist');

        if (ytModal && ytModal.parentElement !== document.body) {
            document.body.appendChild(ytModal);
        }

        let ytIndex = 0;

        function updateYtFsUI() {
            if (!ytFsBtn || !ytModal) return;
            const isFs = ytModal.classList.contains('is-fullscreen') || document.fullscreenElement === ytModal;
            ytFsBtn.innerHTML = isFs
                ? '<i class="fas fa-compress"></i> Reducir'
                : '<i class="fas fa-expand"></i> Pantalla grande';
        }

        function renderYtPlaylist() {
            if (!ytListEl) return;
            ytListEl.innerHTML = CC_YT_VIDEOS.map((v, idx) => `
                <button type="button" class="cc-yt-item ${idx === ytIndex ? 'active' : ''}" data-cc-yt-idx="${idx}" role="listitem">
                    <div class="cc-yt-item-thumb">
                        <img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="Capítulo ${v.num}: ${v.title}" loading="lazy" />
                        <span class="cc-yt-item-num">${String(v.num).padStart(2, '0')}</span>
                    </div>
                    <div class="cc-yt-item-info">
                        <span class="cc-yt-item-title">Cap. ${v.num} · ${v.title}</span>
                        <span class="cc-yt-item-sub">${idx === ytIndex ? '▶ Reproduciendo ahora' : 'EllenWhiteAudio · Español'}</span>
                    </div>
                </button>
            `).join('');

            ytListEl.querySelectorAll('[data-cc-yt-idx]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const idx = parseInt(btn.getAttribute('data-cc-yt-idx'), 10);
                    selectYtVideo(idx, true);
                });
            });
        }

        function selectYtVideo(idx, autoplay) {
            if (idx < 0 || idx >= CC_YT_VIDEOS.length) return;
            ytIndex = idx;
            const v = CC_YT_VIDEOS[idx];
            if (ytTitleEl) ytTitleEl.textContent = `Capítulo ${v.num} · ${v.title}`;
            if (ytBadgeEl) ytBadgeEl.textContent = `Capítulo ${v.num} de ${CC_YT_VIDEOS.length}`;
            if (ytCounterEl) ytCounterEl.textContent = `${v.num} / ${CC_YT_VIDEOS.length}`;
            if (ytExtLink) ytExtLink.href = `https://www.youtube.com/watch?v=${v.id}&list=${CC_YT_PLAYLIST_ID}`;
            if (ytIframe) {
                ytIframe.src = `https://www.youtube.com/embed/${v.id}?rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}`;
            }
            renderYtPlaylist();
            const activeItem = ytListEl ? ytListEl.querySelector('.cc-yt-item.active') : null;
            if (activeItem && activeItem.scrollIntoView) {
                activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }

        function openYtModal(startIdx) {
            if (!ytModal) return;
            if (ytModal.parentElement !== document.body) {
                document.body.appendChild(ytModal);
            }
            if (player && !player.paused) {
                try { player.pause(); } catch (e) {}
            }
            ytModal.classList.add('open');
            ytModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            selectYtVideo(typeof startIdx === 'number' ? startIdx : ytIndex, true);
            updateYtFsUI();
        }

        function closeYtModal() {
            if (!ytModal) return;
            if (document.fullscreenElement === ytModal && document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            }
            ytModal.classList.remove('is-fullscreen');
            ytModal.classList.remove('open');
            ytModal.setAttribute('aria-hidden', 'true');
            if (ytIframe) ytIframe.src = 'about:blank';
            document.body.style.overflow = '';
            updateYtFsUI();
        }

        function toggleYtFullscreen() {
            if (!ytModal) return;
            const isFs = ytModal.classList.contains('is-fullscreen') || document.fullscreenElement === ytModal;
            if (!isFs) {
                ytModal.classList.add('is-fullscreen');
                if (ytModal.requestFullscreen) {
                    ytModal.requestFullscreen().catch(() => {});
                }
            } else {
                ytModal.classList.remove('is-fullscreen');
                if (document.fullscreenElement === ytModal && document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                }
            }
            updateYtFsUI();
        }

        if (ytOpenBtn) ytOpenBtn.addEventListener('click', () => openYtModal(ytIndex));
        if (ytThumbBtn) ytThumbBtn.addEventListener('click', () => openYtModal(ytIndex));
        if (ytCloseBtn) ytCloseBtn.addEventListener('click', closeYtModal);
        if (ytFsBtn) ytFsBtn.addEventListener('click', toggleYtFullscreen);
        if (ytPrevBtn) {
            ytPrevBtn.addEventListener('click', () => {
                const prev = ytIndex > 0 ? ytIndex - 1 : CC_YT_VIDEOS.length - 1;
                selectYtVideo(prev, true);
            });
        }
        if (ytNextBtn) {
            ytNextBtn.addEventListener('click', () => {
                const next = (ytIndex + 1) % CC_YT_VIDEOS.length;
                selectYtVideo(next, true);
            });
        }
        if (ytModal) {
            ytModal.addEventListener('click', (e) => {
                if (e.target === ytModal) closeYtModal();
            });
        }
        document.addEventListener('fullscreenchange', () => {
            if (ytModal && document.fullscreenElement !== ytModal) {
                ytModal.classList.remove('is-fullscreen');
            }
            updateYtFsUI();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && ytModal && ytModal.classList.contains('open')) {
                closeYtModal();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCaminoCristo);
    } else {
        initCaminoCristo();
    }
})();

/* ===== AUDIO DE IDEALES (R2 VOZ NATURAL) Y HIMNOS OFICIALES (YOUTUBE) DE LOS 3 CLUBES ===== */
(function () {
    const IDEALES_AUDIO_URLS = {
        aventureros_voto: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664234014-3b54c1e8.mp3',
        aventureros_lema: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664232829-9b1c1219.mp3',
        aventureros_ley: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664233530-62583fe8.mp3',
        conquistadores_voto: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664235757-72c57bb2.mp3',
        conquistadores_blanco: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664234453-a4be8687.mp3',
        conquistadores_lema: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664234797-9463688b.mp3',
        conquistadores_ley: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664235313-0e53b997.mp3',
        guias_voto: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664237565-0f1e89e7.mp3',
        guias_blanco: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664236208-1499bcf0.mp3',
        guias_lema: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664236559-4aadd5ff.mp3',
        guias_ley: 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/audio/1796664237138-7b6a967b.mp3'
    };

    let currentAudio = null;
    let currentBtn = null;

    function resetBtn(btn) {
        if (!btn) return;
        btn.classList.remove('is-playing');
        const defaultLabel = btn.dataset.defaultLabel || 'Escuchar';
        btn.innerHTML = `<i class="fas fa-volume-up"></i> <span>${defaultLabel}</span>`;
    }

    function stopCurrentIdealAudio() {
        if (currentAudio) {
            try {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            } catch (e) {}
            currentAudio = null;
        }
        if (currentBtn) {
            resetBtn(currentBtn);
            currentBtn = null;
        }
    }

    function initClubIdealesAudio() {
        document.querySelectorAll('.club-ideal-audio-btn[data-ideal-audio]').forEach(btn => {
            if (btn.dataset.audioBound) return;
            btn.dataset.audioBound = '1';
            const span = btn.querySelector('span');
            btn.dataset.defaultLabel = span ? span.textContent.trim() : 'Escuchar';

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const key = btn.getAttribute('data-ideal-audio');
                const url = IDEALES_AUDIO_URLS[key];
                if (!url) return;

                if (currentBtn === btn && currentAudio && !currentAudio.paused) {
                    stopCurrentIdealAudio();
                    return;
                }

                stopCurrentIdealAudio();

                const audio = new Audio(url);
                currentAudio = audio;
                currentBtn = btn;
                btn.classList.add('is-playing');
                btn.innerHTML = '<i class="fas fa-stop"></i> <span>Detener</span>';

                audio.addEventListener('ended', () => {
                    if (currentBtn === btn) stopCurrentIdealAudio();
                });
                audio.addEventListener('error', () => {
                    if (currentBtn === btn) stopCurrentIdealAudio();
                });

                const playPromise = audio.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => {
                        if (currentBtn === btn) stopCurrentIdealAudio();
                    });
                }
            });
        });

        document.querySelectorAll('.club-himno-cover-btn[data-himno-yt]').forEach(btn => {
            if (btn.dataset.ytBound) return;
            btn.dataset.ytBound = '1';
            btn.addEventListener('click', () => {
                stopCurrentIdealAudio();
                const ytId = btn.getAttribute('data-himno-yt');
                const title = btn.getAttribute('data-himno-title') || 'Himno Oficial';
                const shell = btn.closest('.club-himno-video-shell');
                if (!shell || !ytId) return;
                shell.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}?rel=0&playsinline=1&autoplay=1" title="${title.replace(/"/g, '&quot;')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initClubIdealesAudio);
    } else {
        initClubIdealesAudio();
    }

    // Acceso directo por enlace: /#camino-a-cristo, /#anuncios-guias, /#evaluaciones-guias o /?ir=...
    let deepLinkUserInteracted = false;
    ['touchstart', 'wheel', 'mousedown'].forEach(ev => {
        window.addEventListener(ev, () => { deepLinkUserInteracted = true; }, { passive: true, once: true });
    });

    function obtenerDestinoGuias() {
        const hash = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
        const params = new URLSearchParams(window.location.search || '');
        const ir = (params.get('ir') || '').trim().toLowerCase();
        const target = ir || hash;
        if (target === 'camino-a-cristo' || target === 'audio-camino-a-cristo' || target === 'guias-audio') return 'audio';
        if (target === 'anuncios-guias' || target === 'seccion-anuncios-guias' || target === 'guias-anuncios') return 'anuncios';
        if (target === 'lms-guias' || target === 'seccion-lms-guias' || target === 'evaluaciones-guias') return 'evaluaciones';
        if (target === 'guias') return 'guias';
        return '';
    }

    function redirigirAEvaluacionesGuias() {
        if (!/evaluaciones-guias\.html/i.test(window.location.pathname || '')) {
            window.location.replace('/evaluaciones-guias.html');
        }
    }

    function ocultarBienvenidaParaEnlaceDirecto() {
        if (typeof window.cerrarModalBienvenida === 'function') {
            try { window.cerrarModalBienvenida(); } catch (e) {}
        }
        const modalB = document.getElementById('modalBienvenida');
        if (modalB) modalB.style.display = 'none';
        document.body.style.overflow = '';
    }

    function desplazarADestinoGuias(destino, forzar) {
        if (!forzar && deepLinkUserInteracted) return;
        let el = null;
        if (destino === 'audio') {
            el = document.getElementById('audio-camino-a-cristo') || document.getElementById('ccAudioPlayer');
        } else if (destino === 'anuncios') {
            el = document.getElementById('seccion-anuncios-guias');
            if (window.GuiasAnuncios && typeof window.GuiasAnuncios.cargar === 'function') {
                window.GuiasAnuncios.cargar();
            }
        }
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0) return;
        const y = Math.max(0, rect.top + window.pageYOffset - 85);
        window.scrollTo({ top: y, behavior: 'smooth' });
        el.style.boxShadow = '0 0 0 4px rgba(201, 157, 59, 0.8), 0 18px 40px rgba(11, 43, 79, 0.25)';
        setTimeout(() => { el.style.boxShadow = ''; }, 4000);
    }

    function abrirEnlaceDirectoCaminoCristo() {
        const destino = obtenerDestinoGuias();
        if (!destino) return;

        if (destino === 'evaluaciones') {
            redirigirAEvaluacionesGuias();
            return;
        }

        if (destino === 'audio' || destino === 'anuncios') {
            deepLinkUserInteracted = false;
            ocultarBienvenidaParaEnlaceDirecto();

            const irAGuiasYSeccion = () => {
                if (typeof window.showPage !== 'function') return false;
                const guiasEl = document.getElementById('guias');
                const yaActivo = guiasEl && guiasEl.classList.contains('active');
                if (!yaActivo) {
                    window.showPage('guias');
                } else {
                    desplazarADestinoGuias(destino, true);
                }
                return true;
            };

            const onPageChanged = (e) => {
                if (e && e.detail && e.detail.pageId === 'guias' && obtenerDestinoGuias() === destino) {
                    window.removeEventListener('pageChanged', onPageChanged);
                    ocultarBienvenidaParaEnlaceDirecto();
                    setTimeout(() => desplazarADestinoGuias(destino, true), 120);
                    setTimeout(() => desplazarADestinoGuias(destino, false), 700);
                    setTimeout(() => desplazarADestinoGuias(destino, false), 1400);
                }
            };
            window.addEventListener('pageChanged', onPageChanged);

            let intentos = 0;
            const timer = setInterval(() => {
                intentos++;
                if (irAGuiasYSeccion() || intentos >= 20) {
                    clearInterval(timer);
                    setTimeout(() => {
                        if (obtenerDestinoGuias() !== destino) return;
                        ocultarBienvenidaParaEnlaceDirecto();
                        const guiasEl = document.getElementById('guias');
                        if (guiasEl && !guiasEl.classList.contains('active') && typeof window.showPage === 'function') {
                            window.showPage('guias');
                        } else {
                            desplazarADestinoGuias(destino, false);
                        }
                    }, 450);
                }
            }, 150);
        } else if (destino === 'guias') {
            setTimeout(() => {
                if (typeof window.showPage === 'function') window.showPage('guias');
            }, 300);
        }
    }

    if (obtenerDestinoGuias() === 'evaluaciones') {
        redirigirAEvaluacionesGuias();
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(abrirEnlaceDirectoCaminoCristo, 220));
    } else {
        setTimeout(abrirEnlaceDirectoCaminoCristo, 220);
    }
    window.addEventListener('load', () => {
        const destino = obtenerDestinoGuias();
        if (destino === 'evaluaciones') {
            redirigirAEvaluacionesGuias();
            return;
        }
        if (destino === 'audio' || destino === 'anuncios') {
            ocultarBienvenidaParaEnlaceDirecto();
            const guiasEl = document.getElementById('guias');
            if (guiasEl && !guiasEl.classList.contains('active') && typeof window.showPage === 'function') {
                window.showPage('guias');
            } else {
                setTimeout(() => desplazarADestinoGuias(destino, false), 200);
            }
        }
    });
    window.addEventListener('hashchange', () => {
        const destino = obtenerDestinoGuias();
        if (destino === 'evaluaciones') {
            redirigirAEvaluacionesGuias();
            return;
        }
        if (destino === 'audio' || destino === 'anuncios') {
            setTimeout(abrirEnlaceDirectoCaminoCristo, 220);
        }
    });
})();
