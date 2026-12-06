// Boots the in-browser database before the real app loads.
import prelude from './prelude.sql?raw';
import { startBackend, resetBackend } from './backend.js';

const migrations = Object.entries(
  import.meta.glob('./migrations/*.sql', { query: '?raw', import: 'default', eager: true }),
).sort(([a], [b]) => a.localeCompare(b));

// The loading screen styles itself: demo-bar.js (which has the other demo styles)
// only loads once the database is up.
const style = document.createElement('style');
style.textContent = `#demo-loading{position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:12px;background:#0e101b;color:#e8e8f0;font:15px system-ui,sans-serif;text-align:center;padding:16px}#demo-loading p{margin:0;font-size:17px}#demo-loading small{color:#9a9ab0;max-width:46ch;line-height:1.5}#demo-loading .demo-spin{width:34px;height:34px;border-radius:50%;border:3px solid #2a2d45;border-top-color:#7c8cff;animation:demo-spin .9s linear infinite}@keyframes demo-spin{to{transform:rotate(360deg)}}#demo-loading button{margin-top:8px;padding:10px 16px;border-radius:10px;border:1px solid #3a3d5c;background:#1a1d30;color:#e8e8f0;font:inherit;cursor:pointer}`;
document.head.appendChild(style);

const loading = document.createElement('div');
loading.id = 'demo-loading';
loading.innerHTML = '<div class="demo-spin"></div><p>Starting the demo database in your browser…</p><small></small>';
document.body.appendChild(loading);

// Compiling Postgres to WebAssembly can take a minute or more on a slow computer,
// and PGlite reports nothing while it does. Show what is happening and a running
// clock so the page never looks frozen, and offer a reset if it really is stuck
// (for example a half-written database left over from an older demo).
let message = 'Downloading Postgres for your browser and compiling it (about 15 MB). The first visit can take a minute or two on a slower computer.';
const started = performance.now();
const render = () => {
  const secs = Math.round((performance.now() - started) / 1000);
  loading.querySelector('small').textContent = `${message} (${secs} s)`;
  if (secs >= 60 && !loading.querySelector('button')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Still stuck? Reset the demo and try again';
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = 'Resetting…';
      try { await Promise.race([resetBackend(), new Promise((r) => setTimeout(r, 4000))]); } catch { /* reload anyway */ }
      location.reload();
    };
    loading.appendChild(btn);
  }
};
const timer = setInterval(render, 1000);
const status = (msg) => { message = msg; render(); };
render();

try {
  await startBackend({ prelude, migrations, onStatus: status });
  clearInterval(timer);
  loading.remove();
  await import('./demo-bar.js');
  await import('../src/main.tsx');
} catch (e) {
  clearInterval(timer);
  console.error(e);
  loading.querySelector('p').textContent = 'The demo could not start in this browser.';
  loading.querySelector('small').textContent = String(e?.message ?? e);
}
