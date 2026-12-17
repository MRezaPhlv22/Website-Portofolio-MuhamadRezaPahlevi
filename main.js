document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. Dynamic Year
  // =========================================================================
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // =========================================================================
  // 2. Typing Role Effect in Hero
  // =========================================================================
  const typedEl = document.getElementById('typed-role');
  if (typedEl && !prefersReducedMotion) {
    const roles = [
      'Full Stack Web Developer',
      'IT Support Specialist',
      'Web Developer',
      'Administrative Staff'
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = true;

    function typeLoop() {
      const currentRole = roles[roleIdx];
      if (isDeleting) {
        charIdx--;
        typedEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx <= 0) {
          isDeleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(typeLoop, 350);
          return;
        }
        setTimeout(typeLoop, 45);
      } else {
        charIdx++;
        typedEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx >= currentRole.length) {
          isDeleting = true;
          setTimeout(typeLoop, 1800);
          return;
        }
        setTimeout(typeLoop, 75);
      }
    }

    setTimeout(typeLoop, 1800);
  }

  // =========================================================================
  // 3. Mobile Navigation Drawer
  // =========================================================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuIcon = document.getElementById('mobile-menu-icon');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function setMobileMenu(open) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle('hidden', !open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileMenuBtn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    if (mobileMenuIcon) {
      mobileMenuIcon.className = open ? 'ph ph-x text-lg' : 'ph ph-list text-lg';
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  // =========================================================================
  // 4. Skill Category Tabs & Filter
  // =========================================================================
  const tabs = Array.from(document.querySelectorAll('.skill-tab'));
  const skillGrid = document.getElementById('skill-grid');
  const tiles = Array.from(skillGrid.querySelectorAll('.ext-tile'));

  function filterSkills(category) {
    tabs.forEach(tab => {
      const active = tab.id === `tab-${category}`;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    tiles.forEach(tile => {
      const visible = category === 'all' || tile.dataset.category === category;
      tile.classList.toggle('hidden', !visible);
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const category = tab.id.replace('tab-', '');
      filterSkills(category);
    });
  });

  // =========================================================================
  // 5. Full-Page Three.js GPU Particle Field (shader-driven, no fallback)
  // =========================================================================
  const canvas = document.getElementById('bg-canvas');

  if (canvas) {
    if (typeof THREE !== 'undefined') {
      try {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          60,
          window.innerWidth / (window.innerHeight || 1),
          0.1,
          1000
        );
        camera.position.z = 8;

        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);

        const particleCount = 220;
        const positions = new Float32Array(particleCount * 3);
        const seeds = new Float32Array(particleCount);
        const bounds = { x: 12, y: 7, z: 4 };
        for (let i = 0; i < particleCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * bounds.x * 2;
          positions[i * 3 + 1] = (Math.random() - 0.5) * bounds.y * 2;
          positions[i * 3 + 2] = (Math.random() - 0.5) * bounds.z * 2;
          seeds[i] = Math.random() * Math.PI * 2;
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

        const uniforms = {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(0x181f39) },
          uOpacity: { value: 0.6 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        };

        const particleMat = new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          vertexShader: `
            uniform float uTime;
            uniform float uPixelRatio;
            attribute float aSeed;
            varying float vAlpha;
            void main() {
              vec3 p = position;
              p.x += sin(uTime * 0.35 + aSeed) * 0.9;
              p.y += cos(uTime * 0.28 + aSeed * 1.7) * 0.7;
              p.z += sin(uTime * 0.22 + aSeed * 2.3) * 0.5;
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (46.0 + 18.0 * sin(aSeed)) * uPixelRatio / -mv.z;
              vAlpha = 0.5 + 0.5 * sin(uTime * 0.6 + aSeed);
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            uniform float uOpacity;
            varying float vAlpha;
            void main() {
              vec2 c = gl_PointCoord - 0.5;
              float d = length(c);
              if (d > 0.5) discard;
              float edge = smoothstep(0.5, 0.12, d);
              gl_FragColor = vec4(uColor, uOpacity * edge * (0.55 + 0.45 * vAlpha));
            }
          `,
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        function updateSceneTheme() {
          const isDark = document.documentElement.classList.contains('theme-dark');
          uniforms.uColor.value.set(isDark ? 0xF2EEE5 : 0x181F39);
          uniforms.uOpacity.value = isDark ? 0.75 : 0.6;
        }

        window.setSceneTheme = updateSceneTheme;

        window.addEventListener('resize', () => {
          camera.aspect = window.innerWidth / (window.innerHeight || 1);
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight, false);
          uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
          renderer.render(scene, camera);
        });

        const clock = new THREE.Clock();
        function animate() {
          const delta = prefersReducedMotion ? 0.016 * 0.35 : clock.getDelta();
          uniforms.uTime.value += delta;
          renderer.render(scene, camera);
          requestAnimationFrame(animate);
        }
        animate();

        renderer.render(scene, camera);
        updateSceneTheme();
      } catch {
        // leave ambient glow background visible when WebGL is unavailable
      }
    }
  }

  // =========================================================================
  // 6b. Detail panel (pengalaman + proyek) & gallery lightbox (konten di <template>)
  // =========================================================================
  const expListEl = document.getElementById('experience-list');
  const expPanel = document.getElementById('exp-panel');
  const expBody = document.getElementById('exp-body');
  const expSlugEl = document.getElementById('exp-slug');
  const expBackBtn = document.getElementById('exp-back');
  const expCloseBtn = document.getElementById('exp-close');
  const expPanelInner = expPanel?.querySelector('.exp-panel-inner');

  const lb = document.getElementById('exp-lightbox');
  const lbMedia = document.getElementById('lb-media');
  const lbCaption = document.getElementById('lb-caption');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbClose = document.getElementById('lb-close');
  const lbZoomIn = document.getElementById('lb-zoom-in');
  const lbZoomOut = document.getElementById('lb-zoom-out');
  let lbItems = [];
  let lbIndex = 0;
  let lbZoom = 1;
  let lbPan = { x: 0, y: 0 };
  let lbTargetZoom = 1;
  let lbTargetPan = { x: 0, y: 0 };
  let lbRafId = null;
  let detailTriggerEl = null;
  let expHistoryActive = false;

  const expEsc = (str) =>
    String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function renderLightbox() {
    const item = lbItems[lbIndex];
    if (!item || !lbMedia) return;
    stopLightboxLoop();
    lbZoom = 1;
    lbPan = { x: 0, y: 0 };
    lbTargetZoom = 1;
    lbTargetPan = { x: 0, y: 0 };
    lbMedia.innerHTML =
      item.type === 'video'
        ? `<video class="exp-lb-video" src="${expEsc(item.src)}" controls playsinline autoplay></video>`
        : `<img class="exp-lb-img" src="${expEsc(item.src)}" alt="${expEsc(item.caption || '')}" draggable="false" />`;
    if (lbMedia.querySelector('.exp-lb-img')) {
      const img = lbMedia.querySelector('.exp-lb-img');
      img.style.transform = '';
      img.style.transformOrigin = '';
      img.classList.remove('is-zoomed');
    }
    if (lbCaption) lbCaption.classList.add('is-visible');
    if (lbCaption) {
      lbCaption.textContent = `${lbIndex + 1} / ${lbItems.length}${item.caption ? ' · ' + item.caption : ''}`;
    }
    const single = lbItems.length < 2;
    if (lbPrev) lbPrev.classList.toggle('hidden', single);
    if (lbNext) lbNext.classList.toggle('hidden', single);
  }

  function openLightbox(items, index) {
    if (!lb || !items.length) return;
    lbItems = items;
    lbIndex = index;
    renderLightbox();
    lb.classList.remove('hidden');
    lb.classList.add('flex');
    if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
      gsap.fromTo(lbMedia, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: 'power2.out' });
    }
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.add('hidden');
    lb.classList.remove('flex');
    stopLightboxLoop();
    if (lbMedia) lbMedia.innerHTML = '';
  }

  function stepLightbox(dir) {
    if (lbItems.length < 2) return;
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  function clampLightboxPan(pan, scale) {
    const img = lbMedia?.querySelector('.exp-lb-img');
    if (!img) return pan;
    const maxX = Math.max(0, (img.clientWidth * (scale - 1)) / 2);
    const maxY = Math.max(0, (img.clientHeight * (scale - 1)) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, pan.x)), y: Math.min(maxY, Math.max(-maxY, pan.y)) };
  }

  function applyLightboxZoom() {
    const img = lbMedia?.querySelector('.exp-lb-img');
    if (!img) return;
    img.style.transformOrigin = 'center center';
    img.style.transform = `translate(${lbPan.x}px, ${lbPan.y}px) scale(${lbZoom})`;
    img.classList.toggle('is-zoomed', lbZoom > 1);
  }

  function setLightboxZoom(scale) {
    lbTargetZoom = Math.max(1, scale);
    lbTargetPan = clampLightboxPan(lbTargetPan, lbTargetZoom);
    if (lbTargetZoom === 1) lbTargetPan = { x: 0, y: 0 };
    if (lbCaption) lbCaption.classList.toggle('is-visible', lbTargetZoom <= 1.001);
    ensureLightboxLoop();
  }

  function lightboxFrame() {
    const k = 0.18;
    lbZoom += (lbTargetZoom - lbZoom) * k;
    lbPan.x += (lbTargetPan.x - lbPan.x) * k;
    lbPan.y += (lbTargetPan.y - lbPan.y) * k;
    applyLightboxZoom();
    const settled =
      Math.abs(lbZoom - lbTargetZoom) < 0.0005 &&
      Math.abs(lbPan.x - lbTargetPan.x) < 0.05 &&
      Math.abs(lbPan.y - lbTargetPan.y) < 0.05;
    if (settled) {
      lbRafId = null;
      return;
    }
    lbRafId = requestAnimationFrame(lightboxFrame);
  }

  function ensureLightboxLoop() {
    if (lbRafId === null) lbRafId = requestAnimationFrame(lightboxFrame);
  }

  function stopLightboxLoop() {
    if (lbRafId === null) return;
    cancelAnimationFrame(lbRafId);
    lbRafId = null;
  }

  // Detail panel dipakai dua jenis konten: pengalaman (exp-*) dan proyek (proj-*).
  const DETAIL_PREFIX = { pengalaman: 'exp-', proyek: 'proj-' };
  let detailKind = 'pengalaman';

  const detailHas = (kind, slug) =>
    Boolean(slug && DETAIL_PREFIX[kind] && document.getElementById(`${DETAIL_PREFIX[kind]}${slug}`));

  function openDetail(kind, slug, opts = {}) {
    const tpl = detailHas(kind, slug) ? document.getElementById(`${DETAIL_PREFIX[kind]}${slug}`) : null;
    if (!tpl || !expPanel || !expBody) return;

    detailKind = kind;
    expBody.replaceChildren(tpl.content.cloneNode(true));
    expSlugEl.textContent = `${kind} / ${slug}`;

    const gallery = expBody.querySelector('.exp-gallery');
    const countEl = expBody.querySelector('.exp-gallery-count');
    const tileCount = gallery ? gallery.querySelectorAll('.exp-tile').length : 0;
    if (countEl) countEl.textContent = tileCount ? `${tileCount} item` : 'belum ada';

    expPanel.scrollTop = 0;
    if (expPanelInner) expPanelInner.scrollTop = 0;
    expPanel.classList.remove('hidden');
    document.body.classList.add('exp-locked');

    if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
      gsap.fromTo(expPanel, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
      gsap.fromTo(
        expBody.children,
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out', delay: 0.05 }
      );
    }
    expCloseBtn?.focus();

    if (!opts.silent && !expHistoryActive) {
      history.pushState({ detail: kind, slug }, '', `#${kind}/${slug}`);
      expHistoryActive = true;
    }
  }

  function closeDetail(opts = {}) {
    if (!expPanel || expPanel.classList.contains('hidden')) return;
    expPanel.classList.add('hidden');
    document.body.classList.remove('exp-locked');
    closeLightbox();
    if (!opts.silent && expHistoryActive) {
      expHistoryActive = false;
      history.pushState({}, '', `#${detailKind}`);
    }
    detailTriggerEl?.focus();
  }

  const openExp = (slug, opts) => openDetail('pengalaman', slug, opts);
  const closeExp = (opts) => closeDetail(opts);

  expListEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('.exp-item');
    if (!btn) return;
    detailTriggerEl = btn;
    openExp(btn.dataset.exp);
  });

  document.querySelectorAll('.open-project-detail').forEach((btn) => {
    btn.addEventListener('click', () => {
      detailTriggerEl = btn;
      openDetail('proyek', btn.dataset.proj);
    });
  });

  expBackBtn?.addEventListener('click', () => closeExp());
  expCloseBtn?.addEventListener('click', () => closeExp());
  expPanel?.addEventListener('click', (e) => {
    if (e.target === expPanel) closeExp();
  });

  expBody?.addEventListener('click', (e) => {
    const tile = e.target.closest('.exp-tile');
    if (!tile) return;
    const gallery = tile.closest('.exp-gallery');
    const tiles = Array.from(gallery.querySelectorAll('.exp-tile'));
    const items = tiles.map((t) => ({
      src: t.dataset.src,
      caption: t.dataset.caption || '',
      type: t.dataset.type || 'photo',
    }));
    openLightbox(items, tiles.indexOf(tile));
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => stepLightbox(-1));
  lbNext?.addEventListener('click', () => stepLightbox(1));
  lb?.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });

  lbMedia?.addEventListener(
    'wheel',
    (e) => {
      const img = lbMedia.querySelector('.exp-lb-img');
      if (!img) return;
      e.preventDefault();
      const sensitivity = e.ctrlKey ? 0.01 : 0.0022;
      setLightboxZoom(Math.max(1, lbTargetZoom * Math.exp(-e.deltaY * sensitivity)));
    },
    { passive: false }
  );

  lbMedia?.addEventListener('dblclick', (e) => {
    const img = lbMedia.querySelector('.exp-lb-img');
    if (!img) return;
    setLightboxZoom(lbTargetZoom > 1 ? 1 : 2);
  });

  const lbPointers = new Map();
  let lbPinchDist = 0;
  let lbDrag = null;

  const lbPointerDist = () => {
    const ids = [...lbPointers.keys()];
    if (ids.length < 2) return 0;
    const a = lbPointers.get(ids[0]);
    const b = lbPointers.get(ids[1]);
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  lbMedia?.addEventListener('pointerdown', (e) => {
    const img = lbMedia.querySelector('.exp-lb-img');
    if (!img) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    lbMedia.setPointerCapture(e.pointerId);
    lbPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (lbPointers.size === 2) {
      lbPinchDist = lbPointerDist();
      lbDrag = null;
      return;
    }
    if (lbPointers.size === 1 && lbZoom > 1) {
      lbDrag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, baseX: lbPan.x, baseY: lbPan.y };
    }
  });

  lbMedia?.addEventListener('pointermove', (e) => {
    if (!lbPointers.has(e.pointerId)) return;
    lbPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (lbPointers.size === 2) {
      const dist = lbPointerDist();
      if (lbPinchDist > 0 && dist > 0) {
        const factor = 1 + (dist / lbPinchDist - 1) * 0.5;
        lbTargetZoom = Math.max(1, lbTargetZoom * factor);
        lbTargetPan = clampLightboxPan(lbTargetPan, lbTargetZoom);
        ensureLightboxLoop();
      }
      lbPinchDist = dist;
      lbDrag = null;
      return;
    }

    if (lbDrag && lbDrag.id === e.pointerId && lbZoom > 1) {
      const pan = {
        x: lbDrag.baseX + (e.clientX - lbDrag.startX),
        y: lbDrag.baseY + (e.clientY - lbDrag.startY),
      };
      lbTargetPan = clampLightboxPan(pan, lbZoom);
      lbPan.x = lbTargetPan.x;
      lbPan.y = lbTargetPan.y;
      applyLightboxZoom();
    }
  });

  const endLbPointer = (e) => {
    lbPointers.delete(e.pointerId);
    if (lbPointers.size < 2) lbPinchDist = 0;
    if (lbPointers.size === 0) lbDrag = null;
  };
  lbMedia?.addEventListener('pointerup', endLbPointer);
  lbMedia?.addEventListener('pointercancel', endLbPointer);

  lbZoomIn?.addEventListener('click', () => setLightboxZoom(lbTargetZoom * 1.25));
  lbZoomOut?.addEventListener('click', () => setLightboxZoom(lbTargetZoom / 1.25));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (lb && !lb.classList.contains('hidden')) {
      closeLightbox();
      return;
    }
    if (expPanel && !expPanel.classList.contains('hidden')) {
      closeExp();
      return;
    }
    if (mobileMenuBtn?.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      mobileMenuBtn.focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (lb && !lb.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  window.addEventListener('popstate', () => {
    const m = location.hash.match(/^#(pengalaman|proyek)\/(.+)$/);
    expHistoryActive = false;
    if (m && detailHas(m[1], decodeURIComponent(m[2]))) {
      openDetail(m[1], decodeURIComponent(m[2]));
    } else {
      closeDetail({ silent: true });
    }
  });

  (function initDetailDeepLink() {
    const m = location.hash.match(/^#(pengalaman|proyek)\/(.+)$/);
    if (!m) return;
    const slug = decodeURIComponent(m[2]);
    if (!detailHas(m[1], slug)) return;
    expHistoryActive = true;
    setTimeout(() => openDetail(m[1], slug, { silent: true }), 120);
  })();

  // Timeline rail growth + card stagger
  if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined' && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('.exp-timeline').forEach((rail) => {
      const fill = rail.querySelector('.exp-rail-fill');
      if (!fill) return;
      gsap.to(fill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: rail, start: 'top 80%', end: 'bottom 60%', scrub: 0.5 },
      });
      gsap.utils.toArray(rail.querySelectorAll('.exp-item')).forEach((item, i) => {
        gsap.from(item, {
          x: i % 2 === 0 ? -36 : 36,
          opacity: 0,
          duration: 0.5,
          delay: i * 0.05,
          ease: 'power2.out',
          scrollTrigger: { trigger: item, start: 'top 92%', once: true },
        });
      });
    });
  }

  // =========================================================================
  // 6. GSAP Choreography + SplitType + ScrollTrigger
  // =========================================================================
  if (!prefersReducedMotion && typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    const headlineEl = document.getElementById('hero-headline');
    if (headlineEl && typeof SplitType !== 'undefined') {
      const split = new SplitType(headlineEl, { types: 'words,chars' });
      gsap.from(split.chars, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.025,
        ease: 'power3.out',
      });

      // Magnetic chars: pull letters toward cursor within radius
      if (window.matchMedia('(pointer: fine)').matches && split.chars.length) {
        const RADIUS = 90;
        const STRENGTH = 0.35;
        const MAX_PULL = 14;
        const setters = split.chars.map((el) => ({
          el,
          x: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
        }));
        let raf = null;
        let pointer = null;

        function applyMagnet() {
          raf = null;
          if (!pointer) return;
          setters.forEach(({ el, x, y }) => {
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const dx = pointer.x - cx;
            const dy = pointer.y - cy;
            const dist = Math.hypot(dx, dy);
            if (dist > RADIUS || dist < 0.001) {
              x(0);
              y(0);
              return;
            }
            const falloff = 1 - dist / RADIUS;
            const pull = Math.min(MAX_PULL, dist * STRENGTH * falloff);
            x((dx / dist) * pull);
            y((dy / dist) * pull);
          });
        }

        const introEnd = performance.now() + 1200;
        window.addEventListener('pointermove', (e) => {
          if (performance.now() < introEnd) return;
          if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          const hr = headlineEl.getBoundingClientRect();
          if (
            e.clientX < hr.left - RADIUS || e.clientX > hr.right + RADIUS ||
            e.clientY < hr.top - RADIUS || e.clientY > hr.bottom + RADIUS
          ) {
            pointer = null;
            if (!raf) raf = requestAnimationFrame(applyMagnet);
            return;
          }
          pointer = { x: e.clientX, y: e.clientY };
          if (!raf) raf = requestAnimationFrame(applyMagnet);
        }, { passive: true });
      }
    }

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.utils.toArray('.reveal-el').forEach((el, i) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          delay: (i % 3) * 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }
  }

  // =========================================================================
  // 6c. Rough Notation Sketch Accents (IPK circle + Tentang underline)
  // =========================================================================
  if (!prefersReducedMotion && typeof RoughNotation !== 'undefined' && typeof RoughNotation.annotate === 'function') {
    const accents = [
      { id: 'ipk-value', type: 'circle', color: '#FD5B35', padding: 6, strokeWidth: 2.2 },
      { id: 'tentang-heading', type: 'underline', color: '#181F39', padding: 5, strokeWidth: 2 },
    ];
    accents.forEach(({ id, ...opts }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const note = RoughNotation.annotate(el, { ...opts, multiline: false, animationDuration: 700 });
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) {
            note.show();
            io.disconnect();
          }
        }, { threshold: 0.6 });
        io.observe(el);
      } else {
        note.show();
      }
    });
  }

  // =========================================================================
  // 7. Project Preview Galleries (auto-advance fade)
  // =========================================================================
  document.querySelectorAll('[data-gallery]').forEach((gallery) => {
    const imgs = Array.from(gallery.querySelectorAll('.proj-img'));
    if (imgs.length < 2) return;

    const countEl = gallery.querySelector('[data-gallery-count]');
    const bgEl = gallery.querySelector('.proj-bg');
    let index = 0;
    let timer = null;

    const show = (next) => {
      index = (next + imgs.length) % imgs.length;
      imgs.forEach((img, i) => img.classList.toggle('is-active', i === index));
      if (countEl) countEl.textContent = `${index + 1}/${imgs.length}`;
      if (bgEl) bgEl.style.backgroundImage = `url("${imgs[index].getAttribute('src')}")`;
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
    };

    const start = () => {
      if (prefersReducedMotion || timer) return;
      timer = setInterval(() => {
        if (!document.hidden && (!lb || lb.classList.contains('hidden'))) show(index + 1);
      }, 4500);
    };

    gallery.querySelector('[data-gallery-prev]')?.addEventListener('click', () => {
      show(index - 1);
    });
    gallery.querySelector('[data-gallery-next]')?.addEventListener('click', () => {
      show(index + 1);
    });

    gallery.addEventListener('pointerenter', stop);
    gallery.addEventListener('pointerleave', start);
    gallery.addEventListener('focusin', stop);
    gallery.addEventListener('focusout', start);

    gallery.addEventListener('click', (e) => {
      if (e.target.closest('.proj-gallery-nav')) return;
      const items = imgs.map((img) => ({
        src: img.getAttribute('src'),
        caption: img.getAttribute('alt') || '',
        type: 'photo',
      }));
      openLightbox(items, index);
    });

    start();
    show(0);
  });

  // =========================================================================
  // 8. Copy Contact Info to Clipboard
  // =========================================================================
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetSelector = btn.getAttribute('data-copy-target');
      const defaultLabel = btn.getAttribute('data-default-label') || 'Salin';
      const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
      const labelSpan = btn.querySelector('span');
      if (!targetEl || !labelSpan) return;

      try {
        await navigator.clipboard.writeText(targetEl.textContent.trim());
        labelSpan.textContent = 'Tersalin!';
        setTimeout(() => { labelSpan.textContent = defaultLabel; }, 1800);
      } catch {
        labelSpan.textContent = 'Gagal menyalin';
        setTimeout(() => { labelSpan.textContent = defaultLabel; }, 1800);
      }
    });
  });

  // =========================================================================
  // 9. Scroll-Driven Auto Theme Toggle (Cream -> Dark -> Cream, dark: #pengalaman)
  // =========================================================================
  const darkSections = ['pengalaman']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateScrollTheme() {
    const viewportMiddle = window.scrollY + window.innerHeight * 0.45;
    const isDark = darkSections.some((sec) => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      return viewportMiddle >= top && viewportMiddle <= bottom;
    });

    const root = document.documentElement;
    const wasDark = root.classList.contains('theme-dark');
    if (isDark !== wasDark) {
      root.classList.toggle('theme-dark', isDark);
      if (typeof window.setSceneTheme === 'function') {
        window.setSceneTheme();
      }
    }
  }

  window.addEventListener('scroll', updateScrollTheme, { passive: true });
  updateScrollTheme();

  // =========================================================================
  // 10. ID Card Flip + Pointer Tilt
  // =========================================================================
  const idCard = document.getElementById('id-card');
  if (idCard) {
    const idStage = idCard.querySelector('.id-card-stage');
    const idFlip = idCard.querySelector('.id-card-flip');
    const idReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tx = 0;
    let ty = 0;

    const flipTo = (flipped) => {
      const hint = idCard.querySelector('.id-card-hint');
      idCard.classList.toggle('is-flipped', flipped);
      idCard.setAttribute('aria-pressed', String(flipped));
      if (hint) hint.textContent = flipped ? 'Klik untuk sisi A' : 'Klik untuk sisi B';
      if (!idFlip) return;

      if (idReduced || typeof gsap === 'undefined') {
        if (typeof gsap !== 'undefined') gsap.killTweensOf(idFlip);
        idFlip.style.transform = flipped ? 'rotateY(180deg)' : '';
        return;
      }

      gsap.killTweensOf(idFlip);
      gsap.timeline()
        .to(idFlip, { rotateY: flipped ? 180 : 0, duration: 0.75, ease: 'power3.inOut' }, 0)
        .to(idFlip, { rotateX: 4, scale: 1.05, y: -8, duration: 0.375, ease: 'sine.out' }, 0)
        .to(idFlip, { rotateX: 0, scale: 1, y: 0, duration: 0.375, ease: 'sine.in' }, 0.375);
    };

    idCard.addEventListener('click', () => flipTo(!idCard.classList.contains('is-flipped')));

    idCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipTo(!idCard.classList.contains('is-flipped'));
      }
    });

    if (typeof gsap !== 'undefined' && idStage) {
      const applyTilt = () => {
        gsap.to(idStage, {
          rotationX: idReduced ? 0 : -ty * 4,
          rotationY: idReduced ? 0 : tx * 4,
          duration: idReduced ? 0.3 : 0.18,
          ease: 'power2.inOut',
          overwrite: 'auto',
        });
      };
      idCard.addEventListener('pointermove', (e) => {
        const r = idStage.getBoundingClientRect();
        const px = (e.clientX - r.left) / (r.width || 1) - 0.5;
        const py = (e.clientY - r.top) / (r.height || 1) - 0.5;
        tx = px;
        ty = py;
        applyTilt();
      });
      idCard.addEventListener('pointerleave', () => {
        tx = 0;
        ty = 0;
        applyTilt();
      });
    }
  }
});
