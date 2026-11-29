// GitHub Pages and Apps Script are different origins. This public web app
// authenticates writes with the presenter key and needs no Google cookies.
const Sync = {
  // Only the start button opens this room. 0 is waiting, and 1..N are live pages.
  room: 'xr-kaigi-2026-live',
  leaseMs: 3 * 60 * 1000,
  async request(params) {
    const endpoint = new URL(SYNC_ENDPOINT);
    endpoint.search = new URLSearchParams(params);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(endpoint, {
        credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      if (!(response.headers.get('content-type') || '').includes('application/json'))
        throw new Error('JSON以外の応答');
      return await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw new Error('timeout');
      throw error;
    } finally {
      clearTimeout(timer);
    }
  },
  async readLivePage(count) {
    const state = await this.request({ action: 'get', room: this.room });
    if (!state.ok || !Number.isInteger(state.slide) || state.slide < 0 || state.slide > count)
      throw Error('同期先から正しいページ番号を取得できませんでした');
    if (state.slide === 0) return null;
    if (!Number.isFinite(state.updatedAt) || state.updatedAt <= 0)
      throw Error('同期先の更新時刻を確認できませんでした');
    if (Date.now() - state.updatedAt >= this.leaseMs) return null;
    return state.slide - 1;
  },
  writeLivePage(page, key) {
    const slide = page === null ? 0 : page + 1;
    return this.request({ action: 'set', room: this.room, slide, key });
  }
};
