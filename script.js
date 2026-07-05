/* ==========================================================================
   EDITABLE CONTENT
   Everything you'll want to personalize later lives in this block.
   ========================================================================== */

// ---- 2. OUR STORY -----------------------------------------------------
// Add, remove, or reorder entries freely — the timeline renders whatever is here.
const storyEvents = [
  { date: "The Beginning",   title: "The Day We Met",        desc: "A completely ordinary day that turned out to be the most important one." },
  { date: "Soon After",      title: "The First Real Conversation", desc: "The one that went three hours past when it should have ended." },
  { date: "A Little Later",  title: "The day you became my girlfriend",        desc: "I was feeling like the happiest boy in the earth at that time" },
  { date: "Somewhere In Between", title: "The First 'I Miss You'", desc: "Said too early, meant completely." },
  { date: "Today",           title: "Right Now",             desc: "Still choosing you. Still building this, one star at a time." },
];

// ---- 3. REASONS I LOVE YOU ---------------------------------------------
// Keep exactly as many (or as few) as you like — the counter updates automatically.
const reasons = [
  "The way you laugh at your own jokes before you even finish telling them.",
  "How you remember tiny details from conversations we had weeks ago.",
  "Your terrible morning hair that you refuse to let me photograph.",
  "The way you say my name when you're about to tell me something exciting.",
  "How you make even grocery lists sound like a plan for an adventure.",
  "Your unfiltered, slightly chaotic honesty.",
  "The way you hum without realizing it when you're happy.",
  "How safe I feel just knowing you're on the other end of the phone.",
  "Your specific brand of stubbornness that somehow I find endearing.",
  "The way you care for people who can never repay you for it.",
  "How you say 'one more episode' and mean at least three.",
  "Your handwriting — messy, and somehow still charming.",
  "The way you get excited over things most people would call small.",
  "How you always know exactly when I need space, and when I don't.",
  "Your ability to make any room feel warmer just by walking into it.",
  "The way you overthink things and then still choose kindness anyway.",
  "How you remember what I like without me ever having to ask twice.",
  "Your laugh — the real one, not the polite one.",
  "The way you fight for the people you love, quietly and fiercely.",
  "How you make ordinary Tuesdays feel like something worth remembering.",
  "Your terrible taste in something I will never stop teasing you about.",
  "The way you say 'be safe' like it's a small spell against the world.",
  "How you never let me apologize for taking up space.",
  "Your patience with me on my worst days.",
  "The way you get shy about compliments but ask for them anyway.",
  "How you make plans for a future that includes me without even thinking twice.",
  "Your voice, first thing in the morning, half-asleep.",
  "The way you believe in me more than I believe in myself sometimes.",
  "How every version of you I've met, I've loved.",
  "The simple, uncomplicated fact that you are you.",
];

// ---- 6. FUTURE TOGETHER -------------------------------------------------
const futureGoals = [
  "Take a trip somewhere neither of us has been.",
  "Cook a meal together that actually turns out edible.",
  "Build a home that feels like both of us.",
  "Adopt a ridiculously spoiled pet.",
  "Watch the sunrise together, on purpose, not by accident.",
  "Grow old and still be this ridiculous with each other.",
];

/* ==========================================================================
   INIT — wait for DOM
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initStarfield();
  initParticles();
  renderTimeline();
  renderReasons();
  renderChecklist();
  initScrollReveal();
  initEnvelope();
  initLoveMeter();
  initBeginButton();
  initSurprise();
  initButtonRipples();
  initParallax();
});

/* ==========================================================================
   BUTTON RIPPLE — a small satisfying "light" that spreads from the touch point
   ========================================================================== */
