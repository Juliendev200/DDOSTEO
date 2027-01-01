# Site vitrine – Alexandre Lefebvre, ostéopathe

Site statique construit avec [Astro](https://astro.build), pensé pour le référencement local (« ostéopathe + ville », « motif + ville »).

> ⚠️ **Site en préparation** : les coordonnées et les photos sont réelles, mais les textes n'ont pas encore été relus par Alexandre.
> Tant que `demo: true` dans `src/config/site.ts`, un bandeau l'indique et toutes les pages sont en `noindex`.
> `npm run verifier` donne la liste de ce qui manque.

## Lancer le site en local

Prérequis : **Node.js 22.23.4 ou plus récent** (exigé par Astro 7).

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # génère le site dans dist/
npm run preview   # sert dist/ en local
npm run verifier  # ce qu'il reste à régler avant la mise en ligne
```

## Où modifier quoi

| Quoi | Où |
|---|---|
| Nom, adresse, téléphone, horaires, tarifs, communes, liens Doctolib et Google | `src/config/site.ts` (un seul fichier, réutilisé partout, y compris dans le JSON-LD) |
| Avis Google affichés et note des deux fiches | `src/data/avis.ts` |
| Page du second cabinet | `src/pages/cabinet-antony.astro` (textes) et `antony` dans `src/config/site.ts` (coordonnées, horaires, tarif) |
| Pages motifs (7) | `src/content/motifs/*.md` |
| Articles de blog (9) | `src/content/blog/*.md` |
| Images des articles | `src/assets/articles/` (dessins régénérables avec `npm run illustrations`, remplaçables par des photos 1200 × 630) |
| Photos | `src/assets/photos/` (remplacer les fichiers en gardant les mêmes noms) |
| Image de partage, logo, favicons | `public/` (régénérables avec `node scripts/generer-visuels.mjs`) |
| Couleurs et typographie | `src/styles/global.css` |

Chaque page motif ou article est un fichier Markdown avec un en-tête (`title` ≤ 60 caractères, `description` ≤ 160 caractères, FAQ, `maj` = date de dernière modification… Un article doit aussi avoir une `image`, son `imageAlt` et au moins une source). Le build échoue si une limite est dépassée.

## Ce qui est en place pour le SEO

- Title « mot-clé + ville » et meta description propres à chaque page, URL canonique, Open Graph.
- Cabinet principal : Vert-le-Petit, seul cité dans les titres, les motifs et les données communes. Antony a **une seule** page, liée depuis « Infos pratiques » et le pied de page, avec son propre bloc `MedicalBusiness`. Ne pas créer de pages « motif + Antony ».
- Une page par motif de consultation + une page « Communes desservies » (pas de pages satellites).
- Données structurées : `MedicalBusiness` complet (adresse avec code postal, GPS, horaires, tarifs, `sameAs`, `areaServed`), `Person`, `WebSite` (nom du site affiché par Google), `Service` (un par motif), `BreadcrumbList`, `Article` (avec ses sources), `FAQPage`. Les avis ne sont volontairement pas balisés (Google n'affiche pas d'étoiles pour les avis publiés sur son propre site).
- Maillage interne : articles → page motif, pages motifs entre elles, fil d'Ariane.
- `sitemap-index.xml` et `robots.txt` générés automatiquement, pages légales exclues et en `noindex`. Les motifs et les articles y ont leur date de modification (`maj`, sinon `date`).
- Chaque article a sa propre image de partage et cite des sources officielles (HAS, ameli, INRS…).
- Adresses `*.pages.dev` en `noindex` (`public/_headers`) : seul le vrai domaine est indexé.
- Performance : HTML statique, quasi aucun JavaScript, images converties en WebP avec dimensions, polices hébergées sur le site.
- Aucun cookie, aucun traceur : pas de bandeau de consentement.
- Typographie française (espaces insécables avant « : ; ? ! ») appliquée automatiquement (`src/middleware.ts`).
- Liens de rendez-vous avec paramètres UTM (`utm_content` = emplacement du bouton).

## Avant la mise en ligne

`npm run verifier` liste les points en attente. Tant qu'il en reste un, la construction échoue avec `demo: false` : le site ne peut pas partir en ligne avec une donnée provisoire.

1. Compléter si besoin `src/config/site.ts` : `legal.mediateur` et `duree` (facultatifs).
2. Faire relire par Alexandre, puis passer `valide.textesRelus` à `true` : **tous** les textes (en priorité les 3 articles grossesse, bébé et seniors).
3. Facultatif : remplacer les photos de `src/assets/photos/` par les fichiers d'origine (mêmes noms). Celles en place viennent des fiches Google, en 900 pixels de large. Lancer ensuite `npm run visuels` pour refaire l'image de partage.
4. Recopier 5 à 8 vrais avis Google dans `src/data/avis.ts` (facultatif) et actualiser la note.
5. Mettre aux articles leur vraie date de publication.
6. Passer `demo` à `false`, puis `npm run build`.
7. Dans Cloudflare, rediriger l'adresse sans `www` vers celle avec `www` : une seule doit répondre, la même que `url`.
8. Après la mise en ligne : déclarer le site dans Google Search Console, envoyer le sitemap, puis relier les fiches Google : celle de Vert-le-Petit vers `https://www.alexandrelefebvre-osteopathe.fr/?utm_source=fiche-google`, celle d'Antony vers `https://www.alexandrelefebvre-osteopathe.fr/cabinet-antony/?utm_source=fiche-google`.

## Statistiques maison et bilan mensuel

Le site compte ses visites et ses clics de contact, sans cookie, puis envoie un bilan par mail le 1er du mois.

- `src/components/Mesure.astro` : le script des pages (inactif tant que `demo` vaut `true`).
- `functions/api/mesure.ts` : la collecte, déployée avec le site.
- `mesure/` : la base (`schema.sql`), les calculs, le mail et le Worker qui l'envoie.
- `npm run bilan:apercu` : écrit un exemple avec des chiffres fictifs dans `mesure/apercu/bilan.html`.

Mise en route, une seule fois :

1. `npx wrangler d1 create mesures`, puis copier l'identifiant dans `mesure/wrangler.jsonc`.
2. `npx wrangler d1 execute mesures --remote --config mesure/wrangler.jsonc --file mesure/schema.sql`
3. Dans le projet Cloudflare Pages, réglages > liaisons : ajouter la base D1 `mesures` sous le nom `MESURES`, puis redéployer.
4. Dans Cloudflare Email Service, activer le domaine pour l'envoi et ajouter l'adresse d'Alexandre aux destinataires. Il clique sur le lien de vérification qu'il reçoit (l'envoi est gratuit vers les adresses vérifiées).
5. `npm run bilan:deployer`, puis enregistrer les adresses, qui ne doivent jamais être écrites dans ce dépôt public :
   `npx wrangler secret put DESTINATAIRES --config mesure/wrangler.jsonc` et `npx wrangler secret put EXPEDITEUR --config mesure/wrangler.jsonc`
6. Passer la grille d'auto-évaluation de la CNIL avant de se dispenser de bandeau.

## Déploiement sur Cloudflare Pages

- Commande de build : `npm run build`
- Dossier de sortie : `dist`
- Variable d'environnement : `NODE_VERSION` = `22` (ou laisser le fichier `.nvmrc`)

Les en-têtes de sécurité et de cache sont dans `public/_headers`.
