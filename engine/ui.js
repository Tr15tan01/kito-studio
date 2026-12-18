// Extra overlay cards (frame-exact, driven by timeline time, no CSS animations):
//   title  — neon series logo     { style:'title', en, ka, sub }
//   slang  — slang word + meaning { style:'slang', en, ka }
//   phone  — phone screen         { style:'phone', mode:'feed'|'chat', ... }  (feed: the 3D frame shows through the screen as the video)
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const back = x => { x = clamp(x, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const fmtViews = n => n < 1000 ? String(Math.round(n)) : n < 1e6 ? (n < 1e4 ? (n / 1e3).toFixed(1) : Math.round(n / 1e3)) + 'K' : (n / 1e6).toFixed(1) + 'M';

const CSS = `
.ad-title{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#1d1235 0%,#07060d 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0}
.ad-logo{text-align:center;font:900 150px/0.92 Montserrat,sans-serif;letter-spacing:4px}
.ad-logo .l1{display:block;color:#fff;-webkit-text-stroke:5px #ff4fa3;text-shadow:0 0 18px #ff4fa3,0 0 50px #ff4fa3,0 0 110px #ff2f8a}
.ad-logo .l2{display:block;margin-top:26px;color:#f7ffe0;-webkit-text-stroke:5px #c6ff3d;text-shadow:0 0 18px #c6ff3d,0 0 50px #9dff00,0 0 110px #7ad400}
.ad-ka{margin-top:54px;font:800 62px/1.2 'Noto Sans Georgian',sans-serif;color:#fff;text-shadow:0 0 22px rgba(255,79,163,.8)}
.ad-ep{margin-top:44px;font:800 44px/1 Montserrat,sans-serif;letter-spacing:10px;color:#c6ff3d;padding:16px 30px;border:4px solid #c6ff3d;border-radius:14px;box-shadow:0 0 30px rgba(198,255,61,.5),inset 0 0 20px rgba(198,255,61,.3)}
.ad-slang{position:absolute;left:0;right:0;top:190px;display:flex;justify-content:center;opacity:0}
.ad-slang .b{background:rgba(10,8,20,.86);border:5px solid #c6ff3d;border-radius:34px;padding:22px 46px 26px;text-align:center;box-shadow:0 0 40px rgba(198,255,61,.55),inset 0 0 24px rgba(198,255,61,.18);max-width:920px}
.ad-slang .tag{display:inline-block;font:900 30px/1 Montserrat;letter-spacing:8px;color:#0b0b10;background:#c6ff3d;border-radius:10px;padding:8px 14px 6px 20px;margin-bottom:14px}
.ad-slang .w{font:900 92px/1.02 Montserrat,sans-serif;color:#fff;text-shadow:0 0 22px rgba(198,255,61,.7)}
.ad-slang .m{margin-top:12px;font:800 52px/1.25 'Noto Sans Georgian',sans-serif;color:#c6ff3d}
.ad-phone{position:absolute;left:170px;top:120px;width:740px;height:1300px;border-radius:84px;opacity:0;box-shadow:0 0 0 2400px rgba(4,4,10,.72)}
.ad-phone .bez{position:absolute;inset:0;border-radius:84px;border:22px solid #101114;box-shadow:inset 0 0 0 3px #3a3d45,0 0 0 4px #2a2c33,0 30px 80px rgba(0,0,0,.6)}
.ad-phone .notch{position:absolute;left:50%;top:34px;width:190px;height:52px;margin-left:-95px;background:#050506;border-radius:30px}
.ad-phone .scr{position:absolute;inset:22px;border-radius:62px;overflow:hidden}
.ad-phone.chat .scr{background:linear-gradient(#141420,#0b0b12)}
.ad-feed .tabs{position:absolute;top:96px;left:0;right:0;text-align:center;font:800 34px Montserrat;color:rgba(255,255,255,.65);text-shadow:0 2px 8px #000}
.ad-feed .tabs b{color:#fff;border-bottom:5px solid #fff;padding-bottom:6px;margin-left:34px}
.ad-feed .rail{position:absolute;right:22px;bottom:300px;display:flex;flex-direction:column;gap:30px;align-items:center;font:800 30px Montserrat;color:#fff;text-shadow:0 2px 8px #000}
.ad-feed .rail div{text-align:center}.ad-feed .rail i{display:block;font-style:normal;font-size:64px;line-height:1.1}
.ad-feed .cap{position:absolute;left:34px;right:140px;bottom:56px;font:700 32px/1.3 Montserrat;color:#fff;text-shadow:0 2px 10px #000}
.ad-feed .cap b{display:block;font-weight:900;font-size:36px;margin-bottom:8px}
.ad-feed .views{position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center;gap:8px;align-items:center}
.ad-feed .views .eye{font-size:64px;margin-right:10px;filter:drop-shadow(0 3px 6px #000)}
.ad-feed .views .d{min-width:74px;height:116px;background:#0d0d12;color:#fff;border-radius:14px;font:900 92px/116px Montserrat;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.6),inset 0 -58px 0 rgba(255,255,255,.04);position:relative;padding:0 6px}
.ad-feed .views .d:after{content:'';position:absolute;left:0;right:0;top:57px;height:3px;background:#000}
.ad-feed .views .lab{margin-left:16px;font:900 40px Montserrat;color:#fff;text-shadow:0 2px 8px #000}
.ad-feed .cm{position:absolute;left:26px;right:130px;bottom:200px;display:flex;flex-direction:column;gap:14px}
.ad-feed .c{background:rgba(12,12,18,.84);border-radius:26px;padding:14px 22px 16px;opacity:0;border-left:6px solid #c6ff3d}
.ad-feed .c .u{font:800 26px Montserrat;color:#9aa0ad}.ad-feed .c .x{font:800 36px/1.25 Montserrat;color:#fff}
.ad-feed .c .x b{color:#c6ff3d}.ad-feed .c .k{font:700 29px/1.3 'Noto Sans Georgian';color:#c6ff3d;margin-top:4px}
.ad-chat .hd{position:absolute;top:0;left:0;right:0;height:210px;background:rgba(30,30,44,.95);display:flex;align-items:flex-end;padding:0 0 26px 40px;gap:22px;border-bottom:2px solid #2c2c3c}
.ad-chat .av{width:96px;height:96px;border-radius:50%;background:linear-gradient(135deg,#ff4fa3,#7a5cff);font:900 50px/96px Montserrat;color:#fff;text-align:center}
.ad-chat .nm{font:900 44px Montserrat;color:#fff}.ad-chat .st{font:700 26px Montserrat;color:#7ee08a}
.ad-chat .bd{position:absolute;top:240px;left:30px;right:30px;bottom:150px;display:flex;flex-direction:column;justify-content:flex-end;gap:20px}
.ad-chat .m{max-width:78%;padding:22px 30px;border-radius:40px;font:700 44px/1.25 Montserrat;opacity:0}
.ad-chat .m.them{align-self:flex-start;background:#2c2c3a;color:#fff;border-bottom-left-radius:10px}
.ad-chat .m.me{align-self:flex-end;background:#8fae86;color:#0d150b;border-bottom-right-radius:10px}
.ad-chat .m .k{display:block;margin-top:8px;font:700 32px/1.3 'Noto Sans Georgian';color:#c6ff3d}.ad-chat .m.me .k{color:#183015}
.ad-chat .typ{align-self:flex-start;background:#2c2c3a;border-radius:40px;padding:26px 34px;display:flex;gap:12px;opacity:0}
.ad-chat .typ i{width:18px;height:18px;border-radius:50%;background:#aab}
.ad-chat .in{position:absolute;left:30px;right:30px;bottom:40px;height:84px;border-radius:42px;background:#22222e;font:700 34px/84px Montserrat;color:#777;padding-left:36px}
body .ov.phoneOn .cap{top:1470px}
`;

export class ExtraUI {
  constructor(ov, ep) {
    this.ep = ep; this.ov = ov;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    ov.insertAdjacentHTML('afterbegin', `<div class="ad-phone"><div class="scr"></div><div class="bez"></div><div class="notch"></div></div>`);
    ov.insertAdjacentHTML('beforeend', `<div class="ad-slang"><div class="b"><div class="tag">SLANG</div><div class="w"></div><div class="m"></div></div></div><div class="ad-title"></div>`);
    this.title = ov.querySelector('.ad-title'); this.slang = ov.querySelector('.ad-slang'); this.phone = ov.querySelector('.ad-phone'); this.scr = this.phone.querySelector('.scr');
  }
  at(cards, t, style) { return cards.find(c => c.style === style && t >= c.t && t < c.t + c.dur); }
  draw(t, cards) {
    // ---- title
    const ti = this.at(cards, t, 'title');
    if (!ti) this.title.style.opacity = 0;
    else {
      if (this.title.dataset.k !== String(ti.t)) { this.title.dataset.k = ti.t; this.title.innerHTML = `<div class="ad-logo"><span class="l1">${esc(ti.l1 ?? 'ENGLISH')}</span><span class="l2">${esc(ti.l2 ?? 'AFTER DARK')}</span></div><div class="ad-ka">${esc(ti.ka)}</div><div class="ad-ep">${esc(ti.sub)}</div>`; }
      const a = t - ti.t; this.title.style.opacity = clamp(a / 0.08, 0, 1) * clamp((ti.t + ti.dur - t) / 0.15, 0, 1);
      const fl = (on) => on.some(([s, e]) => a >= s && a < e) ? 1 : 0.12;
      this.title.querySelector('.l1').style.opacity = fl([[0.05, 0.12], [0.2, 0.25], [0.3, 99]]);
      this.title.querySelector('.l2').style.opacity = fl([[0.35, 0.4], [0.48, 0.52], [0.6, 99]]);
      this.title.querySelector('.ad-ka').style.opacity = ease((a - 0.65) / 0.3); this.title.querySelector('.ad-ep').style.opacity = ease((a - 0.8) / 0.3);
      this.title.querySelector('.ad-logo').style.transform = `scale(${1 + a * 0.03})`;
    }
    // ---- slang
    const sl = this.at(cards, t, 'slang');
    if (!sl) this.slang.style.opacity = 0;
    else {
      if (this.slang.dataset.k !== String(sl.t)) { this.slang.dataset.k = sl.t; this.slang.querySelector('.w').textContent = sl.en; this.slang.querySelector('.m').textContent = sl.ka; }
      const a = t - sl.t; this.slang.style.opacity = clamp(a / 0.1, 0, 1) * clamp((sl.t + sl.dur - t) / 0.2, 0, 1);
      this.slang.style.transform = `scale(${0.6 + 0.4 * back(a / 0.3)}) rotate(${(1 - ease(a / 0.3)) * -4}deg)`;
    }
    // ---- phone
    const ph = this.at(cards, t, 'phone');
    this.ov.classList.toggle('phoneOn', !!ph);
    if (!ph) { this.phone.style.opacity = 0; this.phone.dataset.k = ''; return; }
    const a = t - ph.t;
    if (this.phone.dataset.k !== String(ph.t)) { this.phone.dataset.k = ph.t; this.build(ph); }
    this.phone.style.opacity = clamp(a / 0.15, 0, 1) * clamp((ph.t + ph.dur - t) / 0.15, 0, 1);
    this.phone.style.transform = `translateY(${(1 - ease(a / 0.35)) * 90}px) scale(${0.94 + 0.06 * ease(a / 0.35)})`;
    if (ph.mode === 'feed') {
      // view counter: log-interpolated between keys
      const K = ph.views; let v = K[0][1];
      for (let i = 0; i < K.length - 1; i++) if (a >= K[i][0]) { const u = clamp((a - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1); v = Math.exp(Math.log(K[i][1]) + (Math.log(K[i + 1][1]) - Math.log(K[i][1])) * u); }
      const s = fmtViews(v); if (this.vKey !== s) { this.vKey = s; this.dig.innerHTML = [...s].map(ch => `<span class="d">${ch}</span>`).join(''); }
      this.cms.forEach((el, i) => { const c = ph.comments[i], u = ease((a - c[0]) / 0.3); el.style.opacity = a >= c[0] ? u : 0; el.style.transform = `translateY(${(1 - u) * 40}px)`; el.style.display = a >= c[0] - 0.01 ? '' : 'none'; });
      this.likes.textContent = fmtViews(v * 0.12);
    } else {
      this.msgs.forEach((el, i) => { const m = ph.messages[i], u = ease((a - m[0]) / 0.25); el.style.opacity = a >= m[0] ? u : 0; el.style.display = a >= m[0] ? '' : 'none'; el.style.transform = `translateY(${(1 - u) * 30}px) scale(${0.9 + 0.1 * u})`; });
      const typing = ph.messages.some(m => m[1] === 'them' && a >= m[0] - 0.9 && a < m[0]);
      this.typ.style.opacity = typing ? 1 : 0; this.typ.style.display = typing ? '' : 'none';
      [...this.typ.children].forEach((d, i) => d.style.transform = `translateY(${Math.sin(a * 12 - i) * 6}px)`);
    }
  }
  build(ph) {
    this.phone.className = 'ad-phone ' + ph.mode;
    if (ph.mode === 'feed') {
      this.scr.innerHTML = `<div class="ad-feed"><div class="tabs">Following<b>For You</b></div>
        <div class="views"><span class="eye">👁</span><span class="dg"></span><span class="lab">views</span></div>
        <div class="rail"><div><i>❤️</i><span class="lk"></span></div><div><i>💬</i>9.4K</div><div><i>↗️</i>Share</div></div>
        <div class="cm">${ph.comments.map(c => `<div class="c"><div class="u">${esc(c[1])}</div><div class="x">${c[2]}</div>${c[3] ? `<div class="k">${esc(c[3])}</div>` : ''}</div>`).join('')}</div>
        <div class="cap"><b>${esc(ph.user)}</b>${esc(ph.caption)}</div></div>`;
      this.dig = this.scr.querySelector('.dg'); this.cms = [...this.scr.querySelectorAll('.c')]; this.likes = this.scr.querySelector('.lk'); this.vKey = '';
      this.dig.style.display = 'flex'; this.dig.style.gap = '8px';
    } else {
      this.scr.innerHTML = `<div class="ad-chat"><div class="hd"><div class="av">${esc(ph.avatar ?? 'N')}</div><div><div class="nm">${esc(ph.name)}</div><div class="st">online</div></div></div>
        <div class="bd">${ph.messages.map(m => `<div class="m ${m[1]}">${esc(m[2])}${m[3] ? `<span class="k">${esc(m[3])}</span>` : ''}</div>`).join('')}<div class="typ"><i></i><i></i><i></i></div></div><div class="in">Message…</div></div>`;
      this.msgs = [...this.scr.querySelectorAll('.m')]; this.typ = this.scr.querySelector('.typ');
    }
  }
}
