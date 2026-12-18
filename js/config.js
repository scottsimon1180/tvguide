// The listings proxy: the Cloudflare Worker in worker/ (see docs/proxy.md).
// It needs the access key, which each device enters once and keeps in
// localStorage. The key is never written in this code.
export const PROXY_URL = 'https://tv-guide-proxy.scottsimon1180.workers.dev';
