import type { TuneName } from "./engine/tune";
import type { GiftOptions } from "./engine/types";

/** A built-in tune, their own song as base64 MP3, or silence. */
export type GiftPageMusic = { tune: TuneName } | { songBase64: string } | null;

interface GiftPageInput {
  photo: HTMLCanvasElement;
  options: GiftOptions;
  recipient: string;
  music: GiftPageMusic;
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** One self-contained HTML file: envelope, photo, words, animation and music. */
export async function createGiftPage({ photo, options, recipient, music }: GiftPageInput) {
  const res = await fetch("/gift-runtime.js");
  if (!res.ok) throw new Error("The gift runtime could not be loaded");
  const runtime = (await res.text()).replace(/<\/script/gi, "<\\/script");
  const who = escapeHtml(recipient);
  const optionsJson = JSON.stringify(options).replace(/</g, "\\u003c");
  const photoUrl = photo.toDataURL("image/jpeg", 0.9);

  const play = !music
    ? ""
    : "tune" in music
      ? `const play=()=>tune(ac,ac.destination,"${music.tune}");`
      : `const song=Uint8Array.from(atob("${music.songBase64}"),c=>c.charCodeAt(0)).buffer,play=()=>clip(ac,ac.destination,song);`;

  // prettier-ignore
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${who?'For '+who:'For you'}</title><style>
*{box-sizing:border-box}html,body{height:100%;margin:0;background:radial-gradient(circle at 50% 42%,#6b1230,#22040f 68%) #22040f;color:#fff3e6;font:18px/1.4 system-ui,sans-serif}body{display:grid;place-items:center;overflow:hidden}
canvas{display:block;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;opacity:0;transition:opacity .6s}.on canvas{opacity:1}
#o{position:fixed;inset:0;display:grid;place-content:center;justify-items:center;gap:30px;padding:24px;transition:opacity .7s .75s}.on #o{opacity:0;pointer-events:none}
#e{position:relative;width:min(80vw,400px);aspect-ratio:1.5;border:0;padding:0;background:none;cursor:pointer;perspective:900px;font:inherit;color:#5a0f25;filter:drop-shadow(0 22px 34px #0008)}
#e svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#e .fl{transform-origin:50% 0;transition:transform .7s ease-in}.on #e .fl{transform:rotateX(180deg)}
#e .seal{transition:opacity .25s}.on #e .seal{opacity:0}#e:focus-visible{outline:3px solid #fff3e6;outline-offset:8px}
#nm{font:italic 400 clamp(28px,8vw,42px)/1.15 Georgia,serif;margin:0;text-align:center;overflow-wrap:anywhere;max-width:92vw}#o p{margin:0}
#u{position:fixed;right:12px;bottom:12px;display:none;gap:8px}.on #u{display:flex}#u button{font:600 15px system-ui,sans-serif;min-height:44px;padding:0 16px;border-radius:12px;border:0;background:#4b1024;color:#fff3e6;cursor:pointer}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}</style></head><body>
<canvas id="c" tabindex="0" role="img" aria-label="A photo made of loving words. Hold Space to bring back its colour."></canvas>
<div id="o"><h1 id="nm">${who?'For '+who:'For you'}</h1><button id="e" aria-label="Open the envelope"><svg viewBox="0 0 300 200"><rect width="300" height="200" rx="8" fill="#f3a9b8"/><path d="M0 10 118 108 0 196ZM300 10 182 108 300 196Z" fill="#f7bfca"/><path d="M4 197 134 96Q150 85 166 96L296 197Q294 200 290 200H10Q6 200 4 197Z" fill="#fbd3da"/></svg><svg class="fl" viewBox="0 0 300 200"><path d="M8 0H292Q300 0 298 7L164 122Q150 133 136 122L2 7Q0 0 8 0Z" fill="#ee92a5"/></svg><svg class="seal" viewBox="0 0 300 200"><path d="M150 88c10-4 14 3 20 7s11 9 9 16 3 12-3 18-10 9-17 9-13 5-19 0-13-5-16-12-5-12-2-19 4-14 11-16 10-2 17-3Z" fill="#a80f30"/><circle cx="150" cy="114" r="19" fill="#c51f42"/><path d="M150 125C133 113 141 101 150 109 159 101 167 113 150 125Z" fill="#8a0a25"/></svg></button><p>Tap to open</p></div>
<div id="u">${music?'<button id="m">Music off</button>':''}<button id="r">Play again</button></div>
<script>${runtime}
{const{gift,tune,clip}=Dilkhat;const $=i=>document.getElementById(i),im=new Image();im.src="${photoUrl}";
$('e').onclick=async()=>{$('e').onclick=null;let ac,q;${music?`${play}try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();q=play()}catch(_){}$('m').onclick=()=>{if(q){q();q=null}else{ac.resume();q=play()}$('m').textContent=q?'Music off':'Music on'};document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});`:''}
await im.decode();const p=document.createElement('canvas');p.width=im.width;p.height=im.height;p.getContext('2d').drawImage(im,0,0);
const ar=im.width/im.height,fit=()=>{const w=Math.min(innerWidth,innerHeight*ar);$('c').style.width=w+'px';$('c').style.height=w/ar+'px'};fit();addEventListener('resize',fit);
document.body.classList.add('on');setTimeout(()=>{const g=gift($('c'),p,${optionsJson});$('o').hidden=true;$('r').onclick=()=>g.play(0);g.play(0)},900)}}</script></body></html>`;
  return new Blob([html], { type: "text/html" });
}
