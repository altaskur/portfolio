// Animaciones de la portada: scroll suave, galería horizontal de proyectos, línea de tiempo,
// marquesinas del stack, títulos que entran por palabras y los visuales vivos de cada proyecto.
// Todo pasa por gsap.matchMedia: con "reducir movimiento" no se monta nada y la página queda estática.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {
  document.documentElement.classList.add("fx-on");

  // ---------- scroll suave (solo con ratón: en táctil manda el scroll nativo)
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  $$<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href")!.replace(/^\//, "");
      const t = id.length > 1 ? $(id) : null;
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -64 }); }
    }),
  );

  // ---------- barra de progreso de lectura
  const bar = $(".fx-progress");
  if (bar) gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

  // ---------- cursor: un anillo que sigue al ratón y crece sobre lo que se puede pulsar
  const ring = $(".fx-cursor");
  if (ring && matchMedia("(pointer: fine)").matches) {
    const xTo = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3" });
    addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); ring.classList.add("is-on"); });
    document.addEventListener("pointerover", (e) => {
      const hot = (e.target as Element).closest("a, button, .hx-panel");
      ring.classList.toggle("is-hot", !!hot);
    });
    document.addEventListener("pointerleave", () => ring.classList.remove("is-on"));
  }

  // ---------- botones magnéticos
  $$(".btn--primary, .btn--xl").forEach((b) => {
    const xTo = gsap.quickTo(b, "x", { duration: 0.4, ease: "elastic.out(1, 0.5)" });
    const yTo = gsap.quickTo(b, "y", { duration: 0.4, ease: "elastic.out(1, 0.5)" });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });

  // ---------- títulos de sección: cada palabra sube desde su máscara
  $$("h2[data-fx-words]").forEach((h) => {
    const words = h.textContent!.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent!.trim());
    h.innerHTML = words.map((w) => `<span class="fxw" aria-hidden="true"><span>${w}</span></span>`).join(" ");
    gsap.from($$(".fxw > span", h), {
      yPercent: 110, rotate: 6, duration: 1, ease: "expo.out", stagger: 0.06,
      scrollTrigger: { trigger: h, start: "top 85%" },
    });
  });

  // ---------- hero: la foto se acerca y el collage se separa al bajar; paralaje con el ratón
  const art = $(".hero__art");
  if (art) {
    gsap.to(".hero__photo", { scale: 1.18, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__art .ly-note", { yPercent: -60, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__text", { yPercent: 18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    const px = gsap.quickTo(".hero__photo", "xPercent", { duration: 1.2, ease: "power3" });
    const py = gsap.quickTo(".hero__photo", "yPercent", { duration: 1.2, ease: "power3" });
    art.addEventListener("pointermove", (e) => {
      const r = art.getBoundingClientRect();
      px(((e.clientX - r.left) / r.width - 0.5) * -4);
      py(((e.clientY - r.top) / r.height - 0.5) * -4);
    });
  }

  // ---------- proyectos: la sección se queda fija y la galería corre en horizontal
  const hx = $("#proyectos .hx");
  const track = $("#proyectos .hx-track");
  const hmm = gsap.matchMedia();
  hmm.add("(min-width: 1024px)", () => {
    if (!hx || !track) return;
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: hx, start: "top top", end: () => "+=" + dist(), pin: true, pinType: "transform", scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    $$(".hx-panel", track).forEach((p) => {
      gsap.from($$(".hx-anim", p), {
        y: 80, opacity: 0, rotate: 2, stagger: 0.08, ease: "power3.out",
        scrollTrigger: { trigger: p, containerAnimation: tween, start: "left 85%", end: "left 35%", scrub: 0.5 },
      });
      const num = $(".hx-num", p);
      if (num) gsap.fromTo(num, { xPercent: 40 }, { xPercent: -40, ease: "none", scrollTrigger: { trigger: p, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
    });
    const meter = $("#proyectos .hx-meter i");
    if (meter) gsap.to(meter, { scaleX: 1, ease: "none", scrollTrigger: { trigger: hx, start: "top top", end: () => "+=" + dist(), scrub: true } });
  });
  hmm.add("(max-width: 1023px)", () => {
    $$(".hx-panel").forEach((p) => gsap.from($$(".hx-anim", p), { y: 50, opacity: 0, stagger: 0.08, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 80%" } }));
  });

  // ---------- experiencia: la línea se dibuja con el scroll y cada etapa se enciende al llegar
  const line = $("#experiencia .tl-line i");
  if (line) gsap.to(line, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "#experiencia .tl", start: "top 60%", end: "bottom 60%", scrub: true } });
  $$("#experiencia .tl-item").forEach((it) => {
    gsap.from(it, { x: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: it, start: "top 80%" } });
    ScrollTrigger.create({ trigger: it, start: "top 60%", end: "bottom 60%", toggleClass: "is-now" });
  });
  $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count!;
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%" }, onUpdate: () => { el.textContent = Math.round(o.v).toString(); } });
  });

  // ---------- stack: tres cintas que corren en sentidos opuestos y aceleran con la velocidad del scroll
  const rows = $$("#stack .mq-row");
  const loops = rows.map((r, i) => {
    const inner = $(".mq-inner", r)!;
    inner.innerHTML += inner.innerHTML;
    $$(".mq-inner > *:nth-child(n+" + (inner.children.length / 2 + 1) + ")", r).forEach((c) => c.setAttribute("aria-hidden", "true"));
    const dir = i % 2 ? 1 : -1;
    return gsap.fromTo(inner, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 38 + i * 6, ease: "none", repeat: -1 });
  });
  if (loops.length) {
    let boost = 1;
    ScrollTrigger.create({
      trigger: "#stack", start: "top bottom", end: "bottom top",
      onUpdate: (s) => { boost = 1 + Math.min(Math.abs(s.getVelocity()) / 220, 7); },
    });
    gsap.ticker.add(() => { boost += (1 - boost) * 0.06; loops.forEach((l) => l.timeScale(boost)); });
    gsap.from("#stack .mq-row", { xPercent: (i) => (i % 2 ? 30 : -30), opacity: 0, stagger: 0.12, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "#stack", start: "top 75%" } });
  }

  // ---------- charlas: la frase gigante cruza la pantalla con el scroll
  $$(".giant-run").forEach((g, i) => {
    gsap.fromTo(g, { xPercent: i % 2 ? -30 : 5 }, { xPercent: i % 2 ? 5 : -30, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // ---------- blog: las tarjetas caen girando en abanico
  // las tarjetas caen en abanico girando sobre su borde superior. Mientras giran se apaga la transición
  // del kit (si no, persigue cada fotograma y la tarjeta se queda a medio giro); al acabar se limpia todo
  // para que el hover del kit vuelva a mandar
  const cards = gsap.utils.toArray<HTMLElement>("#blog .card");
  gsap.set(cards, { transition: "none" });
  gsap.from(cards, {
    rotateX: -75, y: 110, opacity: 0, transformPerspective: 1100, transformOrigin: "50% 0%",
    stagger: 0.14, duration: 1.3, ease: "expo.out",
    onComplete() { gsap.set(cards, { clearProps: "transform,opacity,transition" }); },
    scrollTrigger: { trigger: "#blog .grid", start: "top 85%", once: true },
  });

  // ---------- sobre mí: el retrato se abre en un círculo
  const ph = $("#sobre-mi .about-photo");
  if (ph) {
    gsap.fromTo(ph, { clipPath: "circle(8% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", ease: "none", scrollTrigger: { trigger: ph, start: "top 90%", end: "top 30%", scrub: true } });
    gsap.fromTo("#sobre-mi .about-photo img", { scale: 1.4 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ph, start: "top 90%", end: "top 30%", scrub: true } });
  }

  // ---------- cierre: la llamada crece hasta llenar la pantalla
  gsap.from("#close-h", { scale: 0.6, opacity: 0, ease: "none", scrollTrigger: { trigger: "#contacto", start: "top bottom", end: "top 35%", scrub: true } });

  // ---------- visuales vivos de cada proyecto
  voice();
  graph();
  market();
  lab();
  pantry();

  return () => { gsap.ticker.remove(raf); lenis.destroy(); document.documentElement.classList.remove("fx-on"); };
});

// Tanuki: la onda de voz y las barras de latencia por etapa, en bucle
function voice() {
  const v = $(".vx-voice");
  if (!v) return;
  const bars = $$(".vx-wave i", v);
  gsap.to(bars, { scaleY: () => gsap.utils.random(0.15, 1), duration: 0.18, ease: "sine.inOut", repeat: -1, repeatRefresh: true, stagger: { each: 0.02, from: "center" } });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
  tl.call(() => $$(".vx-step", v).forEach((s) => s.classList.remove("is-on")))
    .fromTo($$(".vx-lat i", v), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power2.out", stagger: 0.7 })
    .add(() => $$(".vx-step", v).forEach((s, i) => setTimeout(() => s.classList.add("is-on"), i * 700)), 0)
    .fromTo($(".vx-reply", v), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, ">-0.1")
    .to($(".vx-reply", v), { opacity: 0, duration: 0.4 }, "+=2.2");
  inView(v, tl);
}

// Atanor Memoriae: el grafo respira, una consulta recorre las aristas y las notas se reordenan
function graph() {
  const g = $(".vx-graph");
  if (!g) return;
  $$(".gx-node", g).forEach((n) => gsap.to(n, { x: () => gsap.utils.random(-8, 8), y: () => gsap.utils.random(-8, 8), duration: () => gsap.utils.random(2, 3.5), ease: "sine.inOut", yoyo: true, repeat: -1, repeatRefresh: true }));
  const edges = $$<SVGPathElement>(".gx-edge", g);
  edges.forEach((e) => { const L = e.getTotalLength(); e.style.strokeDasharray = `${L}`; e.style.strokeDashoffset = `${L}`; });
  const hits = $$(".gx-node.is-hit", g);
  const notes = $(".gx-notes", g)!;
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
  tl.to(edges, { strokeDashoffset: 0, duration: 0.6, stagger: 0.12, ease: "power1.inOut" })
    .to(hits, { scale: 1.35, fill: "#f2547d", duration: 0.3, stagger: 0.15, transformOrigin: "50% 50%" }, "-=0.3")
    .add(() => {
      const items = $$("li", notes);
      const first = items.map((i) => i.getBoundingClientRect().top);
      notes.appendChild(items[0]);
      $$("li", notes).forEach((li, i) => {
        const was = first[items.indexOf(li)];
        gsap.from(li, { y: was - li.getBoundingClientRect().top, duration: 0.6, ease: "power3.inOut" });
        li.classList.toggle("is-top", i === 0);
      });
    })
    .to(hits, { scale: 1, fill: "#3fd0e0", duration: 0.4 }, "+=1.2")
    .to(edges, { strokeDashoffset: (i, e) => (e as SVGPathElement).getTotalLength(), duration: 0.5 }, "<");
  inView(g, tl);
}

// HarvestOS: el precio se mueve y los agentes deciden en cada tick
function market() {
  const m = $(".vx-market");
  if (!m) return;
  const path = $<SVGPolylineElement>(".mk-line", m)!;
  const area = $<SVGPolygonElement>(".mk-area", m)!;
  const N = 24;
  let ys = Array.from({ length: N }, (_, i) => 60 + Math.sin(i / 3) * 18);
  const draw = () => {
    const pts = ys.map((y, i) => `${(i * 300) / (N - 1)},${y.toFixed(1)}`).join(" ");
    path.setAttribute("points", pts);
    area.setAttribute("points", `0,120 ${pts} 300,120`);
  };
  const acts = ["cosechar", "almacenar", "vender"];
  const chips = $$(".mk-agent b", m);
  const price = $(".mk-price", m)!;
  const tick = () => {
    const last = ys[ys.length - 1];
    const shock = Math.random() < 0.15 ? gsap.utils.random(-28, 28) : 0;
    ys = [...ys.slice(1), gsap.utils.clamp(12, 108, last + gsap.utils.random(-10, 10) + shock)];
    draw();
    price.textContent = (2.2 + (120 - ys[ys.length - 1]) / 60).toFixed(2).replace(".", ",") + " €/kg";
    chips.forEach((c) => {
      const a = acts[Math.floor(Math.random() * acts.length)];
      if (c.textContent !== a) { c.textContent = a; c.dataset.act = a; gsap.fromTo(c, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }); }
    });
  };
  draw();
  const tl = gsap.timeline({ repeat: -1 }).call(tick).to({}, { duration: 0.9 });
  inView(m, tl);
}

// Homelab: los nodos parpadean, Argo CD sincroniza y el radar barre el cielo
function lab() {
  const l = $(".vx-lab");
  if (!l) return;
  $$(".lb-led", l).forEach((d) => gsap.to(d, { opacity: 0.25, duration: () => gsap.utils.random(0.08, 0.4), repeat: -1, yoyo: true, repeatRefresh: true, delay: Math.random() }));
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
  tl.fromTo($(".lb-pulse", l), { left: "0%", opacity: 1 }, { left: "100%", duration: 1.4, ease: "power1.inOut" })
    .fromTo($(".lb-node", l), { boxShadow: "0 0 0 0 rgba(63,208,224,0)" }, { boxShadow: "0 0 0 6px rgba(63,208,224,.35)", duration: 0.25, stagger: 0.12, yoyo: true, repeat: 1 });
  gsap.to($(".lb-sweep", l), { rotate: 360, duration: 4, ease: "none", repeat: -1 });
  $$(".lb-plane", l).forEach((p) => gsap.to(p, { x: () => gsap.utils.random(-30, 30), y: () => gsap.utils.random(-20, 20), duration: 6, ease: "none", repeat: -1, yoyo: true, repeatRefresh: true }));
  inView(l, tl);
}

// Pancitapp: la lista de la compra se va tachando sola
function pantry() {
  const p = $(".vx-phone");
  if (!p) return;
  const items = $$(".ph-item", p);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.5 });
  items.forEach((it) => tl.call(() => it.classList.add("is-done"), [], "+=0.7"));
  tl.to($(".ph-bar i", p), { scaleX: 1, duration: items.length * 0.7, ease: "none" }, 0)
    .call(() => items.forEach((it) => it.classList.remove("is-done")), [], "+=1.5")
    .set($(".ph-bar i", p), { scaleX: 0 });
  inView(p, tl);
}

// un bucle solo corre mientras su visual está en pantalla
function inView(el: Element, tl: gsap.core.Timeline) {
  tl.pause();
  new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()), { rootMargin: "100px" }).observe(el);
}
