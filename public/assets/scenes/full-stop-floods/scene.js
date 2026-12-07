/*
  full-stop-floods - the page's own take on dot-becomes-the-full-stop (the kit's scene stays untouched).
  The dot falls in from above the screen, the claim grows out of it word by word until the dot is the
  sentence's own full stop; then the full stop swells into a circle of the accent that floods the whole
  stage, the claim turns to the ground colour and the supporting line rises. The flooded screen is held.

  Timeline (p is the scroll through the held stage, 0..1):
    0.00-0.06  the dot falls in from above the screen (invisible before, so nothing hangs over the section above)
    0.10-0.52  the words land one by one
    0.58-0.74  the full stop floods the stage
    0.72-0.84  the supporting line rises
    0.84-1.00  held, flooded

  <section class="sc" data-big-scene="full-stop-floods" data-big-scene-opts='{"hold":2}' style="--h: 1">
    <div class="sc__stage"><h2 class="dfs__line">Claim ending on a full stop.</h2><p class="dfs__sub">One line.</p></div>
  </section>
*/
import { scene, seg, ease, clamp, split, unsplit, fitLine, lerp } from '../lib.js';

export default function mount(root, opts = {}) {
  const line = root.querySelector('.dfs__line'), sub = root.querySelector('.dfs__sub');
  const stage = root.querySelector('.sc__stage');
  if (!line) { root.classList.add('sc', 'is-rest'); return { destroy() {} }; }
  let words = [], stop = null, dot = null, flood = null, pos = [], lineW = 0, D0 = 0, wrapped = false, vh = 0;
  const W0 = 0.10, W1 = 0.52, F0 = 0.58, F1 = 0.74, S0 = 0.72, S1 = 0.84;
  const ctrl = scene(root, {
    hold: opts.hold ?? 2,
    phone: { hold: 1 },
    enter() {
      words = split(line);
      const last = words[words.length - 1];
      const t = last.textContent;
      if (t.endsWith('.')) { last.textContent = t.slice(0, -1); stop = document.createElement('span'); stop.className = 'dfs__stop'; stop.textContent = '.'; last.appendChild(stop); }
      else { stop = null; }
      dot = document.createElement('span'); dot.className = 'dfs__dot'; dot.setAttribute('aria-hidden', 'true');
      line.appendChild(dot);
      flood = document.createElement('span'); flood.className = 'dfs__flood'; flood.setAttribute('aria-hidden', 'true');
      stage.prepend(flood);
    },
    measure(ctx) {
      vh = ctx.vh;
      line.style.transform = '';
      const avail = ctx.vw - 2 * parseFloat(getComputedStyle(line.parentElement).paddingLeft || 0);
      line.style.whiteSpace = 'nowrap';
      const size = fitLine(line, avail * 0.9, { min: ctx.phone ? 34 : 40, max: ctx.phone ? 60 : 140 });
      if (line.scrollWidth > avail) line.style.whiteSpace = 'normal';
      const lb = line.getBoundingClientRect();
      lineW = lb.width;
      const sb = (stop || words[words.length - 1]).getBoundingClientRect();
      const stopD = stop ? Math.max(6, sb.width * 0.86) : size * 0.14;
      const stopCy = sb.top + sb.height * 0.78 - lb.top;
      const lastB = words[words.length - 1].getBoundingClientRect();
      const dy = stopCy - (lastB.top + lastB.height / 2 - lb.top);
      D0 = Math.min(ctx.vh * 0.2, ctx.vw * 0.16, size * 1.6);
      const n = words.length;
      pos = words.map((w, i) => {
        const r = w.getBoundingClientRect();
        const d = D0 * Math.pow(stopD / D0, (i + 1) / n);
        const right = i === n - 1 && stop ? sb.left - lb.left : r.right - lb.left;
        return { x: right + (i === n - 1 && stop ? sb.width / 2 : size * 0.12 + d / 2), y: r.top + r.height / 2 - lb.top + dy, d, rowTop: r.top - lb.top };
      });
      const first = pos[0];
      pos.unshift({ x: D0 / 2, y: first.y, d: D0, rowTop: first.rowTop });
      wrapped = pos[n].rowTop !== pos[1].rowTop;
      dot.style.width = dot.style.height = D0.toFixed(1) + 'px';
    },
    update(p) {
      if (!pos.length) return;
      const n = words.length;
      const at = i => W0 + ((i - 1) / Math.max(1, n - 1)) * (W1 - W0);
      const drop = seg(p, 0, 0.06, ease.out);
      let i = 0, f = 0, fw = 0;
      for (let k = 1; k <= n; k++) { const a = at(k) - 0.07, b = at(k); if (p >= b) { i = k; f = 0; fw = 0; /* word k has landed: nothing of word k+1 shows until its own window (the kit's f = fw = 1 here showed it early, then took it back) */ } else if (p > a) { i = k - 1; f = seg(p, a, a + 0.045, ease.out); fw = seg(p, a + 0.025, b, ease.out); break; } else break; }
      const from = pos[i], to = pos[Math.min(n, i + 1)];
      const k = i === n ? 0 : f;
      const x = lerp(from.x, to.x, k), y = lerp(from.y, to.y, k), d = Math.exp(lerp(Math.log(from.d), Math.log(to.d), k));
      const reveal = i + (i === n ? 0 : fw);
      const shift = (lineW - (x + d / 2)) / 2;
      line.style.transform = `translate3d(${(i === n || wrapped ? 0 : shift).toFixed(1)}px, 0, 0)`;
      // the dot falls from above the top of the screen; before the fall it is not drawn at all
      const lineTop = line.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      const dropY = (1 - drop) * -(lineTop + y + D0 * 1.5);
      dot.style.transform = `translate3d(${(x - D0 / 2).toFixed(1)}px, ${(y - D0 / 2 + dropY).toFixed(1)}px, 0) scale(${(d / D0).toFixed(4)})`;
      const done = p >= at(n) + 0.004;
      dot.style.opacity = p <= 0 || done ? '0' : '1';
      if (stop) stop.style.opacity = done ? '1' : '0';
      words.forEach((w, j) => {
        const kw = clamp(reveal - j);
        w.style.opacity = kw.toFixed(3);
        w.style.transform = `translate3d(0, ${((1 - kw) * 0.3).toFixed(3)}em, 0)`;
      });
      // the full stop floods the stage: a circle of the accent grows from the stop's centre past the far corner
      const kf = seg(p, F0, F1, ease.inOut || ease.out);
      if (flood) {
        if (kf <= 0) { flood.style.clipPath = 'circle(0px at 50% 50%)'; }
        else {
          const st = stage.getBoundingClientRect(), sb = (stop || words[n - 1]).getBoundingClientRect();
          const cx = sb.left + sb.width / 2 - st.left, cy = sb.top + sb.height * 0.78 - st.top;
          const far = Math.hypot(Math.max(cx, st.width - cx), Math.max(cy, st.height - cy));
          const r0 = Math.max(3, sb.width * 0.43);
          flood.style.clipPath = `circle(${(r0 + (far - r0) * kf).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        }
      }
      root.classList.toggle('is-cut', kf >= 0.45);
      if (sub) { const ks = seg(p, S0, S1, ease.out); sub.style.opacity = ks.toFixed(3); sub.style.transform = `translate3d(0, ${((1 - ks) * 16).toFixed(1)}px, 0)`; }
    },
    rest() {
      line.style.cssText = ''; root.classList.remove('is-cut');
      if (dot) { dot.remove(); dot = null; }
      if (flood) { flood.remove(); flood = null; }
      stop = null;
      unsplit(line); words = []; pos = [];
      if (sub) sub.style.cssText = '';
    },
  });
  return { destroy() { ctrl && ctrl.destroy(); } };
}
