/**
 * The whole gift: turns a photo into rows of words and plays the reveal.
 *
 * Keep this file free of imports that exist at runtime. It is also bundled on its own
 * (see scripts/build-gift-runtime.mjs) and placed inside every saved gift page.
 */
import type { Gift, GiftOptions, Tone, Touch } from "./types";

type Ctx = CanvasRenderingContext2D;
type Word = [text: string, x: number, isFirst?: 1];
type Palette = [shadow: number[], light: number[], background: string];

export function gift(cv: HTMLCanvasElement, photo: HTMLCanvasElement, o: GiftOptions): Gift {
  const mk = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const ctx2d = (c: HTMLCanvasElement) => c.getContext("2d")!;
  const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    sm = (x: number) => ((x = cl(x)), x * x * (3 - 2 * x)),
    fr = (x: number) => x - Math.floor(x);
  const AR = photo.width / photo.height,
    W = Math.round(AR < 1 ? 2600 * AR : 2600),
    H = Math.round(W / AR),
    END = 11;
  const T3 = (
    {
      gold: [[34, 7, 16], [255, 231, 192], "#17050b"],
      rose: [[40, 5, 22], [255, 214, 222], "#1a0410"],
      moon: [[9, 14, 38], [222, 235, 255], "#060a1c"],
      col: [[34, 7, 16], [255, 231, 192], "#120609"],
    } satisfies Record<Tone, Palette> as Record<Tone, Palette>
  )[o.tone];
  const BG = T3[2],
    rgb = BG.match(/\w\w/g)!
      .map((v) => parseInt(v, 16))
      .join(","),
    FF = '"Noto Serif",Georgia,"Times New Roman",serif';
  // tone the photo: local contrast for the face, stretched levels, then a mood version and a true-colour version
  const pw = photo.width,
    ph = photo.height,
    d = ctx2d(photo).getImageData(0, 0, pw, ph).data,
    N = pw * ph,
    Y = new Float32Array(N),
    hist = new Uint32Array(256);
  const sw = Math.max(2, pw >> 5),
    sh = Math.max(2, ph >> 5),
    s1 = mk(sw, sh),
    s2 = mk(pw, ph);
  let z = ctx2d(s1);
  z.imageSmoothingQuality = "high";
  z.drawImage(photo, 0, 0, sw, sh);
  z = ctx2d(s2);
  z.imageSmoothingQuality = "high";
  z.drawImage(s1, 0, 0, pw, ph);
  const bl = z.getImageData(0, 0, pw, ph).data,
    lum = (a: Uint8ClampedArray, i: number) => a[i] * 0.21 + a[i + 1] * 0.72 + a[i + 2] * 0.07;
  for (let j = 0, i = 0; j < N; j++, i += 4) {
    const l = lum(d, i);
    Y[j] = cl(l + (l - lum(bl, i)) * 0.38, 0, 255);
    hist[Y[j] | 0]++;
  }
  const cut = (f: number) => {
      let s = 0,
        i = 0;
      for (; i < 255 && (s += hist[i]) < N * f; i++);
      return i;
    },
    lo = cut(0.015),
    hi = Math.max(lo + 40, cut(0.975));
  const gold = mk(pw, ph),
    col = mk(pw, ph),
    g = new ImageData(pw, ph),
    c = new ImageData(pw, ph),
    [A, B] = T3;
  for (let j = 0, i = 0; j < N; j++, i += 4) {
    const v = Math.pow(cl((Y[j] - lo) / (hi - lo)), 0.74),
      k = ((v * 255 + 14) / (lum(d, i) + 14)) * 1.08;
    for (let q = 0; q < 3; q++) {
      g.data[i + q] = A[q] + (B[q] - A[q]) * v;
      c.data[i + q] = d[i + q] * k + A[q] * 0.35;
    }
    g.data[i + 3] = c.data[i + 3] = 255;
  }
  ctx2d(gold).putImageData(g, 0, 0);
  ctx2d(col).putImageData(c, 0, 0);
  // set the words in rows, the first phrase dead centre
  const rh = o.size,
    font = "700 " + (rh * 1.12).toFixed(1) + "px " + FF,
    mask = mk(W, H),
    m = ctx2d(mask);
  m.font = font;
  m.textBaseline = "middle";
  m.textAlign = "left";
  m.direction = "ltr";
  m.fillStyle = "#fff";
  const wid: Record<string, number> = {},
    ww = (s: string) => wid[s] || (wid[s] = m.measureText(s).width),
    gap = rh * 0.3,
    rows: [y: number, words: Word[]][] = [],
    mid = Math.floor(H / 2 / rh);
  let seed = 7,
    bag: string[] = [];
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const next = () => {
    if (!bag.length) {
      bag = o.words.slice();
      for (let i = bag.length; i-- > 1;) {
        const j = Math.floor(rnd() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return bag.pop()!;
  };
  const first = o.first,
    w0 = ww(first),
    y0 = (mid + 0.5) * rh;
  let count = 0;
  for (let r = 0; r * rh < H; r++) {
    const y = (r + 0.5) * rh,
      a: Word[] = [];
    let x = -rnd() * rh * 8;
    if (r === mid) {
      let l = W / 2 - w0 / 2 - gap;
      while (l > 0) {
        const s = next();
        l -= ww(s);
        a.push([s, l]);
        l -= gap;
      }
      a.push([first, W / 2 - w0 / 2, 1]);
      x = W / 2 + w0 / 2 + gap;
    }
    while (x < W) {
      const s = next();
      a.push([s, x]);
      x += ww(s) + gap;
    }
    for (const q of a) m.fillText(q[0], q[1], y);
    count += a.length;
    rows.push([y, a]);
  }
  const layer = (p: HTMLCanvasElement, al: number) => {
    const t = mk(W, H),
      x = ctx2d(t);
    x.drawImage(mask, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.drawImage(p, 0, 0, W, H);
    const b = mk(W, H),
      q = ctx2d(b);
    q.fillStyle = BG;
    q.fillRect(0, 0, W, H);
    q.globalAlpha = al;
    q.drawImage(p, 0, 0, W, H);
    q.globalAlpha = 1;
    q.drawImage(t, 0, 0);
    t.width = 0;
    return b;
  };
  const LC = layer(col, Math.max(0.5, o.clear)),
    LG = layer(o.tone === "col" ? col : gold, o.clear);
  mask.width = 0;
  const seg =
    window.Intl && Intl.Segmenter
      ? [...new Intl.Segmenter().segment(first)].map((s) => s.segment)
      : Array.from(first);
  const mix = (u: number, f: number) =>
      "rgb(" +
      A.map((v, q) => Math.round((v + (B[q] - v) * u) * (q ? 1 - f * q * 0.12 : 1))).join(",") +
      ")",
    tint = [mix(0.9, 1), mix(0.72, 2), mix(1, 0), mix(0.62, 1.4), mix(0.84, 0.4)],
    tmp = mk(2, 2),
    halo = o.tone === "moon" ? "#6f9bff" : "#ff7d6b";
  const heart = (x: Ctx, s: number) => {
    x.beginPath();
    x.moveTo(0, s * 0.9);
    x.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.75, -s * 1.1, 0, -s * 0.35);
    x.bezierCurveTo(s * 0.75, -s * 1.1, s * 1.5, -s * 0.1, 0, s * 0.9);
    x.fill();
  };
  const dot = (x: Ctx, cx: number, cy: number, r: number) => {
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.fill();
  };
  // Four rockets take turns: each climbs, bursts into a ring and fades as it falls.
  function fireworks(x: Ctx, w: number, h: number, T: number, al: number) {
    const colours = ["#ffd76a", "#ff7aa8", "#7fd8ff", "#fff3d6", "#c9a0ff"];
    x.save();
    x.globalCompositeOperation = "lighter";
    for (let k = 0; k < 4; k++) {
      const clock = T / 2.8 + k / 4,
        round = Math.floor(clock),
        u = clock - round,
        cx = (0.14 + 0.72 * fr(round * 0.618 + k * 0.37)) * w,
        cy = (0.12 + 0.36 * fr(round * 0.377 + k * 0.71)) * h;
      x.fillStyle = colours[(round + k) % colours.length];
      if (u < 0.2) {
        for (let j = 0; j < 5; j++) {
          const rise = Math.max(0, u / 0.2 - j * 0.05);
          x.globalAlpha = al * 0.8 * (1 - j / 5);
          dot(x, cx, h + (cy - h) * (1 - (1 - rise) ** 2), w * 0.005);
        }
        continue;
      }
      const e = (u - 0.2) / 0.8,
        R = w * (0.13 + 0.09 * fr(round * 0.29 + k * 0.53));
      for (let i = 0; i < 26; i++) {
        const angle = (i / 26) * 6.2832 + round,
          reach = 0.55 + 0.45 * fr(i * 0.73 + round * 0.31);
        for (let j = 0; j < 3; j++) {
          const q = Math.max(0, e - j * 0.035),
            d = R * reach * (1 - (1 - q) ** 3);
          x.globalAlpha = al * (1 - e) ** 1.4 * (1 - j * 0.3);
          dot(
            x,
            cx + Math.cos(angle) * d,
            cy + Math.sin(angle) * d + q * q * h * 0.05,
            w * 0.006 * (1 - j * 0.25),
          );
        }
      }
    }
    x.restore();
  }
  function confetti(x: Ctx, w: number, h: number, T: number, al: number) {
    const colours = ["#ffd24d", "#ff5d8f", "#5ad1ff", "#8aff9c", "#c79bff", "#fff3e6"];
    for (let i = 0; i < 46; i++) {
      const a = fr(i * 0.618 + 0.11),
        u = fr(fr(i * 0.377) + T * (0.07 + a * 0.07)),
        s = w * (0.008 + 0.008 * fr(i * 0.73));
      x.save();
      x.translate((a + 0.04 * Math.sin(T * 1.3 + i * 2)) * w, (u * 1.16 - 0.08) * h);
      x.rotate(T * (1 + a) + i);
      x.scale(1, 0.25 + 0.75 * Math.abs(Math.sin(T * 3 + i * 1.7)));
      x.globalAlpha = al * 0.9 * sm(u * 8) * sm((1 - u) * 8);
      x.fillStyle = colours[i % colours.length];
      x.fillRect(-s, -s * 0.45, 2 * s, s * 0.9);
      x.restore();
    }
  }
  function stars(x: Ctx, w: number, h: number, T: number, al: number) {
    x.fillStyle = "#fff6cf";
    for (let i = 0; i < 38; i++) {
      const s = w * (0.008 + 0.014 * fr(i * 0.73)),
        cx = fr(i * 0.618 + 0.11) * w,
        cy = fr(i * 0.377 + 0.2) * h;
      x.globalAlpha = al * (0.1 + 0.9 * Math.sin(T * (0.9 + fr(i * 0.29)) + i * 1.9) ** 2);
      x.beginPath();
      for (let q = 0; q < 8; q++) {
        const r = q % 2 ? s * 0.22 : s,
          angle = (q / 8) * 6.2832;
        x.lineTo(cx + Math.sin(angle) * r, cy - Math.cos(angle) * r);
      }
      x.fill();
    }
  }
  function air(x: Ctx, w: number, h: number, T: number, al: number) {
    if (o.fx === "none" || al <= 0) return;
    if (o.fx === "fireworks" || o.fx === "confetti" || o.fx === "stars") {
      x.save();
      ({ fireworks, confetti, stars })[o.fx](x, w, h, T, al);
      x.restore();
      return;
    }
    x.save();
    const n = o.fx === "sparks" ? 34 : 20;
    for (let i = 0; i < n; i++) {
      const a = fr(i * 0.618 + 0.11),
        b = fr(i * 0.377),
        up = o.fx !== "petals",
        u = fr(b + T * (0.035 + a * 0.04)),
        s = w * (0.011 + 0.014 * fr(i * 0.73));
      x.save();
      x.translate(
        (a + 0.05 * Math.sin(T * 0.7 + i * 2)) * w,
        (up ? 1.08 - u * 1.16 : u * 1.16 - 0.08) * h,
      );
      if (o.fx === "sparks") {
        x.globalAlpha = al * (0.25 + 0.7 * Math.sin(T * 1.7 + i * 1.9) ** 2);
        x.fillStyle = "#ffe7a0";
        const R = s * 1.5,
          q = x.createRadialGradient(0, 0, 0, 0, 0, R);
        q.addColorStop(0, "#fff6cf");
        q.addColorStop(0.2, "#ffdf8a");
        q.addColorStop(1, "rgba(255,200,90,0)");
        x.fillStyle = q;
        x.fillRect(-R, -R, 2 * R, 2 * R);
      } else {
        x.globalAlpha = al * 0.85 * sm(u * 8) * sm((1 - u) * 8);
        x.rotate(o.fx === "petals" ? T * 0.5 + i : Math.sin(T + i) * 0.3);
        x.fillStyle = ["#e8415f", "#ff8197", "#c41f45"][i % 3];
        if (o.fx === "hearts") heart(x, s * 0.8);
        else {
          x.scale(1, 0.55 + 0.4 * Math.sin(T * 1.1 + i * 3));
          x.beginPath();
          x.moveTo(0, s * 1.2);
          x.bezierCurveTo(-s * 1.3, s * 0.3, -s * 0.9, -s * 1.1, -s * 0.1, -s * 0.8);
          x.bezierCurveTo(s * 0.9, -s * 1.2, s * 1.3, s * 0.3, 0, s * 1.2);
          x.fill();
          x.fillStyle = "rgba(255,235,235,.28)";
          x.beginPath();
          x.ellipse(-s * 0.25, -s * 0.1, s * 0.2, s * 0.55, 0.4, 0, 7);
          x.fill();
        }
      }
      x.restore();
    }
    x.restore();
  }
  function lines(x: Ctx, w: number, h: number, s: string, a: number, low = false) {
    if (!s || a <= 0) return;
    const fs = w * (low ? 0.052 : 0.064);
    x.save();
    x.globalAlpha = a;
    x.font = "italic " + fs + "px " + FF;
    x.textAlign = "center";
    x.textBaseline = "middle";
    const ls = [""];
    for (const t of s.split(/\s+/)) {
      const n = ls[ls.length - 1];
      if (n && x.measureText(n + " " + t).width > w * 0.84) ls.push(t);
      else ls[ls.length - 1] = n ? n + " " + t : t;
    }
    if (ls.length > 7) ls.length = 7;
    const b = (ls.length * 1.3 + 2.6) * fs,
      gr = low
        ? x.createLinearGradient(0, h, 0, h - b * 1.35)
        : x.createLinearGradient(0, 0, 0, b * 1.35);
    gr.addColorStop(0, "rgba(" + rgb + ",.92)");
    gr.addColorStop(0.6, "rgba(" + rgb + ",.74)");
    gr.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = gr;
    x.fillRect(0, low ? h - b * 1.35 : 0, w, b * 1.35);
    x.fillStyle = "#fff3e6";
    ls.forEach((l, i) =>
      x.fillText(l, w / 2, (low ? h - b + fs * 1.4 : fs * 1.5) + i * fs * 1.3, w * 0.92),
    );
    x.restore();
  }
  let cache: Record<string, HTMLCanvasElement> = {};
  function flat(x: Ctx, img: HTMLCanvasElement, w: number, h: number, id: string) {
    const k = id + w + "x" + h;
    if (!cache[k]) {
      const c = mk(w, h),
        q = ctx2d(c);
      q.imageSmoothingQuality = "high";
      q.drawImage(img, 0, 0, w, h);
      const v = q.createRadialGradient(
        w / 2,
        h / 2,
        Math.min(w, h) * 0.45,
        w / 2,
        h / 2,
        Math.hypot(w, h) * 0.56,
      );
      v.addColorStop(0, "rgba(" + rgb + ",0)");
      v.addColorStop(1, "rgba(" + rgb + ",.62)");
      q.fillStyle = v;
      q.fillRect(0, 0, w, h);
      cache[k] = c;
    }
    x.drawImage(cache[k], 0, 0);
  }
  // one moment: t = story time, T = clock for the air, p = {x,y touch point, r colour spread, a colour strength, z lean-in, h seconds held}
  function draw(x: Ctx, w: number, h: number, t: number, T: number, p: Touch, hint: boolean) {
    const f1 = w / W,
      f0 = Math.min((w * 0.62) / w0, (h * 0.12) / rh),
      k = sm((t - 1.7) / 7.6);
    let s = f0 * Math.pow(f1 / f0, k);
    const cx = W / 2,
      cy = y0 + (H / 2 - y0) * sm(k * 1.6 - 0.6);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.fillStyle = BG;
    x.fillRect(0, 0, w, h);
    let ox = w / 2 - cx * s,
      oy = h / 2 - cy * s;
    const bt = fr(p.h * 1.15),
      pulse =
        p.z *
        (Math.exp(-((bt - 0.12) ** 2) * 300) + 0.6 * Math.exp(-((bt - 0.34) ** 2) * 300)) *
        0.014,
      push = p.z * 1.4 + pulse;
    if (push > 0) {
      const f = 1 + push,
        px = p.x * w,
        py = p.y * h;
      ox = px - (px - ox) * f;
      oy = py - (py - oy) * f;
      s *= f;
    }
    const calm = k >= 1 && push <= 0,
      vec = k < 1 ? cl(Math.log(s / 1.1) / Math.log(2.2)) : 0;
    if (calm) {
      if (!(p.a >= 1 && p.r >= 1)) flat(x, LG, w, h, "G");
    } else if (vec < 1) x.drawImage(LG, ox, oy, W * s, H * s);
    if (vec > 0) {
      x.save();
      x.globalAlpha = vec;
      x.fillStyle = BG;
      x.fillRect(0, 0, w, h);
      x.setTransform(s, 0, 0, s, ox, oy);
      x.font = font;
      x.textBaseline = "middle";
      x.textAlign = "left";
      x.direction = "ltr";
      const R = cl((t - 1.5) / 2) * 1.5,
        l = -ox / s,
        rr = (w - ox) / s;
      rows.forEach(([y, a], r) => {
        const sy = y * s + oy;
        if (sy < -rh * s || sy > h + rh * s) return;
        a.forEach((q, i) => {
          if (q[2] || q[1] > rr || q[1] + ww(q[0]) < l) return;
          const dx = ((q[1] + ww(q[0]) / 2) * s + ox) / w - 0.5,
            dy = sy / h - 0.5,
            al = cl((R - Math.hypot(dx, dy) * 1.3) * 3);
          if (al <= 0) return;
          x.globalAlpha = vec * al * (0.5 + ((r * 7 + i * 3) % 5) * 0.12);
          x.fillStyle = tint[(r * 3 + i) % 5];
          x.fillText(q[0], q[1], y);
        });
      });
      const shown = seg.slice(0, Math.floor(cl((t - 0.3) / 1.1) * seg.length + 0.001)).join("");
      x.globalAlpha = vec;
      x.fillStyle = "#fffaf0";
      x.shadowColor = halo;
      x.shadowBlur = rh * s * 0.5 * (1 - k);
      x.fillText(shown, W / 2 - w0 / 2, y0);
      if (t < 1.7 && ((t * 2.4) % 1 < 0.6 || (t > 0.3 && t < 1.4)))
        x.fillRect(
          W / 2 - w0 / 2 + (shown ? x.measureText(shown).width : 0) + 1,
          y0 - rh * 0.5,
          0.7,
          rh,
        );
      x.restore();
    }
    if (p.a > 0 && p.r > 0) {
      if (calm && p.r >= 1) {
        x.globalAlpha = p.a;
        flat(x, LC, w, h, "C");
        x.globalAlpha = 1;
      } else {
        if (tmp.width !== w || tmp.height !== h) {
          tmp.width = w;
          tmp.height = h;
        }
        const z = ctx2d(tmp),
          R = Math.max(1, p.r * Math.hypot(w, h) * 1.7),
          q = z.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, R);
        z.globalCompositeOperation = "copy";
        q.addColorStop(0, "#000");
        q.addColorStop(0.62, "#000");
        q.addColorStop(1, "rgba(0,0,0,0)");
        z.fillStyle = q;
        z.fillRect(0, 0, w, h);
        z.globalCompositeOperation = "source-in";
        z.drawImage(LC, ox, oy, W * s, H * s);
        x.globalAlpha = p.a;
        x.drawImage(tmp, 0, 0);
        x.globalAlpha = 1;
      }
    }
    air(x, w, h, T, sm((t - 6.5) / 3));
    if (p.h > 0 && p.z > 0)
      for (let i = 0; i < p.h * 5; i++) {
        const age = (p.h - i / 5) / 1.9;
        if (age > 1) continue;
        x.save();
        x.globalAlpha = p.z * sm(age * 6) * (1 - age);
        x.fillStyle = i % 2 ? "#ff8fa3" : "#ff4766";
        x.translate(
          p.x * w + Math.sin(i * 2.4 + age * 3) * w * 0.09 * (age + 0.25),
          p.y * h - age * h * 0.3 - w * 0.03,
        );
        x.rotate(Math.sin(i + age * 4) * 0.3);
        heart(x, w * (0.013 + 0.011 * fr(i * 0.41)));
        x.restore();
      }
    const f = (a: number, b: number) => sm((t - a) / 0.8) * (1 - sm((t - b) / 0.8));
    lines(x, w, h, o.l1, f(2.4, 5.6));
    lines(x, w, h, o.l2, f(6.6, 10));
    lines(x, w, h, o.note, sm((p.r - 0.9) * 10) * p.a, true);
    if (hint) {
      const a = sm((t - 10.4) / 0.6) * (1 - p.a);
      if (a > 0) {
        const fs = w * 0.04,
          s = "Press and hold";
        x.save();
        x.globalAlpha = a;
        x.font = "600 " + fs + "px system-ui,sans-serif";
        x.textAlign = "center";
        x.textBaseline = "middle";
        const b = x.measureText(s).width + fs * 2.2;
        x.translate(w / 2, h - fs * 2.5);
        const q = 1 + 0.025 * Math.sin(T * 3);
        x.scale(q, q);
        x.fillStyle = "rgba(" + rgb + ",.86)";
        x.beginPath();
        if (x.roundRect) x.roundRect(-b / 2, -fs * 1.15, b, fs * 2.3, fs * 1.15);
        else x.rect(-b / 2, -fs * 1.15, b, fs * 2.3);
        x.fill();
        x.fillStyle = "#fff3e6";
        x.fillText(s, 0, 0);
        x.restore();
      }
    }
  }
  // live playback
  const ctx = ctx2d(cv),
    p: Touch = { x: 0.5, y: 0.5, r: 0, a: 0, z: 0, h: 0 },
    off = new AbortController(),
    sig = { signal: off.signal };
  let t = 0,
    T = 0,
    last = 0,
    down = false,
    held = false,
    full = false,
    seen = true,
    raf = 0,
    dead = false,
    buzz = 0;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches,
    paint = () => draw(ctx, cv.width, cv.height, t, T, p, !held);
  function size() {
    const w = Math.max(2, Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1))),
      h = Math.round(w / AR);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      cache = {};
    }
  }
  function tick(now: number) {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    t = Math.min(END + 0.2, t + dt);
    if (!still) T += dt;
    if (down) {
      p.a = Math.min(1, p.a + dt * 4);
      p.r = Math.min(1, p.r + dt * 0.4);
      if (!still) p.z = Math.min(1, p.z + dt * 1.1);
      p.h += dt;
      if (p.r >= 1) full = true;
      if (p.h > buzz) {
        buzz += 0.87;
        try {
          navigator.vibrate?.([25, 110, 18]);
        } catch {
          // vibration is a bonus
        }
      }
    } else {
      p.z = Math.max(0, p.z - dt * 1.6);
      if (p.z === 0) p.h = buzz = 0;
      if (!full && p.a > 0) {
        p.a = Math.max(0, p.a - dt * 1.3);
        if (!p.a) p.r = 0;
      }
    }
    paint();
    if (
      seen &&
      (t < END + 0.2 || down || p.z > 0 || (p.a > 0 && !full) || (!still && o.fx !== "none"))
    )
      go();
  }
  function go() {
    if (!raf && !dead) raf = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!raf) last = performance.now();
    go();
  };
  const at = (e: PointerEvent) => {
    const b = cv.getBoundingClientRect();
    p.x = cl((e.clientX - b.left) / b.width);
    p.y = cl((e.clientY - b.top) / b.height);
  };
  const press = () => {
      down = held = true;
      if (t < END) t = END;
      p.r = Math.max(0.06, p.r);
      wake();
    },
    lift = () => {
      if (down) {
        down = false;
        wake();
      }
    };
  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button) return;
      at(e);
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {
        // the pointer may already be gone
      }
      press();
    },
    sig,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (down) at(e);
    },
    sig,
  );
  for (const n of ["pointerup", "pointercancel", "lostpointercapture", "blur", "keyup"])
    cv.addEventListener(n, lift, sig);
  cv.addEventListener("contextmenu", (e) => e.preventDefault(), sig);
  cv.addEventListener(
    "keydown",
    (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!down) {
          p.x = p.y = 0.5;
          press();
        }
      }
    },
    sig,
  );
  const ro = new ResizeObserver(() => {
      size();
      if (!raf) paint();
    }),
    io = new IntersectionObserver((e) => {
      seen = e[e.length - 1].isIntersecting;
      if (seen) wake();
    });
  return {
    AR,
    LG,
    LC,
    draw,
    END,
    count,
    play(from = 0) {
      size();
      held = down = full = false;
      p.a = p.r = p.z = p.h = buzz = 0;
      t = still ? END : from;
      ro.observe(cv);
      io.observe(cv);
      wake();
    },
    stop() {
      dead = true;
      cancelAnimationFrame(raf);
      off.abort();
      ro.disconnect();
      io.disconnect();
      LG.width = LC.width = 0;
      cache = {};
    },
  };
}