function initButtonRipples() {
  document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("pointerdown", e => {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.4;
      const ripple = document.createElement("span");
      ripple.className = "btn__ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
      ripple.style.top = (e.clientY - rect.top - size / 2) + "px";
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

/* ==========================================================================
   AMBIENT PARALLAX — the nebula glow drifts very slightly as you scroll,
   giving the sky a sense of depth. Cheap: transform-only, rAF-throttled.
   ========================================================================== */
function initParallax() {
  const nebulas = document.querySelectorAll(".nebula");
  if (!nebulas.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let ticking = false;

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY * 0.04;
        nebulas.forEach((el, i) => {
          el.style.transform = `translate3d(0, ${i % 2 === 0 ? y : -y}px, 0)`;
        });
        ticking = false;
      });
    },
    { passive: true }
  );
}

/* ==========================================================================
   STARFIELD + CONSTELLATIONS (canvas)
   Lightweight: a fixed star field that twinkles, plus a few faint
   constellation lines. Redraws only on resize, animates via rAF.
   ========================================================================== */
function initStarfield() {
  const canvas = document.getElementById("stars-canvas");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];
  let constellationPoints = [];
  let w, h, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth = window.innerWidth;
    h = canvas.clientHeight = document.body.scrollHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function buildStars() {
    const count = Math.min(140, Math.floor((w * h) / 9000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.4 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8,
      isBright: Math.random() > 0.92,
    }));

    // pick a handful of stars near the top of the viewport to link into a soft constellation
    const topStars = stars.filter(s => s.y < h * 0.5).slice(0, 6);
    constellationPoints = topStars;
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);

    // constellation lines — very faint, drawn first so stars sit on top
    if (constellationPoints.length > 1) {
      ctx.strokeStyle = "rgba(201, 182, 255, 0.15)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      constellationPoints.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    stars.forEach(s => {
      const twinkle = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t / 900 * s.speed + s.phase);
      ctx.beginPath();
      const glow = s.isBright ? 3.5 : 1.6;
      ctx.fillStyle = s.isBright ? "rgba(255, 241, 207, " + twinkle + ")" : "rgba(255, 255, 255, " + twinkle + ")";
      ctx.shadowColor = s.isBright ? "rgba(255, 241, 207, 0.9)" : "rgba(255,255,255,0.6)";
      ctx.shadowBlur = glow * 2;
      ctx.arc(s.x, s.y, s.r * glow / 2, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!reduceMotion && !document.hidden) rafId = requestAnimationFrame(draw);
  }

  let rafId = null;
  window.addEventListener("resize", debounce(resize, 200));
  // stop painting entirely while the tab/screen is backgrounded
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!reduceMotion) {
      rafId = requestAnimationFrame(draw);
    }
  });
  resize();
  rafId = requestAnimationFrame(draw);

  // exposed so the finale can brighten the sky briefly + fire a shooting star
  window.__sky = {
    canvasEl: canvas,
    brighten() {
      canvas.style.filter = "brightness(1.5) saturate(1.15)";
      setTimeout(() => (canvas.style.filter = ""), 2200);
    },
  };
}

/* ==========================================================================
   AMBIENT FLOATING PARTICLES (soft glowing dust, pure CSS-driven)
   ========================================================================== */
function initParticles() {
  const layer = document.getElementById("particles");
  const count = window.innerWidth < 480 ? 18 : 26;
  const frag = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    const size = Math.random() * 3 + 1.5;
    p.style.width = size + "px";
    p.style.height = size + "px";
    p.style.left = Math.random() * 100 + "%";
    p.style.top = Math.random() * 100 + "%";
    p.style.animationDuration = 6 + Math.random() * 8 + "s";
    p.style.animationDelay = Math.random() * 6 + "s";
    frag.appendChild(p);
  }
  layer.appendChild(frag);
}

/* ==========================================================================
   SCROLL REVEAL — fade + rise elements into view once
   ========================================================================== */
function initScrollReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  items.forEach(el => observer.observe(el));
}

/* ==========================================================================
   BEGIN BUTTON — smooth-scrolls to the story section
   ========================================================================== */
