// Old domains redirect to jackson.fm, /trees is served by the SF tree map's
// own Worker, and everything else is the static site.
const REDIRECT_HOSTS = new Set(['jacksonclawson.com', 'www.jacksonclawson.com']);
const TREES_PREFIX = '/trees';

const underPrefix = (pathname, prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (REDIRECT_HOSTS.has(url.hostname)) {
      return Response.redirect(`https://jackson.fm${url.pathname}${url.search}`, 301);
    }
    if (underPrefix(url.pathname, TREES_PREFIX)) {
      // Worker Previews don't carry service bindings, so PR previews lack the tree map.
      if (!env.TREES) return new Response('The tree map is not available in previews', { status: 503 });
      // The sf-tree-map Worker serves its files under /trees/ itself, so the path passes through.
      return env.TREES.fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};
