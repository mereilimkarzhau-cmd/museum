// Minimal hash router: works on GitHub Pages without any server rewrites.
// URLs look like  #/hall/painting?artist=van-gogh  or  #/artwork/mona-lisa

export function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = ('/' + pathPart.replace(/^\/+/, '')).replace(/\/+$/, '') || '/';
  return { path, query: new URLSearchParams(queryPart) };
}

export function href(path, query) {
  const qs = query ? new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null)).toString() : '';
  return `#${path}${qs ? `?${qs}` : ''}`;
}

/** Update the query string of the current route without re-rendering the page. */
export function replaceQuery(query) {
  const { path } = parseHash();
  history.replaceState(null, '', href(path, query));
}

export function createRouter(routes, { onRender, notFound }) {
  let cleanup = null;
  let currentPath = null;

  function match(path) {
    for (const route of routes) {
      const m = path.match(route.pattern);
      if (m) {
        const params = {};
        (route.keys || []).forEach((key, i) => { params[key] = decodeURIComponent(m[i + 1]); });
        return { route, params };
      }
    }
    return null;
  }

  async function resolve() {
    const { path, query } = parseHash();
    const found = match(path);
    const page = found ? found.route.page : notFound;
    const ctx = { path, query, params: found ? found.params : {} };
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
    cleanup = null;
    const samePath = currentPath === path;
    currentPath = path;
    cleanup = await onRender(page, ctx, { samePath });
  }

  window.addEventListener('hashchange', resolve);
  return { resolve, navigate: (to) => { location.hash = to; } };
}