function initBeginButton() {
  const btn = document.getElementById("begin-btn");
  btn.addEventListener("click", () => {
    document.getElementById("story").scrollIntoView({ behavior: "smooth" });
  });
}

/* ==========================================================================
   2. TIMELINE RENDER
   ========================================================================== */
function renderTimeline() {
  const container = document.getElementById("timeline");
  const frag = document.createDocumentFragment();

  storyEvents.forEach((ev, i) => {
    const item = document.createElement("div");
    item.className = "timeline__item glass reveal";
    item.setAttribute("data-reveal", "");
    item.style.transitionDelay = (i * 0.06) + "s";
    item.innerHTML = `
      <p class="timeline__date">${escapeHTML(ev.date)}</p>
      <h3 class="timeline__title">${escapeHTML(ev.title)}</h3>
      <p class="timeline__desc">${escapeHTML(ev.desc)}</p>
    `;
    frag.appendChild(item);
  });
  container.appendChild(frag);
}

/* ==========================================================================
   3. REASONS RENDER + swipe progress
   ========================================================================== */
function renderReasons() {
  const track = document.getElementById("reasons-track");
  const counter = document.getElementById("reasons-counter");
  const progressBar = document.getElementById("reasons-progress-bar");
  const total = reasons.length;
  const frag = document.createDocumentFragment();

  reasons.forEach((text, i) => {
    const card = document.createElement("div");
    card.className = "reason-card glass";
    card.innerHTML = `
      <span class="reason-card__index">${String(i + 1).padStart(2, "0")}</span>
      <p class="reason-card__text">${escapeHTML(text)}</p>
    `;
    frag.appendChild(card);
  });
  track.appendChild(frag);

  // update counter + progress bar as the person swipes
  const updateProgress = debounce(() => {
    const cardWidth = track.firstElementChild.getBoundingClientRect().width + 16; // + gap
    const index = Math.round(track.scrollLeft / cardWidth);
    const clamped = Math.min(Math.max(index, 0), total - 1);
    counter.textContent = String(clamped + 1).padStart(2, "0") + " / " + total;
    progressBar.style.width = (((clamped + 1) / total) * 100) + "%";
  }, 30);

  track.addEventListener("scroll", updateProgress, { passive: true });

  // only cards near the visible strip get the expensive backdrop-filter blur —
  // keeps 30 glass cards smooth on mid-range phones
  const cardObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle("is-active", entry.isIntersecting);
      });
    },
    { root: track, rootMargin: "0px 60% 0px 60%", threshold: 0.01 }
  );
  track.querySelectorAll(".reason-card").forEach(card => cardObserver.observe(card));
}

/* ==========================================================================
   4. LOVE LETTER — envelope open/close
   ========================================================================== */
function initEnvelope() {
  const envelope = document.getElementById("envelope");
  const hint = document.getElementById("envelope-hint");

  envelope.addEventListener("click", () => {
    const isOpen = envelope.classList.toggle("is-open");
    hint.textContent = isOpen ? "tap to close" : "tap to open";
  });
}

/* ==========================================================================
   5. LOVE METER — animates 0% -> 1,000,000,000% then reveals the error
   ========================================================================== */
function initLoveMeter() {
  const section = document.getElementById("meter");
  const valueEl = document.getElementById("meter-value");
  const fillEl = document.getElementById("meter-fill");
  const errorEl = document.getElementById("meter-error");
  const circumference = 2 * Math.PI * 88; // matches r="88" in the SVG
  let played = false;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !played) {
          played = true;
          playMeter();
          observer.unobserve(section);
        }
      });
    },
    { threshold: 0.4 }
  );
  observer.observe(section);

  function playMeter() {
    const duration = 2600; // ms
    const start = performance.now();
    const target = 1_000_000_000; // 1,000,000,000%

    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out so the count "lands" rather than ticking linearly
      const eased = 1 - Math.pow(1 - progress, 3);

      const current = Math.floor(eased * target);
      valueEl.textContent = formatBigPercent(current);
      fillEl.style.strokeDashoffset = circumference * (1 - eased);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        valueEl.textContent = "∞%";
        setTimeout(() => errorEl.classList.add("is-visible"), 300);
      }
    }
    requestAnimationFrame(frame);
  }
}

