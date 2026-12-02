(() => {
  const C = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const VIDEO_FILES = ["01-light", "02-develop", "03-projects", "04-about", "05-skills", "06-contact"];
  const NAV_GOAL = [0.6, 0.75, 0.85, 0.9, 0.55, 1]; // where a nav click lands inside each scene

  /* ---------------- fill content from config ---------------- */
  function render() {
    const words = C.name.trim().split(/\s+/);
    const first = words.shift();
    $("#heroName").innerHTML = `<span class="word">${first}</span>${words.length ? `<span class="word">${words.join(" ")}</span>` : ""}`;
    $("#heroRole").textContent = C.role;
    $("#heroTag").textContent = C.tagline;
    $("#logoName").textContent = first;
    document.title = `${C.name} — The Darkroom`;

    const f = C.projects[C.featuredIndex] || C.projects[0];
    $("#featTitle").textContent = f.title;
    $("#featDesc").textContent = f.desc;
    $("#featTags").innerHTML = f.tags.map(t => `<li>${t}</li>`).join("");
    $("#featBtn").addEventListener("click", () => openProject(C.featuredIndex));

    $$(".photo-label").forEach((el, i) => {
      const p = C.projects[i];
      if (!p) return;
      $("strong", el).textContent = p.title;
      $("span", el).textContent = p.type;
    });

    $("#aboutText").textContent = C.about.text;
    $("#aboutChips").innerHTML = C.about.interests.map(t => `<li>${t}</li>`).join("");
    $("#aboutStats").innerHTML = C.about.stats
      .map(s => `<div><b data-count="${s.value}" data-suffix="${s.suffix}">0${s.suffix}</b><span>${s.label}</span></div>`).join("");

    $("#skillList").innerHTML = C.skills.map(s => `
      <div class="skill" style="--v:${s.pct / 100}">
        <div class="skill-top"><span class="skill-name">${s.name}</span><span class="skill-pct" data-pct="${s.pct}">0%</span></div>
        <p class="skill-tools">${s.tools}</p>
        <div class="bar"><i></i></div>
      </div>`).join("");

    const c = C.contact;
    const links = [
      c.email && [`mailto:${c.email}`, "Email"],
      c.instagram && [c.instagram, "Instagram"],
      c.linkedin && [c.linkedin, "LinkedIn"],
      c.whatsapp && [c.whatsapp, "WhatsApp"]
    ].filter(Boolean);
    $("#socials").innerHTML = links.map(([h, l]) => `<a href="${h}" target="_blank" rel="noopener">${l}</a>`).join("");
  }

  /* ---------------- project modal ---------------- */
  const modal = $("#modal");
  function openProject(i) {
    const p = C.projects[i];
    if (!p) return;
    $("#mImg").src = p.img; $("#mImg").alt = p.title;
    $("#mType").textContent = p.type;
    $("#mTitle").textContent = p.title;
    $("#mDesc").textContent = p.desc;
    $("#mTags").innerHTML = p.tags.map(t => `<li>${t}</li>`).join("");
    $("#mLink").href = p.link || "#";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    $("#modalClose").focus();
    click();
  }
  function closeProject() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
  $("#modalClose").addEventListener("click", closeProject);
  modal.addEventListener("click", e => { if (e.target === modal) closeProject(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeProject(); });
  $$(".hotspot").forEach(b => b.addEventListener("click", () => openProject(+b.dataset.project)));

  /* ---------------- contact form -> mailto ---------------- */
  const form = $("#contactForm");
  form.addEventListener("input", e => { e.target.classList.remove("bad"); $("#formError").textContent = ""; });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const { name, email, message } = form.elements;
    let err = "";
    [name, email, message].forEach(el => el.classList.remove("bad"));
    if (!name.value.trim()) { err = "Enter your name first."; name.classList.add("bad"); }
    else if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) { err = "Enter a valid email address."; email.classList.add("bad"); }
    else if (!message.value.trim()) { err = "Write a short message."; message.classList.add("bad"); }
    if (err) { $("#formError").textContent = err; return; }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name.value.trim()}`);
    const body = encodeURIComponent(`${message.value.trim()}\n\n— ${name.value.trim()} (${email.value.trim()})`);
    location.href = `mailto:${C.contact.email}?subject=${subject}&body=${body}`;
    $("#formError").style.color = "#2f7a3a";
    $("#formError").textContent = "Opening your email app…";
  });

  /* ---------------- sound ---------------- */
  let soundOn = false, actx;
  const audios = VIDEO_FILES.map(f => { const a = new Audio(`assets/audio/${f}.mp3`); a.volume = .55; a.preload = "auto"; return a; });
  $("#soundBtn").addEventListener("click", e => {
    soundOn = !soundOn;
    e.currentTarget.setAttribute("aria-pressed", soundOn);
    $(".lbl", e.currentTarget).textContent = soundOn ? "Sound on" : "Sound off";
    if (soundOn) { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); playScene(active); }
    else audios.forEach(a => a.pause());
  });
  function playScene(i) {
    if (!soundOn) return;
    audios.forEach((a, j) => { if (j !== i) a.pause(); });
    const a = audios[i]; a.currentTime = 0; a.play().catch(() => {});
  }
  function click() { // camera shutter click, synthesised
    if (!soundOn || !actx) return;
    const len = actx.sampleRate * .08, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    const src = actx.createBufferSource(), g = actx.createGain();
    g.gain.value = .5; src.buffer = buf; src.connect(g).connect(actx.destination); src.start();
  }

  /* ---------------- videos + loader ---------------- */
  const videos = $$(".scene-video");
  async function loadVideos() {
    const pctEl = $("#loaderPct"), img = $("#loaderImg");
    const loaded = new Array(VIDEO_FILES.length).fill(0), totals = new Array(VIDEO_FILES.length).fill(0);
    const update = () => {
      const t = totals.reduce((a, b) => a + b, 0) || 1;
      const p = Math.round(clamp(loaded.reduce((a, b) => a + b, 0) / t) * 100);
      pctEl.textContent = p;
      img.style.setProperty("--b", (p / 100).toFixed(2));
      img.style.setProperty("--bl", `${(8 * (1 - p / 100)).toFixed(1)}px`);
    };
    await Promise.all(VIDEO_FILES.map(async (f, i) => {
      const url = `assets/video/${f}.mp4`;
      try {
        const res = await fetch(url);
        if (!res.ok || !res.body) throw 0;
        totals[i] = +res.headers.get("content-length") || 5e6;
        const reader = res.body.getReader(), chunks = [];
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value); loaded[i] += value.length; update();
        }
        videos[i].src = URL.createObjectURL(new Blob(chunks, { type: "video/mp4" }));
      } catch {
        videos[i].src = url; totals[i] = loaded[i] = 1; update(); // file:// or old browser fallback
      }
    }));
    await Promise.all(videos.map(v => v.readyState >= 1 ? 0 : new Promise(r => { v.addEventListener("loadedmetadata", r, { once: true }); setTimeout(r, 4000); })));
    pctEl.textContent = 100;
    setTimeout(() => { document.body.classList.remove("is-loading"); scrollTo(0, 0); }, 500);
  }

  /* ---------------- scroll engine ---------------- */
  const scenes = $$(".scene");
  const layers = $$("[data-slide]:not(body)"); // overlays + the lines inside them that reveal on scroll
  let geo = [], active = 0, progress = 0;
  const smooth = videos.map(() => 0);

  function measure() {
    geo = scenes.map((s, i) => ({
      top: s.offsetTop,
      range: i === scenes.length - 1 ? s.offsetHeight - innerHeight : s.offsetHeight
    }));
  }

  function setActive(i) {
    if (i === active) return;
    const forward = i > active;
    active = i;
    smooth[i] = forward ? 0 : 1;
    videos.forEach((v, j) => v.classList.toggle("is-active", j === i));
    document.body.dataset.slide = i;
    if (!reduceMotion) { const fl = $("#flash"); fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go"); }
    click(); playScene(i);
  }

  function readScroll() {
    const y = scrollY;
    let i = 0;
    for (let k = 0; k < geo.length; k++) if (y >= geo[k].top - 1) i = k;
    setActive(i);
    progress = clamp((y - geo[i].top) / Math.max(1, geo[i].range));

    layers.forEach(l => {
      const s = +l.dataset.slide, from = +(l.dataset.from || 0), to = +(l.dataset.to || 1.01);
      l.classList.toggle("in", s === active && progress >= from && progress <= to);
    });
    $("#dim").classList.toggle("on", active === 5 && progress >= .6);
    updateSkills();
    countStats();
  }

  // slide 5: skill rows rise from bottom to top as you scroll
  const track = $(".skill-track"), list = $("#skillList");
  function updateSkills() {
    if (active !== 4) return;
    const p = clamp((progress - .08) / .82);
    const th = track.clientHeight, lh = list.scrollHeight;
    const y = th * (1 - p) - (lh - th * .35) * p;
    list.style.transform = `translateY(${y.toFixed(1)}px)`;
    const mid = th * .62;
    $$(".skill", list).forEach(row => {
      const top = row.offsetTop + y;
      if (top < mid && !row.classList.contains("lit")) {
        row.classList.add("lit");
        countUp($(".skill-pct", row), +$(".skill-pct", row).dataset.pct, "%");
      }
    });
  }

  let statsDone = false;
  function countStats() {
    if (statsDone || !$(".about").classList.contains("in")) return;
    statsDone = true;
    $$("#aboutStats b").forEach(b => countUp(b, +b.dataset.count, b.dataset.suffix));
  }
  function countUp(el, to, suffix = "") {
    const t0 = performance.now(), dur = 1200;
    const step = now => {
      const k = clamp((now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // render loop: ease the video time toward the scroll position
  function tick() {
    const v = videos[active];
    if (v && v.duration) {
      smooth[active] += (progress - smooth[active]) * (reduceMotion ? 1 : .16);
      const t = smooth[active] * (v.duration - .05);
      if (!v.seeking && Math.abs(v.currentTime - t) > .03) v.currentTime = t;
    }
    requestAnimationFrame(tick);
  }

  $$("[data-go]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); go(+a.dataset.go); }));
  function go(i) {
    const g = geo[i];
    scrollTo({ top: g.top + g.range * NAV_GOAL[i], behavior: Math.abs(i - active) > 1 ? "auto" : "smooth" });
  }

  /* ---------------- torch cursor ---------------- */
  const torch = $("#torch");
  let mx = innerWidth / 2, my = innerHeight / 2, tx = mx, ty = my;
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY; document.body.classList.add("has-mouse");
  });
  document.addEventListener("mouseleave", () => document.body.classList.remove("has-mouse"));
  (function follow() {
    tx += (mx - tx) * .14; ty += (my - ty) * .14;
    torch.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    requestAnimationFrame(follow);
  })();

  /* ---------------- floating dust (depth particles) ---------------- */
  const cv = $("#dust"), ctx = cv.getContext("2d");
  let W, H, motes = [];
  function sizeDust() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    const n = innerWidth < 760 ? 40 : 80;
    motes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: Math.random() * .9 + .1,
      vx: (Math.random() - .5) * .25, vy: -Math.random() * .25 - .05, tw: Math.random() * 6.28
    }));
  }
  function drawDust() {
    ctx.clearRect(0, 0, W, H);
    const px = (tx / innerWidth - .5), py = (ty / innerHeight - .5);
    for (const m of motes) {
      m.x += m.vx * m.z * 2; m.y += m.vy * m.z * 2; m.tw += .02;
      if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
      if (m.x < -10) m.x = W + 10; else if (m.x > W + 10) m.x = -10;
      const r = m.z * 2.2 * (devicePixelRatio || 1);
      const a = (.25 + .35 * Math.sin(m.tw) ** 2) * m.z;
      ctx.beginPath();
      ctx.arc(m.x - px * 40 * m.z, m.y - py * 30 * m.z, r, 0, 6.283);
      ctx.fillStyle = `rgba(255,${120 + m.z * 80 | 0},${90 + m.z * 40 | 0},${a})`;
      ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(drawDust);
  }

  /* ---------------- boot ---------------- */
  render();
  measure(); sizeDust(); drawDust();
  document.body.dataset.slide = 0;
  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", () => { measure(); sizeDust(); readScroll(); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  readScroll();
  requestAnimationFrame(tick);
  loadVideos();
})();
