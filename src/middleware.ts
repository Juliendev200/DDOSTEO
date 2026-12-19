import { defineMiddleware } from 'astro:middleware';

/**
 * Typographie française : espace insécable fine avant « : ; ? ! » et à l'intérieur des guillemets,
 * pour éviter qu'un signe se retrouve seul en début de ligne.
 * Ne touche qu'au texte visible (hors <script>, <style> et attributs).
 */
const FINE = '\u202f';

function corrigerTexte(texte: string) {
  return texte
    .replace(/ ([:;?!»])/g, `${FINE}$1`)
    .replace(/« /g, `«${FINE}`);
}

function typographier(html: string) {
  return html
    .split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/g)
    .map((morceau) => (morceau.startsWith('<') ? morceau : corrigerTexte(morceau)))
    .join('');
}

export const onRequest = defineMiddleware(async (_contexte, next) => {
  const reponse = await next();
  const type = reponse.headers.get('content-type') ?? '';
  if (!type.includes('text/html')) return reponse;
  const html = await reponse.text();
  return new Response(typographier(html), { status: reponse.status, headers: reponse.headers });
});
