const VISITOR_KEY = 'chilun_vid';
const REF_KEY = 'chilun_ref_host';

function getVisitorId(): string {
  try {
    let vid = window.localStorage.getItem(VISITOR_KEY);
    if (!vid || vid.length < 12) {
      const arr = new Uint8Array(12);
      if (window.crypto?.getRandomValues) {
        window.crypto.getRandomValues(arr);
      } else {
        for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
      }
      vid = Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
      window.localStorage.setItem(VISITOR_KEY, vid);
    }
    return vid;
  } catch {
    return 'anon-session';
  }
}

function getReferrerHost(): string {
  try {
    const cached = window.sessionStorage.getItem(REF_KEY);
    if (cached) return cached;
    let host = 'direct';
    if (document.referrer) {
      try {
        const u = new URL(document.referrer);
        const h = u.hostname.toLowerCase();
        if (h && h !== window.location.hostname.toLowerCase()) {
          host = h.slice(0, 120);
        }
      } catch {
        // ignore invalid referrer
      }
    }
    window.sessionStorage.setItem(REF_KEY, host);
    return host;
  } catch {
    return 'direct';
  }
}

let lastKey = '';
let lastTs = 0;

export function trackAnalyticsEvent(params: {
  eventType?: 'pageview' | 'effect_view' | 'prompt_copy';
  section?: string;
  targetId?: string | null;
  locale?: string;
}) {
  if (typeof window === 'undefined') return;
  const eventType = params.eventType || 'pageview';
  const section = (params.section || 'components').slice(0, 32);
  const targetId = params.targetId ? String(params.targetId).slice(0, 100) : '';
  const dedupeKey = `${eventType}:${section}:${targetId}`;
  const now = Date.now();
  if (dedupeKey === lastKey && now - lastTs < 2500) return;
  lastKey = dedupeKey;
  lastTs = now;

  const payload = JSON.stringify({
    eventType,
    visitorId: getVisitorId(),
    section,
    targetId: targetId || undefined,
    referrerHost: getReferrerHost(),
    locale: params.locale === 'en' ? 'en' : 'zh',
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon('/api/analytics/event', blob)) return;
    }
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
      credentials: 'include',
    }).catch(() => {});
  } catch {
    // never interrupt UI
  }
}
