// Watches only the local browser's address bar (no requests to the site).
(async () => {
  for (;;) {
    const tabs = await fetch('http://127.0.0.1:9333/json/list').then(r => r.json()).catch(() => null);
    if (!tabs) { console.log('browser is not open'); process.exit(2); }
    const t = tabs.find(t => t.type === 'page' && t.url.startsWith('http://192.168.0.119:8000/') && !/\/auth\//.test(t.url));
    if (t) { console.log('signed in, now at', t.url); return; }
    await new Promise(r => setTimeout(r, 3000));
  }
})();
