// D1 binding DB. Add new article slugs to posts before publishing.
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (!['https://eshgin.com', 'https://www.eshgin.com'].includes(origin)) {
      return new Response(null, {status: 403});
    }
    const headers = {'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store', Vary: 'Origin'};
    const fail = status => new Response(null, {status, headers});
    if (new URL(request.url).pathname !== '/reads') return fail(404);
    if (request.method === 'POST') {
      if (!(Number(request.headers.get('Content-Length')) > 0 && Number(request.headers.get('Content-Length')) <= 150)) return fail(400);
      const data = await request.json().catch(() => null);
      if (typeof data?.slug !== 'string' || typeof data.first !== 'boolean') return fail(400);
      const row = await env.DB.prepare(
        'UPDATE posts SET reads=reads+1, readers=readers+? WHERE slug=? RETURNING slug, reads, readers'
      ).bind(Number(data.first), data.slug).first();
      return row ? Response.json([row], {headers}) : fail(404);
    }
    if (request.method !== 'GET') return fail(405);
    const {results} = await env.DB.prepare('SELECT slug, reads, readers FROM posts').all();
    return Response.json(results, {headers});
  }
};