function formatBigPercent(n) {
  return n.toLocaleString("en-US") + "%";
}

/* ==========================================================================
   6. CHECKLIST — items check themselves off, one by one, as they scroll in
   ========================================================================== */
function renderChecklist() {
  const list = document.getElementById("checklist");
  const frag = document.createDocumentFragment();

  futureGoals.forEach((goal, i) => {
    const li = document.createElement("li");
    li.className = "checklist__item glass";
    li.innerHTML = `
      <span class="checklist__box">
        <svg class="checklist__check" viewBox="0 0 16 16"><polyline points="3,8.5 6.5,12 13,4"/></svg>
      </span>
      <span class="checklist__text">${escapeHTML(goal)}</span>
    `;
    frag.appendChild(li);
  });
  list.appendChild(frag);

  const items = list.querySelectorAll(".checklist__item");
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = Array.from(items).indexOf(entry.target);
          setTimeout(() => entry.target.classList.add("is-checked"), index * 180);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  items.forEach(li => observer.observe(li));
}

/* ==========================================================================
   7. HIDDEN SURPRISE — the finale sequence
   ========================================================================== */
function initSurprise() {
  const btn = document.getElementById("surprise-btn");
  const reveal = document.getElementById("surprise-reveal");
  const moon = document.getElementById("moon");
  const heartsLayer = document.getElementById("hearts-layer");
  let fired = false;

  btn.addEventListener("click", () => {
    if (fired) return;
    fired = true;
    btn.style.pointerEvents = "none";

    // 1. brighten the stars
    if (window.__sky) window.__sky.brighten();

    // 2. glow the moon
    moon.classList.add("is-glowing");

    // 3. shooting star crosses the sky
    spawnShootingStar();

    // 4. thousands of hearts float upward (throttled bursts to stay smooth)
    spawnHeartBurst(heartsLayer);

    // 5. reveal the final message
    setTimeout(() => reveal.classList.add("is-visible"), 700);
  });
}

function spawnShootingStar() {
  const star = document.createElement("div");
  star.className = "shooting-star";
  const startX = window.innerWidth * (0.15 + Math.random() * 0.3);
  const startY = window.innerHeight * (0.1 + Math.random() * 0.15);
  star.style.left = startX + "px";
  star.style.top = startY + "px";
  document.querySelector(".sky").appendChild(star);

  star.animate(
    [
      { transform: "translate(0, 0)", opacity: 0 },
      { transform: "translate(30px, 20px)", opacity: 1, offset: 0.1 },
      { transform: `translate(${window.innerWidth * 0.6}px, ${window.innerWidth * 0.35}px)`, opacity: 0 },
    ],
    { duration: 1200, easing: "ease-in" }
  ).onfinish = () => star.remove();
}

function spawnHeartBurst(layer) {
  const totalHearts = 90; // visually reads as "thousands" without tanking performance
  const symbols = ["❤️", "💗", "💖"];

  for (let i = 0; i < totalHearts; i++) {
    setTimeout(() => {
      const heart = document.createElement("span");
      heart.className = "floating-heart";
      heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      heart.style.left = Math.random() * 100 + "%";
      heart.style.fontSize = 1 + Math.random() * 1.2 + "rem";
      heart.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
      heart.style.animationDuration = 3.5 + Math.random() * 2.5 + "s";
      layer.appendChild(heart);
      setTimeout(() => heart.remove(), 6500);
    }, i * 40);
  }
}

/* ==========================================================================
   UTILITIES
   ========================================================================== */
function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
