// Accès facultatif à l'API officielle Tidal (openapi.tidal.com, JSON:API).
// Sert uniquement aux infos (titres, pochettes, recherche, albums/playlists),
// jamais au son : la musique est lue par l'appli Tidal de chacun.

const ID = process.env.TIDAL_CLIENT_ID, SECRET = process.env.TIDAL_CLIENT_SECRET;
const COUNTRY = process.env.COUNTRY || 'FR';
const BASE = 'https://openapi.tidal.com/v2';
let token = null, tokenExp = 0;

async function getToken() {
  if (token && Date.now() < tokenExp - 60000) return token;
  const res = await fetch('https://auth.tidal.com/v1/oauth2/token', {
    method: 'POST',
    headers: { authorization: 'Basic ' + Buffer.from(`${ID}:${SECRET}`).toString('base64'), 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('auth ' + res.status);
  const j = await res.json();
  token = j.access_token; tokenExp = Date.now() + (j.expires_in || 3600) * 1000;
  return token;
}

async function get(path) {
  const url = path.startsWith('http') ? path : BASE + path;
  const res = await fetch(url, { headers: { authorization: 'Bearer ' + (await getToken()), accept: 'application/vnd.api+json' } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

function isoDurationMs(d) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?/.exec(d || '');
  return m ? ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000 : 0;
}

function toTracks(doc) {
  const inc = new Map((doc.included || []).map((x) => [x.type + ':' + x.id, x]));
  const data = Array.isArray(doc.data) ? doc.data : [doc.data];
  return data.filter((t) => t && t.type === 'tracks').map((t) => {
    const rel = t.relationships || {};
    const artists = (rel.artists?.data || []).map((a) => inc.get('artists:' + a.id)?.attributes?.name).filter(Boolean);
    const album = inc.get('albums:' + rel.albums?.data?.[0]?.id);
    const art = inc.get('artworks:' + album?.relationships?.coverArt?.data?.[0]?.id);
    const files = art?.attributes?.files || [];
    const cover = (files.find((f) => f.meta?.width >= 300 && f.meta?.width <= 700) || files[0])?.href || null;
    return { id: String(t.id), title: t.attributes?.title + (t.attributes?.version ? ` (${t.attributes.version})` : ''), artist: artists.join(', ') || null, duration: isoDurationMs(t.attributes?.duration), cover };
  });
}

async function tracksByIds(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 20) {
    const chunk = ids.slice(i, i + 20);
    const doc = await get(`/tracks?countryCode=${COUNTRY}&filter[id]=${chunk.join(',')}&include=artists,albums.coverArt`);
    const got = new Map(toTracks(doc).map((t) => [t.id, t]));
    for (const id of chunk) out.push(got.get(String(id)) || { id: String(id) });
  }
  return out;
}

export const tidalApi = {
  enabled: !!(ID && SECRET),
  async track(id) { return (await tracksByIds([id]))[0]; },
  async search(q) {
    if (!q) return [];
    const doc = await get(`/searchResults/${encodeURIComponent(q)}/relationships/tracks?countryCode=${COUNTRY}`);
    const ids = (doc.data || []).filter((x) => x.type === 'tracks').map((x) => x.id).slice(0, 15);
    return ids.length ? tracksByIds(ids) : [];
  },
  async collection(type, id) {
    const kind = { album: 'albums', playlist: 'playlists', mix: 'playlists' }[type];
    if (!kind) return [];
    const ids = [];
    let next = `/${kind}/${id}/relationships/items?countryCode=${COUNTRY}`;
    while (next && ids.length < 500) {
      const doc = await get(next);
      for (const x of doc.data || []) if (x.type === 'tracks') ids.push(x.id);
      next = doc.links?.next ? (doc.links.next.startsWith('http') ? doc.links.next : BASE + doc.links.next) : null;
    }
    return tracksByIds(ids);
  },
};
