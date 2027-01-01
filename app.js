/* ==========================================================================
   ZEPHLIN — Interactive Engine
   Drafting Canvas, Magnetic Cursor, Scroll-Spy, Service Ledger,
   Project Archive Modal, Process Tabs & Brief Submission Console
   ========================================================================== */

(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  document.documentElement.classList.remove('no-js');

  /* ------------------------------------------------------------------------
     1. Live IST Studio Clock
  ------------------------------------------------------------------------ */
  const liveClock = $('#liveClock');
  const menuClock = $('#menuClock');

  function updateClock() {
    try {
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
      const label = `IST ${timeStr}`;
      if (liveClock) liveClock.textContent = label;
      if (menuClock) menuClock.textContent = label;
    } catch {
      /* Fallback silently */
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     2. Toast Utility
  ------------------------------------------------------------------------ */
  const toastEl = $('#toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll State, Progress Bar & Scroll-Spy
  ------------------------------------------------------------------------ */
  const header = $('#siteHeader');
  const progressBar = $('#scrollProgress');
  const navLinks = $$('.nav-link');
  const sections = $$('main section[id]');

  function handleScroll() {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', y > 40);
    }

    let current = 'home';
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 200) {
        current = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     4. Full-Screen Mobile Menu
  ------------------------------------------------------------------------ */
  const menuToggle = $('#menuToggle');
  const fullscreenMenu = $('#fullscreenMenu');

  function toggleMenu(forceState) {
    const isOpen = typeof forceState === 'boolean' ? forceState : !fullscreenMenu.classList.contains('open');
    fullscreenMenu.classList.toggle('open', isOpen);
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    fullscreenMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle && fullscreenMenu) {
    menuToggle.addEventListener('click', () => toggleMenu());
    $$('.menu-link', fullscreenMenu).forEach((link) => {
      link.addEventListener('click', () => toggleMenu(false));
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Hero Drafting Canvas (60fps orbital wireframe geometry)
  ------------------------------------------------------------------------ */
  const canvas = $('#heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      pointer.tx = e.clientX / window.innerWidth;
      pointer.ty = e.clientY / window.innerHeight;
    }, { passive: true });

    const particles = Array.from({ length: 24 }, (_, idx) => ({
      angle: (idx / 24) * Math.PI * 2,
      radiusScale: 0.35 + (idx % 5) * 0.2,
      speed: (idx % 2 === 0 ? 1 : -1) * (0.0018 + (idx % 4) * 0.0007),
      size: idx % 3 === 0 ? 2.2 : 1.3,
    }));

    let t = 0;
    function renderCanvas() {
      t += 0.0048;
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;

      ctx.clearRect(0, 0, w, h);

      const cx = w * (0.68 + (pointer.x - 0.5) * 0.09);
      const cy = h * (0.44 + (pointer.y - 0.5) * 0.09);
      const baseR = Math.min(w, h) * 0.34;

      // Subtle drafting rings & dial ticks
      ctx.save();
      ctx.translate(cx, cy);

      // Soft ambient glow core
      const glow = ctx.createRadialGradient(0, 0, baseR * 0.05, 0, 0, baseR * 0.9);
      glow.addColorStop(0, 'rgba(255, 68, 34, 0.11)');
      glow.addColorStop(1, 'rgba(255, 68, 34, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Precision outer dial tick marks
      const tickCount = 72;
      ctx.save();
      ctx.rotate(-t * 0.25);
      for (let m = 0; m < tickCount; m++) {
        const ang = (m / tickCount) * Math.PI * 2;
        const isMajor = m % 6 === 0;
        const r1 = baseR * 1.12;
        const r2 = baseR * (isMajor ? 1.175 : 1.145);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
        ctx.strokeStyle = isMajor ? 'rgba(255, 68, 34, 0.35)' : 'rgba(242, 239, 233, 0.09)';
        ctx.lineWidth = isMajor ? 1.3 : 0.8;
        ctx.stroke();
      }
      ctx.restore();

      for (let i = 0; i < 4; i++) {
        const r = baseR * (0.45 + i * 0.24);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = i === 2 ? 'rgba(255, 68, 34, 0.22)' : 'rgba(242, 239, 233, 0.07)';
        ctx.lineWidth = i === 2 ? 1.25 : 1;
        ctx.setLineDash(i % 2 === 0 ? [4, 10] : []);
        ctx.stroke();
      }

      // Rotating meridian ellipses with pulsing node halos
      ctx.setLineDash([]);
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.rotate(t * (k % 2 === 0 ? 1.05 : -0.75) + (k * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 0.92, baseR * (0.28 + k * 0.12), 0, 0, Math.PI * 2);
        ctx.strokeStyle = k === 0 ? 'rgba(255, 68, 34, 0.28)' : 'rgba(242, 239, 233, 0.07)';
        ctx.stroke();

        // Orbiting node dot + halo
        const a = t * 2.2 + k * 2.1;
        const nx = Math.cos(a) * baseR * 0.92;
        const ny = Math.sin(a) * baseR * (0.28 + k * 0.12);
        if (k === 0) {
          const pulseR = 7 + Math.sin(t * 8) * 3.5;
          ctx.beginPath();
          ctx.arc(nx, ny, pulseR, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 68, 34, 0.22)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(nx, ny, k === 0 ? 3.8 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = k === 0 ? '#FF4422' : 'rgba(242, 239, 233, 0.58)';
        ctx.fill();
        ctx.restore();
      }

      // Drifting orbital micro-particles
      particles.forEach((p, idx) => {
        p.angle += p.speed;
        const px = Math.cos(p.angle) * baseR * p.radiusScale;
        const py = Math.sin(p.angle) * baseR * p.radiusScale;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = idx % 6 === 0 ? 'rgba(255, 68, 34, 0.55)' : 'rgba(242, 239, 233, 0.24)';
        ctx.fill();
      });

      // Crosshair axis
      ctx.beginPath();
      ctx.moveTo(-baseR * 1.2, 0);
      ctx.lineTo(baseR * 1.2, 0);
      ctx.moveTo(0, -baseR * 1.2);
      ctx.lineTo(0, baseR * 1.2);
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
      requestAnimationFrame(renderCanvas);
    }

    renderCanvas();
  }

  /* ------------------------------------------------------------------------
     6. Custom Magnetic Cursor (Fine Pointer Desktop Only)
  ------------------------------------------------------------------------ */
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorDot = $('#cursorDot');
  const cursorRing = $('#cursorRing');
  const cursorLabel = $('#cursorLabel');

  if (hasFinePointer && cursorDot && cursorRing) {
    document.body.classList.add('custom-cursor-active');
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.left = `${mx}px`;
      cursorDot.style.top = `${my}px`;
    }, { passive: true });

    function tickCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      requestAnimationFrame(tickCursor);
    }
    tickCursor();

    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('expanded');
        cursorDot.classList.add('hidden-dot');
        if (cursorLabel) cursorLabel.textContent = el.dataset.cursor;
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('expanded');
        cursorDot.classList.remove('hidden-dot');
      });
    });

    // Magnetic button pull
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Animated Blueprint Counters
  ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1200;
        const start = performance.now();

        function step(now) {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  $$('[data-count]').forEach((el) => counterObserver.observe(el));

  /* ------------------------------------------------------------------------
     8. Interactive 4-Step Process Tabs
  ------------------------------------------------------------------------ */
  const processSteps = [
    {
      duration: 'PHASE 01 — DAYS 1–2',
      heading: 'Strategy, audience mapping & sharp positioning',
      copy: 'We unpack your business goals, target audience, competitors, and required features. Together we define a clear site architecture and conversion journey before a single pixel is drawn.',
      items: [
        'Project roadmap & milestone plan',
        'Information architecture & sitemap',
        'Technical stack recommendation',
      ],
    },
    {
      duration: 'PHASE 02 — DAYS 3–6',
      heading: 'Bespoke editorial layout & interactive prototyping',
      copy: 'No recycled templates. We design a distinctive visual language — typography, color hierarchy, motion cues, and responsive grid systems — engineered to stand out in your industry.',
      items: [
        'Custom desktop & mobile wireframes',
        'Visual design system & typography',
        'Clickable review checkpoint',
      ],
    },
    {
      duration: 'PHASE 03 — DAYS 7–12',
      heading: 'Precision front-end & full-stack engineering',
      copy: 'We turn the approved design into clean, fast, accessible, SEO-ready code with smooth interactions, working forms, payment/API integrations, and rigorous cross-device QA.',
      items: [
        'Responsive production codebase',
        'Performance & Core Web Vitals tuning',
        'Cross-browser & mobile QA testing',
      ],
    },
    {
      duration: 'PHASE 04 — LAUNCH & BEYOND',
      heading: 'Seamless deployment, analytics & ongoing care',
      copy: 'We handle domain setup, hosting deployment, SSL, SEO indexing, and launch monitoring — then stay by your side with updates, redesigns, and maintenance whenever you need us.',
      items: [
        'Production launch & SSL setup',
        'Analytics & lead form verification',
        'Post-launch support & maintenance',
      ],
    },
  ];

  const procTabs = $$('.process-tab');
  const procDuration = $('#procDuration');
  const procHeading = $('#procHeading');
  const procCopy = $('#procCopy');
  const procList = $('#procList');

  procTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.step);
      const data = processSteps[idx];
      if (!data) return;

      procTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });

      procDuration.textContent = data.duration;
      procHeading.textContent = data.heading;
      procCopy.textContent = data.copy;
      procList.innerHTML = data.items.map((item) => `<li>${item}</li>`).join('');
    });
  });

  /* ------------------------------------------------------------------------
     9. Interactive Services Ledger + Live Preview Panel
  ------------------------------------------------------------------------ */
  const servicePreviews = {
    business: {
      index: 'SPEC 01 / 06',
      img: 'assets/live-skyrovix.png',
      title: 'Business Website Development',
      sub: 'Featured: skyrovix.in & yrnovatech.in',
    },
    ecommerce: {
      index: 'SPEC 02 / 06',
      img: 'assets/live-vinix.png',
      title: 'E-commerce Website Development',
      sub: 'Featured: vinix.online digital storefront',
    },
    portfolio: {
      index: 'SPEC 03 / 06',
      img: 'assets/live-sastikeyan-interior.png',
      title: 'Portfolio Website Development',
      sub: 'Featured: sastikeyaninterior.in showcase',
    },
    landing: {
      index: 'SPEC 04 / 06',
      img: 'assets/live-vinix.png',
      title: 'Landing Page Development',
      sub: 'High-velocity launch pages focused on conversion.',
    },
    webapp: {
      index: 'SPEC 05 / 06',
      img: 'assets/live-yrnovatech.png',
      title: 'Custom Web Application Development',
      sub: 'Featured: yrnovatech.in scalable web platform',
    },
    redesign: {
      index: 'SPEC 06 / 06',
      img: 'assets/live-sastikeyan-construction.png',
      title: 'Website Redesign & Maintenance',
      sub: 'Featured: construction.sastikeyaninterior.in',
    },
  };

  const serviceRows = $$('.service-row');
  const previewIndex = $('#previewIndex');
  const previewImage = $('#previewImage');
  const previewTitle = $('#previewTitle');
  const previewSub = $('#previewSub');

  function updateServicePreview(id) {
    const data = servicePreviews[id];
    if (!data || !previewImage) return;
    previewIndex.textContent = data.index;
    previewTitle.textContent = data.title;
    previewSub.textContent = data.sub;
    if (previewImage.getAttribute('src') !== data.img) {
      previewImage.style.opacity = '0.35';
      setTimeout(() => {
        previewImage.setAttribute('src', data.img);
        previewImage.style.opacity = '1';
      }, 120);
    }
  }

  serviceRows.forEach((row) => {
    const trigger = $('.service-trigger', row);
    const id = row.dataset.serviceId;

    row.addEventListener('mouseenter', () => updateServicePreview(id));

    trigger.addEventListener('click', () => {
      const wasActive = row.classList.contains('active');
      serviceRows.forEach((r) => {
        r.classList.remove('active');
        $('.service-trigger', r).setAttribute('aria-expanded', 'false');
      });
      if (!wasActive) {
        row.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        updateServicePreview(id);
      }
    });
  });

  // Auto-select service inside Contact Form when clicking "Book This Service"
  const projectTypeSelect = $('#projectType');
  const quickChips = $$('.q-chip');

  function setSelectedProjectType(serviceName) {
    if (projectTypeSelect) {
      projectTypeSelect.value = serviceName;
    }
    quickChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.type === serviceName);
    });
  }

  $$('.book-service-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const serviceName = btn.dataset.selectService;
      setSelectedProjectType(serviceName);
      $('#contact').scrollIntoView({ behavior: 'smooth' });
      showToast(`Selected: ${serviceName}`);
      setTimeout(() => $('#clientName')?.focus({ preventScroll: true }), 650);
    });
  });

  /* ------------------------------------------------------------------------
     10. Filterable Project Archive & Case Study Modal
  ------------------------------------------------------------------------ */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  const caseStudies = {
    skyrovix: {
      meta: 'LIVE PROJECT • TECH PLATFORM • SKYROVIX.IN',
      title: 'Skyrovix',
      img: 'assets/live-skyrovix.png',
      url: 'https://skyrovix.in',
      desc: 'A bold technology and digital solutions platform designed and built by our team to present Skyrovix with modern engineering polish and sharp brand authority.',
      challenge: 'Establishing a distinctive, trustworthy online presence that communicates technical expertise quickly on both desktop and mobile.',
      solution: 'Crafted a clean, high-contrast responsive website with clear service pathways, fast page loads, and seamless client inquiry integration.',
      tags: ['Live Site', 'Tech Platform', 'Responsive UI', 'Team Build'],
      service: 'Business Website Development',
    },
    vinix: {
      meta: 'LIVE PROJECT • DIGITAL BRAND • VINIX.ONLINE',
      title: 'Vinix',
      img: 'assets/live-vinix.png',
      url: 'https://vinix.online',
      desc: 'A sleek, modern digital web platform created by our team for Vinix — balancing strong visual storytelling with fast, frictionless navigation.',
      challenge: 'Delivering an unmistakable, contemporary identity that stands out visually while keeping performance razor-sharp across every device.',
      solution: 'Engineered a lightweight, mobile-first web experience featuring crisp layouts, intuitive navigation, and optimized asset delivery.',
      tags: ['Live Site', 'Digital Platform', 'Performance', 'Team Build'],
      service: 'Custom Web Application Development',
    },
    skyrocodex: {
      meta: 'LIVE PROJECT • TECH ECOSYSTEM • SKYROCODEX.SKYROVIX.ONLINE',
      title: 'SkyroCodex',
      img: 'assets/live-skyrocodex.png',
      url: 'https://skyrocodex.skyrovix.online',
      desc: 'A specialized developer and technology platform built under the Skyrovix ecosystem to deliver fast, clean digital tooling and documentation experiences.',
      challenge: 'Structuring a technical subdomain experience that loads rapidly, stays visually cohesive with Skyrovix, and feels effortless to navigate.',
      solution: 'Built a focused, responsive web platform with crisp typography, streamlined navigation, and optimized asset delivery across desktop and mobile.',
      tags: ['Live Site', 'Subdomain', 'Web App', 'Team Build'],
      service: 'Custom Web Application Development',
    },
    skyrovixOnline: {
      meta: 'LIVE PROJECT • DIGITAL PLATFORM • SKYROVIX.ONLINE',
      title: 'Skyrovix Online',
      img: 'assets/live-skyrovix-online.png',
      url: 'https://skyrovix.online',
      desc: 'Extended online digital hub powering the Skyrovix brand with clean modern architecture, fast loading speeds, and responsive cross-device UX.',
      challenge: 'Creating a unified secondary web presence that reinforces the core brand while offering quick access to online initiatives and services.',
      solution: 'Shipped a sleek, performance-tuned web experience with clear visual hierarchy, mobile-first responsiveness, and seamless outbound links.',
      tags: ['Live Site', 'Digital Hub', 'Responsive UI', 'Team Build'],
      service: 'Business Website Development',
    },
    yrnovatech: {
      meta: 'LIVE PROJECT • TECH COMPANY • YRNOVATECH.IN',
      title: 'YR Nova Tech',
      img: 'assets/live-yrnovatech.png',
      url: 'https://yrnovatech.in',
      desc: 'Corporate technology website built for YR Nova Tech to showcase innovation-led services, capabilities, and streamlined business contact workflows.',
      challenge: 'Organizing multiple technology offerings into an effortless, executive-ready browsing experience that converts visitors into inquiries.',
      solution: 'Architected a structured corporate web flagship with clear section hierarchy, modern typography, SEO-ready markup, and direct lead capture.',
      tags: ['Live Site', 'Business Website', 'SEO Ready', 'Team Build'],
      service: 'Business Website Development',
    },
    sastikeyanInterior: {
      meta: 'LIVE PROJECT • INTERIOR DESIGN • SASTIKEYANINTERIOR.IN',
      title: 'Sastikeyan Interior',
      img: 'assets/live-sastikeyan-interior.png',
      url: 'https://sastikeyaninterior.in',
      desc: 'Warm, editorial interior design studio website showcasing bespoke living rooms, modular kitchens, wardrobes, and turnkey interior projects.',
      challenge: 'Conveying craftsmanship, warmth, and design taste online so homeowners and commercial clients immediately trust the studio.',
      solution: 'Designed a refined, visual-first portfolio & business site with seamless gallery browsing, mobile responsiveness, and direct consultation booking.',
      tags: ['Live Site', 'Interior Design', 'Portfolio', 'Team Build'],
      service: 'Portfolio Website Development',
    },
    sastikeyanConstruction: {
      meta: 'LIVE PROJECT • CONSTRUCTION • CONSTRUCTION.SASTIKEYANINTERIOR.IN',
      title: 'Sastikeyan Construction',
      img: 'assets/live-sastikeyan-construction.png',
      url: 'https://construction.sastikeyaninterior.in',
      desc: 'Dedicated construction division website for the Sastikeyan Group, built on a custom subdomain to highlight civil works, residential builds, and commercial projects.',
      challenge: 'Separating the construction business cleanly from the interior studio while keeping cohesive brand trust and effortless navigation.',
      solution: 'Shipped a structured subdomain site tailored for residential & commercial construction inquiries, clear service breakdowns, and reliable mobile usability.',
      tags: ['Live Site', 'Construction', 'Subdomain Architecture', 'Team Build'],
      service: 'Website Redesign and Maintenance',
    },
  };

  const modal = $('#projectModal');
  const modalClose = $('#modalClose');
  const modalMedia = $('#modalMedia');
  const modalMeta = $('#modalMeta');
  const modalTitle = $('#modalTitle');
  const modalDesc = $('#modalDesc');
  const modalChallenge = $('#modalChallenge');
  const modalSolution = $('#modalSolution');
  const modalTags = $('#modalTags');
  const modalBookBtn = $('#modalBookBtn');
  const modalLiveLink = $('#modalLiveLink');
  let activeModalService = '';

  function openModal(key) {
    const cs = caseStudies[key];
    if (!cs || !modal) return;
    activeModalService = cs.service;
    modalMedia.innerHTML = `<img src="${cs.img}" alt="${cs.title}" />`;
    modalMeta.textContent = cs.meta;
    modalTitle.textContent = cs.title;
    modalDesc.textContent = cs.desc;
    modalChallenge.textContent = cs.challenge;
    modalSolution.textContent = cs.solution;
    modalTags.innerHTML = cs.tags.map((t) => `<span>${t}</span>`).join('');
    if (modalLiveLink && cs.url) {
      modalLiveLink.href = cs.url;
      modalLiveLink.style.display = 'inline-flex';
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.project));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      if (fullscreenMenu?.classList.contains('open')) toggleMenu(false);
    }
  });
  if (modalBookBtn) {
    modalBookBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal();
      if (activeModalService) setSelectedProjectType(activeModalService);
      $('#contact').scrollIntoView({ behavior: 'smooth' });
      showToast(`Pre-selected: ${activeModalService}`);
    });
  }

  /* ------------------------------------------------------------------------
     11. Copy Contact Details & Back-to-Top
  ------------------------------------------------------------------------ */
  $$('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  const backToTop = $('#backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     12. Contact Form — Chips, Validation & Confirmation Ticket Receipt
  ------------------------------------------------------------------------ */
  const contactForm = $('#contactForm');
  const briefReceipt = $('#briefReceipt');
  const charCount = $('#charCount');
  const projectReq = $('#projectReq');

  if (projectTypeSelect) {
    projectTypeSelect.addEventListener('change', () => {
      setSelectedProjectType(projectTypeSelect.value);
    });
  }

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      setSelectedProjectType(chip.dataset.type);
    });
  });

  if (projectReq && charCount) {
    projectReq.addEventListener('input', () => {
      charCount.textContent = `${projectReq.value.length} / 1000`;
    });
  }

  function setError(inputId, errId, msg) {
    const input = $(`#${inputId}`);
    const err = $(`#${errId}`);
    const group = input?.closest('.field-group');
    if (group) group.classList.toggle('invalid', Boolean(msg));
    if (err) err.textContent = msg;
    return !msg;
  }

  let lastSummaryText = '';

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = $('#clientName').value.trim();
      const email = $('#clientEmail').value.trim();
      const phone = $('#clientPhone').value.trim();
      const type = $('#projectType').value.trim();
      const req = $('#projectReq').value.trim();

      const vName = setError('clientName', 'errName', name.length >= 2 ? '' : 'Please enter your full name.');
      const vEmail = setError(
        'clientEmail',
        'errEmail',
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Please enter a valid email address.'
      );
      const vPhone = setError(
        'clientPhone',
        'errPhone',
        phone.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a valid phone number.'
      );
      const vType = setError('projectType', 'errType', type ? '' : 'Please select a project type.');
      const vReq = setError(
        'projectReq',
        'errReq',
        req.length >= 15 ? '' : 'Please share at least 15 characters about your project.'
      );

      if (!(vName && vEmail && vPhone && vType && vReq)) {
        showToast('Please review the highlighted fields.');
        return;
      }

      const submitBtn = $('#submitBtn');
      const submitText = $('.btn-submit-text', submitBtn);
      submitBtn.disabled = true;
      submitText.textContent = 'Transmitting Brief...';

      setTimeout(() => {
        const refId = `ZPH-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        lastSummaryText = [
          `REF ID     : ${refId}`,
          `NAME       : ${name}`,
          `EMAIL      : ${email}`,
          `PHONE      : ${phone}`,
          `PROJECT    : ${type}`,
          `DETAILS    : ${req}`,
        ].join('\n');

        $('#receiptId').textContent = refId;
        $('#receiptName').textContent = name.split(' ')[0];
        $('#receiptSummary').textContent = lastSummaryText;

        const emailReceiptBtn = $('#emailReceiptBtn');
        if (emailReceiptBtn) {
          const subject = encodeURIComponent(`[ZEPHLIN Brief ${refId}] ${type}`);
          const body = encodeURIComponent(lastSummaryText);
          emailReceiptBtn.href = `mailto:hello.zephlin@gmail.com?subject=${subject}&body=${body}`;
        }

        contactForm.hidden = true;
        briefReceipt.hidden = false;
        submitBtn.disabled = false;
        submitText.textContent = 'Transmit Project Brief';
        showToast(`Brief received — Ref ${refId}`);
      }, 650);
    });
  }

  const copyReceiptBtn = $('#copyReceiptBtn');
  if (copyReceiptBtn) {
    copyReceiptBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(lastSummaryText);
        showToast('Brief summary copied to clipboard.');
      } catch {
        showToast('Summary ready to copy.');
      }
    });
  }

  const newBriefBtn = $('#newBriefBtn');
  if (newBriefBtn && contactForm && briefReceipt) {
    newBriefBtn.addEventListener('click', () => {
      contactForm.reset();
      quickChips.forEach((c) => c.classList.remove('active'));
      if (charCount) charCount.textContent = '0 / 1000';
      briefReceipt.hidden = true;
      contactForm.hidden = false;
    });
  }
})();

/* ==========================================================================
   MOTION GRAPHICS ENGINE — Preloader, Parallax, 3D Tilt & Velocity Skew
   ========================================================================== */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = document.getElementById('introLoader');
  const loaderBar = document.getElementById('loaderBar');
  const loaderCount = document.getElementById('loaderCount');

  // 1. Shutter Curtain Preloader (fast, tactile architectural boot)
  if (loader && !prefersReduced) {
    document.body.classList.add('loader-waiting');
    let progress = 0;
    const start = performance.now();
    const duration = 720;

    function tickLoader(now) {
      const p = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      progress = Math.round(eased * 100);
      if (loaderBar) loaderBar.style.width = `${progress}%`;
      if (loaderCount) loaderCount.textContent = `${String(progress).padStart(3, '0')}%`;

      if (p < 1) {
        requestAnimationFrame(tickLoader);
      } else {
        setTimeout(() => {
          loader.classList.add('done');
          document.body.classList.remove('loader-waiting');
          setTimeout(() => loader.remove(), 950);
        }, 120);
      }
    }
    requestAnimationFrame(tickLoader);
  } else if (loader) {
    loader.remove();
  }

  if (prefersReduced) return;

  // 2. Hero Scroll Parallax & Rotating Stamp Velocity Boost
  const heroMain = document.querySelector('.hero-main');
  const heroStamp = document.querySelector('.hero-stamp');
  const marqueeBand = document.querySelector('.marquee-band');
  let lastY = window.scrollY;
  let smoothVel = 0;
  let stampAngle = 0;

  function motionScrollLoop() {
    const y = window.scrollY;
    const vel = y - lastY;
    lastY = y;
    smoothVel += (vel - smoothVel) * 0.12;

    if (heroMain && y < window.innerHeight * 1.15) {
      const ratio = Math.min(1, y / window.innerHeight);
      heroMain.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
      heroMain.style.opacity = `${Math.max(0.15, 1 - ratio * 0.85)}`;
    }

    if (heroStamp && y < window.innerHeight * 1.15) {
      stampAngle += smoothVel * 0.35;
      heroStamp.style.transform = `rotate(${stampAngle}deg)`;
    }

    if (marqueeBand) {
      const clampedSkew = Math.max(-5, Math.min(5, smoothVel * 0.12));
      marqueeBand.style.transform = `skewY(${clampedSkew * 0.18}deg)`;
    }

    requestAnimationFrame(motionScrollLoop);
  }
  requestAnimationFrame(motionScrollLoop);

  // 3. 3D Perspective Tilt + Specular Sheen Glare on Project Cards
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasFinePointer) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 7.5;
        const rotX = (0.5 - py) * 7.5;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 4. Kinetic Footer Wordmark Reveal
  const footerWordmark = document.getElementById('footerWordmark');
  if (footerWordmark) {
    const fwObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            footerWordmark.classList.add('in-view');
            fwObs.unobserve(footerWordmark);
          }
        });
      },
      { threshold: 0.25 }
    );
    fwObs.observe(footerWordmark);
  }
})();

/* FAQ Accordion Toggle */
(() => {
  'use strict';
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const wasActive = item.classList.contains('active');
      faqItems.forEach((other) => {
        other.classList.remove('active');
        const btn = other.querySelector('.faq-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!wasActive) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
