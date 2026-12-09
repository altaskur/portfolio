// Animaciones del blog (listado y artículo), en la misma línea que la portada:
// scroll suave, barra de progreso, cursor, títulos que entran por palabras, la portada que se abre,
// las tarjetas que se voltean y los h2 del artículo que entran con su marca.
// Con "reducir movimiento" no se monta nada y la página queda estática.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  document.documentElement.classList.add("fx-on");

  // ---------- scroll suave; los enlaces del índice también van suaves
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const t = a.getAttribute("href")!.length > 1 ? document.getElementById(decodeURIComponent(a.getAttribute("href")!.slice(1))) : null;
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -88 }); history.replaceState(null, "", a.getAttribute("href")); }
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
    document.addEventListener("pointerover", (e) => ring.classList.toggle("is-hot", !!(e.target as Element).closest("a, button")));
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

  // ---------- títulos: cada palabra sube desde su máscara (el h1 al cargar, los h2 al llegar)
  $$("[data-fx-words]").forEach((h) => {
    const text = h.textContent!.trim();
    h.setAttribute("aria-label", text);
    h.innerHTML = text.split(/\s+/).map((w) => `<span class="fxw" aria-hidden="true"><span>${w}</span></span>`).join(" ");
    const first = h.tagName === "H1";
    gsap.from($$(".fxw > span", h), {
      yPercent: 110, rotate: 6, duration: first ? 1.1 : 1, ease: "expo.out", stagger: first ? 0.05 : 0.06, delay: first ? 0.15 : 0,
      scrollTrigger: first ? undefined : { trigger: h, start: "top 85%" },
    });
  });
  gsap.from(".bl-hero .bl-head > :not(h1), .bl-post-head .wrap > :is(.bl-back, .bl-meta, .bl-lead)", {
    y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.35,
  });

  // ---------- portada (destacado del listado y cabecera del artículo): se abre desde abajo y luego se aleja al bajar
  $$<HTMLElement>(".bl-feature__img, .bl-cover").forEach((f) => {
    const img = $("img", f);
    gsap.fromTo(f, { clipPath: "inset(18% 6% 0% 6% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.4, ease: "expo.out", delay: 0.3, clearProps: "clipPath" });
    if (img) {
      gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out", delay: 0.3 });
      gsap.to(img, { yPercent: 8, ease: "none", scrollTrigger: { trigger: f, start: "top top", end: "bottom top", scrub: true } });
    }
  });
  const ft = $(".bl-feature__text");
  if (ft) gsap.from(ft.children, { x: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, delay: 0.55 });

  // ---------- tarjetas: se voltean al entrar (sin transición CSS durante el giro, así no se quedan a medias)
  $$<HTMLElement>(".bl-grid").forEach((grid) => {
    const cards = $$<HTMLElement>(".bl-card", grid);
    if (!cards.length) return;
    gsap.set(cards, { transition: "none" });
    ScrollTrigger.batch(cards, {
      start: "top 90%",
      once: true,
      onEnter: (els) =>
        gsap.from(els, {
          rotateX: -75, y: 110, opacity: 0, transformPerspective: 1100, transformOrigin: "50% 0%",
          stagger: 0.12, duration: 1.3, ease: "expo.out",
          onComplete() { gsap.set(els, { clearProps: "transform,opacity,transition" }); },
        }),
    });
  });

  // ---------- artículo: los h2 entran desde la izquierda con su marca rosa; las imágenes y bloques de código suben
  $$("[data-prose] h2").forEach((h) =>
    gsap.from(h, { x: -48, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } }),
  );
  $$("[data-prose] :is(pre, img, blockquote, table)").forEach((el) =>
    gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
  );

  // ---------- autor: la foto entra girando
  const au = $(".bl-author img");
  if (au) gsap.from(au, { scale: 0.4, rotate: -25, opacity: 0, duration: 1.1, ease: "back.out(1.7)", scrollTrigger: { trigger: au, start: "top 88%" } });

  return () => { gsap.ticker.remove(raf); lenis.destroy(); document.documentElement.classList.remove("fx-on"); };
});
