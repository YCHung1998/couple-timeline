// WebSocket 只收狀態。網路切換或瀏覽器不支援時維持原本的輪詢。
export function liveSync(url, pull, accept, pollMs, host = window, page = document) {
  let socket, retry, deadline, delay = 1000, ready = false;
  const visible = () => page.visibilityState === 'visible';
  function stop() {
    host.clearTimeout(retry);
    host.clearTimeout(deadline);
    const old = socket;
    socket = null;
    ready = false;
    if (old) old.close();
  }
  function reconnect() {
    stop();
    if (!visible()) return;
    retry = host.setTimeout(connect, delay);
    delay = Math.min(delay * 2, 60000);
  }
  function connect() {
    if (!visible() || !url || !host.WebSocket) return;
    try { socket = new host.WebSocket(url); } catch { reconnect(); return; }
    const current = socket;
    deadline = host.setTimeout(reconnect, 10000);
    current.onmessage = event => {
      if (current !== socket) return;
      let data;
      try { data = JSON.parse(event.data); } catch { reconnect(); return; }
      if (!data?.state?.people) { reconnect(); return; }
      host.clearTimeout(deadline);
      delay = 1000;
      ready = true;
      accept(data.state, data);
    };
    current.onclose = current.onerror = event => { if (current === socket) { reconnect(); if (event?.code === 4001) pull(); } };
  }
  host.setInterval(() => { if (visible() && !ready) pull(); }, pollMs);
  page.addEventListener('visibilitychange', () => {
    stop();
    if (visible()) { pull(); connect(); }
  });
  connect();
}
