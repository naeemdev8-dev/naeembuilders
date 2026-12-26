/* Puts the website on a phone's home screen as an app. Used by the website, the Materials app and the Login app.
   A phone only installs after the person taps, so this opens a small sheet with one Install button,
   or the two steps to follow where the browser has no install button of its own (iPhone, scanner apps). */
(() => {
  const meta = document.querySelector('meta[name="nb-install"]'); if (!meta) return;
  const NAME = meta.content, HOME = 'https://naeembuilders.naeemdev8.workers.dev/';
  const root = new URL('.', document.currentScript.src), sub = (/\/(materials|login|books)(\.html)?$/.exec(location.pathname) || ['', ''])[1], pre = sub ? sub + '-' : '', file = sub || 'app';
  const app = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  const elsewhere = /\.github\.io$/.test(location.hostname);   // the second copy of the site: installs always come from the main address
  if (elsewhere) { const m = document.querySelector('link[rel="manifest"]'); if (m) m.remove(); }
  // the app's address is index.html, so that the Materials and Login apps beside it stay separate apps
  else if (/^https?:$/.test(location.protocol) && location.pathname !== root.pathname + file && !/claude/i.test(location.hostname)) { try { history.replaceState(history.state, '', file + location.search + location.hash); } catch (e) { /* keep the address */ } }
  if ('serviceWorker' in navigator && !elsewhere && !/claude/i.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register(new URL('sw.js', root), {scope: root.pathname}).catch(() => {}));
  let ask = null, box = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (box) draw(); });
  addEventListener('appinstalled', () => { ask = null; if (box) draw('done'); });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const icon = new URL(pre + 'icon-192.png', root).href;
  const steps = () => ios
    ? ['Tap the Share button (a square with an arrow) in Safari.', 'Choose “Add to Home Screen”, then tap Add.']
    : ['Open the browser menu (three dots at the top right).', 'Tap “Install app” or “Add to Home screen”.'];
  function draw(state) {
    const done = state === 'done' || app();
    box.innerHTML = `<div class="nbi" role="dialog" aria-modal="true" aria-labelledby="nbi-t"><button type="button" class="nbi-x" aria-label="Close">×</button>
      <img src="${icon}" alt="" width="84" height="84"><h2 id="nbi-t"></h2><p class="nbi-p"></p>${done ? '<button type="button" class="nbi-b" data-close>Done</button>' : elsewhere ? '<a class="nbi-b">Continue</a>' : ask ? '<button type="button" class="nbi-b" data-go>Install</button>' : '<ol></ol>'}</div>`;
    box.querySelector('h2').textContent = done ? `${NAME} is on your phone` : `Install ${NAME}`;
    box.querySelector('p').textContent = done ? 'Open it any time from the icon on your home screen.' : ask || elsewhere ? 'It puts an icon on your home screen. Free, and it takes almost no space.' : 'Two steps put the icon on your home screen:';
    const ol = box.querySelector('ol'); if (ol) steps().forEach(s => { const li = document.createElement('li'); li.textContent = s; ol.append(li); });
    const a = box.querySelector('a.nbi-b'); if (a) a.href = HOME + file + '#install';
    const b = box.querySelector('.nbi-b') || box.querySelector('.nbi-x'); b.focus();
  }
  function close() { if (box) { box.remove(); box = null; if (location.hash === '#install') history.replaceState(history.state, '', location.pathname + location.search); } }
  function open() {
    if (box) return;
    box = document.createElement('div'); box.className = 'nbi-o'; box.lang = 'en'; box.dir = 'ltr';
    box.addEventListener('click', async e => {
      if (e.target === box || e.target.closest('.nbi-x,[data-close]')) return close();
      if (e.target.closest('[data-go]') && ask) { const p = ask; ask = null; p.prompt(); const r = await p.userChoice.catch(() => null); if (box) draw(r && r.outcome === 'accepted' ? 'done' : ''); }
    });
    document.body.append(box); draw();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box) { e.stopPropagation(); close(); } }, true);
  const css = document.createElement('style');
  css.textContent = `.nbi-o{position:fixed;inset:0;z-index:200;display:flex;align-items:flex-end;justify-content:center;padding:16px;background:rgb(9 18 31 / .72)}
.nbi{position:relative;box-sizing:border-box;width:min(420px,100%);padding:28px 24px 24px;border-radius:18px;background:#fff;color:#13243A;font:17px/1.5 "IBM Plex Sans",system-ui,sans-serif;text-align:center}
.nbi img{display:block;margin:0 auto 14px;border-radius:20px}.nbi h2{margin:0;font:700 28px/1.15 "Barlow Semi Condensed","Arial Narrow",system-ui,sans-serif}.nbi p{margin:8px 0 18px;color:#44526A}
.nbi ol{margin:0;padding:0;list-style:none;counter-reset:n;text-align:start;display:grid;gap:10px}.nbi li{counter-increment:n;display:grid;grid-template-columns:34px minmax(0,1fr);align-items:start;gap:12px;padding:12px;border-radius:10px;background:#EDF0F5;font-weight:500}.nbi li::before{content:counter(n);width:34px;height:34px;border-radius:50%;background:#F2A900;font-weight:700;text-align:center;line-height:34px}
.nbi-b{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:54px;border:0;border-radius:10px;background:#F2A900;color:#1A1300;font:700 19px/1 "IBM Plex Sans",system-ui,sans-serif;text-decoration:none;cursor:pointer}
.nbi-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;background:none;color:#44526A;font-size:26px;cursor:pointer}@media(min-width:600px){.nbi-o{align-items:center}}`;
  document.head.append(css);
  window.NBInstall = {open, app};
  const auto = () => { if (location.hash === '#install' && !app()) open(); };
  addEventListener('hashchange', auto);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(auto, 300)); else auto();
})();
