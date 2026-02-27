/* ============================================================
   CLIO WEBSITES — PRESET C: BRUTALIST SIGNAL
   script.js — All interactions and animations
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // === NAVBAR LOGIC ===
  initNavbar();

  // === MOBILE MENU ===
  initMobileMenu();

  // === FEATURE CARDS (lazy via IntersectionObserver) ===
  initPipelineCard();
  initPulseCard();
  initSchedulerCard();

  // === GSAP ANIMATIONS (guarded) ===
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    initGSAPAnimations();
  }

});


// ============================================================
// NAVBAR — Morphs from transparent to frosted glass on scroll
// ============================================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hero   = document.getElementById('hero');
  if (!navbar || !hero) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navbar.classList.remove('scrolled');
        } else {
          navbar.classList.add('scrolled');
        }
      });
    },
    { threshold: 0.05, rootMargin: '-70px 0px 0px 0px' }
  );
  observer.observe(hero);
}


// ============================================================
// MOBILE MENU — Full-screen overlay toggle
// ============================================================
function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const closeBtn   = document.getElementById('mobile-close');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  // Close on any mobile link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}


// ============================================================
// GSAP ANIMATIONS — Hero, Features, Philosophy, Protocol, Pricing
// ============================================================
function initGSAPAnimations() {
  initHeroAnimations();
  initFeatureEntrances();
  initPhilosophyAnimations();
  initProtocolStack();
  initPricingEntrances();
}


// --- HERO ---
function initHeroAnimations() {
  const els = document.querySelectorAll('[data-hero-animate]');
  if (!els.length) return;

  gsap.set(els, { opacity: 0, y: 44 });
  gsap.to(els, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    stagger: 0.12,
    ease: 'power3.out',
    delay: 0.25,
  });
}


// --- FEATURE CARD ENTRANCES ---
function initFeatureEntrances() {
  const cards = document.querySelectorAll('.feature-card');
  if (!cards.length) return;

  gsap.set(cards, { opacity: 0, y: 56 });

  ScrollTrigger.create({
    trigger: '#features',
    start: 'top 72%',
    once: true,
    onEnter: () => {
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: 'power3.out',
      });
    },
  });
}


// --- PHILOSOPHY — Word-by-word reveal + parallax ---
function initPhilosophyAnimations() {
  // Line 1: plain text — split into word spans
  const line1 = document.getElementById('phil-line-1');
  if (line1) {
    const words = line1.textContent.trim().split(/\s+/);
    line1.innerHTML = words
      .map(w => `<span class="word">${w}</span>`)
      .join(' ');
  }

  // Line 2: has <em> child — animate as single block
  const line2 = document.getElementById('phil-line-2');

  const wordSpans = document.querySelectorAll('.phil-line .word');
  if (wordSpans.length) gsap.set(wordSpans, { opacity: 0, y: 18 });
  if (line2) gsap.set(line2, { opacity: 0, y: 28 });

  ScrollTrigger.create({
    trigger: '#philosophy',
    start: 'top 62%',
    once: true,
    onEnter: () => {
      if (wordSpans.length) {
        gsap.to(wordSpans, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.04,
          ease: 'power3.out',
        });
      }
      if (line2) {
        gsap.to(line2, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          delay: wordSpans.length * 0.04 + 0.1,
        });
      }
    },
  });

  // Parallax on texture image — desktop only
  if (window.innerWidth >= 768) {
    const img = document.getElementById('parallax-img');
    if (img) {
      gsap.to(img, {
        y: -90,
        ease: 'none',
        scrollTrigger: {
          trigger: '#philosophy',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
  }
}


// --- PROTOCOL — Sticky stacking cards ---
function initProtocolStack() {
  if (window.innerWidth < 768) return;

  const cards = document.querySelectorAll('#protocol-stack .protocol-card');
  if (cards.length < 2) return;

  // Apply scale + blur on cards as the next card scrolls over them
  cards.forEach((card, i) => {
    if (i < cards.length - 1) {
      const nextCard = cards[i + 1];

      ScrollTrigger.create({
        trigger: nextCard,
        start: 'top 90%',
        end: 'top top',
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          gsap.set(card, {
            scale: gsap.utils.mapRange(0, 1, 1, 0.91, p),
            filter: `blur(${gsap.utils.mapRange(0, 1, 0, 18, p)}px)`,
            opacity: gsap.utils.mapRange(0, 1, 1, 0.45, p),
          });
        },
        onLeaveBack: () => {
          gsap.set(card, { scale: 1, filter: 'blur(0px)', opacity: 1 });
        },
      });
    }
  });

  // Rotating concentric geometry on Card 1
  const geoGroup = document.getElementById('geo-1-group');
  if (geoGroup) {
    gsap.to(geoGroup, {
      rotation: 360,
      svgOrigin: '350 350',
      duration: 70,
      ease: 'none',
      repeat: -1,
      scrollTrigger: {
        trigger: '.protocol-card[data-card="1"]',
        start: 'top bottom',
        end: 'bottom top',
        toggleActions: 'play pause resume pause',
      },
    });
  }
}


// --- PRICING CARD ENTRANCES ---
function initPricingEntrances() {
  const cards = document.querySelectorAll('.pricing-card');
  if (!cards.length) return;

  gsap.set(cards, { opacity: 0, y: 44 });

  ScrollTrigger.create({
    trigger: '#pricing',
    start: 'top 72%',
    once: true,
    onEnter: () => {
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
      });
    },
  });
}


// ============================================================
// CARD 1: PROGRESS PIPELINE — Sequential node activation
// ============================================================
function initPipelineCard() {
  const card = document.getElementById('card-pipeline');
  if (!card) return;

  const nodeIds  = ['pn-0', 'pn-1', 'pn-2', 'pn-3', 'pn-4'];
  const labelIds = ['pl-0', 'pl-1', 'pl-2', 'pl-3', 'pl-4'];
  const lineIds  = ['pfl-0', 'pfl-1', 'pfl-2', 'pfl-3'];

  const nodes  = nodeIds.map(id => document.getElementById(id));
  const labels = labelIds.map(id => document.getElementById(id));
  const lines  = lineIds.map(id => document.getElementById(id));

  let currentStep = -1;
  let intervalId  = null;

  function resetPipeline() {
    currentStep = -1;
    nodes.forEach(n  => n  && n.setAttribute('fill', '#E8E4DD'));
    labels.forEach(l => l  && l.setAttribute('opacity', '0'));
    lines.forEach(l  => l  && l.setAttribute('opacity', '0'));
  }

  function advanceStep() {
    currentStep++;
    if (currentStep >= nodes.length) {
      // Pause, then reset
      clearInterval(intervalId);
      intervalId = null;
      setTimeout(() => {
        resetPipeline();
        if (isVisible) startPipeline();
      }, 1400);
      return;
    }
    // Activate node
    if (nodes[currentStep]) nodes[currentStep].setAttribute('fill', '#E63B2E');
    if (labels[currentStep]) labels[currentStep].setAttribute('opacity', '1');
    // Activate connector line to previous node
    if (currentStep > 0 && lines[currentStep - 1]) {
      lines[currentStep - 1].setAttribute('opacity', '1');
    }
  }

  function startPipeline() {
    if (intervalId) return;
    advanceStep();
    intervalId = setInterval(advanceStep, 680);
  }

  function pausePipeline() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  let isVisible = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
        if (isVisible) startPipeline();
        else           pausePipeline();
      });
    },
    { threshold: 0.25 }
  );
  observer.observe(card);
}


// ============================================================
// CARD 2: PULSE MONITOR — Live metric ticker
// ============================================================
function initPulseCard() {
  const card = document.getElementById('card-pulse');
  if (!card) return;

  const metricSpeed  = document.getElementById('metric-speed');
  const metricUptime = document.getElementById('metric-uptime');
  const metricConv   = document.getElementById('metric-conv');

  const speedData  = ['0.8s', '1.1s', '0.6s', '0.9s', '0.7s', '0.5s'];
  const uptimeData = ['99.97%', '99.98%', '100%', '99.95%', '99.99%', '99.96%'];
  const convData   = ['4.2%', '5.1%', '3.8%', '6.2%', '4.7%', '5.5%'];
  let idx = 0;
  let intervalId = null;

  function updateMetrics() {
    const i = idx % speedData.length;
    if (metricSpeed)  metricSpeed.textContent  = speedData[i];
    if (metricUptime) metricUptime.textContent = uptimeData[i];
    if (metricConv)   metricConv.textContent   = convData[i];
    idx++;
  }

  function startMetrics() {
    if (intervalId) return;
    updateMetrics();
    intervalId = setInterval(updateMetrics, 2600);
  }

  function pauseMetrics() {
    if (intervalId) { clearInterval(intervalId); intervalId = null; }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) startMetrics();
        else                       pauseMetrics();
      });
    },
    { threshold: 0.25 }
  );
  observer.observe(card);
}


// ============================================================
// CARD 3: CURSOR PROTOCOL SCHEDULER — Animated booking cursor
// ============================================================
function initSchedulerCard() {
  const card   = document.getElementById('card-scheduler');
  const cursor = document.getElementById('sched-cursor');
  const saveEl = document.getElementById('sched-save');
  if (!card || !cursor || !saveEl) return;

  // Bookable day indices: Mon (idx 1), Wed (idx 3), Fri (idx 5)
  const bookableSelectors = [
    '[data-idx="1"]',
    '[data-idx="3"]',
    '[data-idx="5"]',
  ];

  let isRunning  = false;
  let activeTl   = null;

  // Get position of an element relative to the card's top-left
  function getRelPos(el) {
    const cRect = card.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    return {
      x: eRect.left - cRect.left + eRect.width  / 2 - 9,
      y: eRect.top  - cRect.top  + eRect.height / 2 - 9,
    };
  }

  function runSequence() {
    if (!isRunning) return;

    // Requires GSAP
    if (typeof gsap === 'undefined') return;

    // Reset state
    card.querySelectorAll('.sched-day').forEach(d => d.classList.remove('active'));
    saveEl.classList.remove('confirmed');

    const targets = bookableSelectors
      .map(s => card.querySelector(s))
      .filter(Boolean);

    if (!targets.length) return;

    // Start cursor off-screen left of first target
    const firstPos = getRelPos(targets[0]);
    gsap.set(cursor, { x: firstPos.x - 40, y: firstPos.y, opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        if (isRunning) {
          setTimeout(runSequence, 1800);
        }
      },
    });
    activeTl = tl;

    // Fade cursor in
    tl.to(cursor, { opacity: 1, duration: 0.3, ease: 'power2.out' });

    // Click each target day
    targets.forEach((dayEl, i) => {
      const pos = getRelPos(dayEl);
      tl.to(cursor, { x: pos.x, y: pos.y, duration: 0.52, ease: 'power2.inOut' });
      tl.call(() => { dayEl.classList.add('active'); });
      // Click press
      tl.to(cursor, { scale: 0.82, duration: 0.09, ease: 'power2.in' });
      tl.to(cursor, { scale: 1,    duration: 0.18, ease: 'back.out(2.5)' });
      tl.to({}, { duration: 0.18 }); // brief pause
    });

    // Move to save button
    const savePos = getRelPos(saveEl);
    tl.to(cursor, { x: savePos.x, y: savePos.y, duration: 0.65, ease: 'power2.inOut' });
    tl.call(() => { saveEl.classList.add('confirmed'); });
    tl.to(cursor, { scale: 0.82, duration: 0.09 });
    tl.to(cursor, { scale: 1,    duration: 0.18, ease: 'back.out(2.5)' });
    tl.to({}, { duration: 0.6 });

    // Fade cursor out and reset
    tl.to(cursor, { opacity: 0, duration: 0.3 });
    tl.call(() => {
      card.querySelectorAll('.sched-day').forEach(d => d.classList.remove('active'));
      saveEl.classList.remove('confirmed');
    });
  }

  function startScheduler() {
    if (isRunning) return;
    isRunning = true;
    runSequence();
  }

  function pauseScheduler() {
    isRunning = false;
    if (activeTl) { activeTl.kill(); activeTl = null; }
    if (typeof gsap !== 'undefined') gsap.set(cursor, { opacity: 0 });
    card.querySelectorAll('.sched-day').forEach(d => d.classList.remove('active'));
    saveEl.classList.remove('confirmed');
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) startScheduler();
        else                       pauseScheduler();
      });
    },
    { threshold: 0.25 }
  );
  observer.observe(card);
}
