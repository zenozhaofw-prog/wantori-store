#!/usr/bin/env node
/**
 * WANTORI® Shopify Store Seeder (Zero-Dependency, Idempotent)
 *
 * Seeds from _project_brain/02_COPYWRITING.md via Shopify Admin GraphQL API (2026-01):
 *   1. Online Store publication lookup
 *   2. 4 channel pages (nails, lenses, lashes, fragrance) with templateSuffix binding
 *   3. 4 category collections (nails, lenses, lashes, fragrance) published to Online Store
 *   4. 16 representative products (4 per category) via productSet (ACTIVE, priced, in collection, published)
 *   5. 1 editorial blog (handle: "editorial", templateSuffix: "editorial") + 7 launch articles
 *
 * Usage:
 *   node scripts/seed-store.mjs
 *
 * Required .env keys in repository root (never hardcoded, .env is gitignored):
 *   SHOPIFY_STORE_DOMAIN=wantori-dev.myshopify.com
 *   SHOPIFY_ADMIN_TOKEN=shpat_...
 *   SHOPIFY_API_VERSION=2026-01   (optional, defaults to 2026-01)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

/* ============================================================================
   1. Zero-Dependency Windows-Safe .env Loader
   ============================================================================ */
function loadDotEnv(envPath) {
  const vars = {};
  if (!fs.existsSync(envPath)) {
    return vars;
  }

  const raw = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();

    // Strip matching surrounding single or double quotes
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1).trim();
    }

    if (key) {
      vars[key] = value;
    }
  }
  return vars;
}

const dotEnv = loadDotEnv(path.join(ROOT_DIR, '.env'));

const RAW_DOMAIN = (process.env.SHOPIFY_STORE_DOMAIN || dotEnv.SHOPIFY_STORE_DOMAIN || '').trim();
const STORE_DOMAIN = RAW_DOMAIN.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
const ADMIN_TOKEN = (process.env.SHOPIFY_ADMIN_TOKEN || dotEnv.SHOPIFY_ADMIN_TOKEN || '').trim();
const API_VERSION = (process.env.SHOPIFY_API_VERSION || dotEnv.SHOPIFY_API_VERSION || '2026-01').trim();

if (!STORE_DOMAIN || !ADMIN_TOKEN) {
  console.error('[ERROR] Missing required environment variables.');
  console.error('        Please define SHOPIFY_STORE_DOMAIN and SHOPIFY_ADMIN_TOKEN in root .env');
  process.exit(1);
}

const GRAPHQL_ENDPOINT = `https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`;

/* ============================================================================
   2. Admin GraphQL Helper (Native fetch + Full userErrors Diagnostics)
   ============================================================================ */
async function adminGraphQL(operationName, query, variables = {}) {
  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': ADMIN_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`[${operationName}] HTTP ${res.status} non-JSON response: ${text.slice(0, 400)}`);
  }

  if (!res.ok) {
    throw new Error(`[${operationName}] HTTP ${res.status}: ${JSON.stringify(json, null, 2)}`);
  }

  if (Array.isArray(json.errors) && json.errors.length > 0) {
    throw new Error(`[${operationName}] GraphQL top-level errors:\n${JSON.stringify(json.errors, null, 2)}`);
  }

  return json.data;
}

function logUserErrors(contextLabel, userErrors) {
  if (Array.isArray(userErrors) && userErrors.length > 0) {
    console.error(`[USER_ERROR] ${contextLabel}:`);
    console.error(JSON.stringify(userErrors, null, 2));
    return true;
  }
  return false;
}

/* ============================================================================
   3. Validated Shopify Admin GraphQL Operations (2026-01)
   ============================================================================ */
const Q_GET_PUBLICATIONS = `
  query GetPublications {
    publications(first: 25) {
      nodes {
        id
        catalog {
          title
        }
      }
    }
  }
`;

const Q_FIND_PAGES = `
  query FindPagesByQuery($query: String!) {
    pages(first: 10, query: $query) {
      nodes {
        id
        handle
        title
        templateSuffix
        isPublished
      }
    }
  }
`;

const M_PAGE_CREATE = `
  mutation PageCreate($page: PageCreateInput!) {
    pageCreate(page: $page) {
      page {
        id
        handle
        title
        templateSuffix
        isPublished
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

const M_PAGE_UPDATE = `
  mutation PageUpdate($id: ID!, $page: PageUpdateInput!) {
    pageUpdate(id: $id, page: $page) {
      page {
        id
        handle
        title
        templateSuffix
        isPublished
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

const Q_FIND_COLLECTIONS = `
  query FindCollectionsByQuery($query: String!) {
    collections(first: 10, query: $query) {
      nodes {
        id
        handle
        title
      }
    }
  }
`;

const M_COLLECTION_CREATE = `
  mutation CollectionCreate($input: CollectionInput!) {
    collectionCreate(input: $input) {
      collection {
        id
        handle
        title
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const M_COLLECTION_ADD_PRODUCTS = `
  mutation CollectionAddProductsV2($id: ID!, $productIds: [ID!]!) {
    collectionAddProductsV2(id: $id, productIds: $productIds) {
      job {
        id
        done
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const Q_FIND_PRODUCT = `
  query FindProductByHandle($handle: String!, $collectionId: ID!) {
    productByIdentifier(identifier: { handle: $handle }) {
      id
      handle
      title
      status
      inCollection(id: $collectionId)
    }
  }
`;

const M_PRODUCT_SET = `
  mutation ProductSet($input: ProductSetInput!, $synchronous: Boolean!) {
    productSet(input: $input, synchronous: $synchronous) {
      product {
        id
        handle
        title
        status
        variants(first: 5) {
          nodes {
            id
            title
            price
          }
        }
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

const M_PUBLISHABLE_PUBLISH = `
  mutation PublishablePublish($id: ID!, $input: [PublicationInput!]!) {
    publishablePublish(id: $id, input: $input) {
      publishable {
        availablePublicationsCount {
          count
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const Q_FIND_BLOGS = `
  query FindBlogsByQuery($query: String!) {
    blogs(first: 10, query: $query) {
      nodes {
        id
        handle
        title
        templateSuffix
      }
    }
  }
`;

const M_BLOG_CREATE = `
  mutation BlogCreate($blog: BlogCreateInput!) {
    blogCreate(blog: $blog) {
      blog {
        id
        handle
        title
        templateSuffix
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

const M_BLOG_UPDATE = `
  mutation BlogUpdate($id: ID!, $blog: BlogUpdateInput!) {
    blogUpdate(id: $id, blog: $blog) {
      blog {
        id
        handle
        title
        templateSuffix
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

const Q_FIND_ARTICLES = `
  query FindArticlesByQuery($query: String!) {
    articles(first: 20, query: $query) {
      nodes {
        id
        handle
        title
      }
    }
  }
`;

const M_ARTICLE_CREATE = `
  mutation ArticleCreate($article: ArticleCreateInput!) {
    articleCreate(article: $article) {
      article {
        id
        handle
        title
        tags
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

/* ============================================================================
   4. Seed Data (Sourced from _project_brain/02_COPYWRITING.md)
   ============================================================================ */
const CHANNEL_PAGES = [
  {
    handle: 'nails',
    title: 'Nails',
    templateSuffix: 'nails',
    body: '<p>Meet your next set. Explore WANTORI press-on nails by shape and finish.</p>',
  },
  {
    handle: 'lenses',
    title: 'Lenses',
    templateSuffix: 'lenses',
    body: '<p>Explore colored contact lens shades and verified product details. Prescription and professional fitting required in the United States.</p>',
  },
  {
    handle: 'lashes',
    title: 'Lashes',
    templateSuffix: 'lashes',
    body: '<p>From soft everyday flutter to full-on volume, explore WANTORI false eyelashes and starter kits.</p>',
  },
  {
    handle: 'fragrance',
    title: 'Fragrance',
    templateSuffix: 'fragrance',
    body: '<p>Discover WANTORI Eau de Parfum and gift sets across floral, musky, woody, citrus, sweet and fresh scent families.</p>',
  },
];

const COLLECTIONS = [
  {
    handle: 'nails',
    title: 'Nails',
    descriptionHtml: '<p>The sets you will want to wear on repeat — from soft French tips to mirror chrome.</p>',
  },
  {
    handle: 'lenses',
    title: 'Lenses',
    descriptionHtml: '<p>Explore colored contact lens color stories. Always follow your current prescription and professional fitting.</p>',
  },
  {
    handle: 'lashes',
    title: 'Lashes',
    descriptionHtml: '<p>Soft flutter or full-on drama? Discover strip lashes, clusters and starter kits.</p>',
  },
  {
    handle: 'fragrance',
    title: 'Fragrance',
    descriptionHtml: '<p>Discover notes, moods and curated Eau de Parfum gift sets worth remembering.</p>',
  },
];

const PRODUCTS = [
  // ---- NAILS (4) ----
  {
    collectionHandle: 'nails',
    handle: 'soft-focus-french-press-on-nails',
    title: 'Soft Focus French Press-On Nails',
    price: '18.00',
    badge: 'BESTSELLER',
    productType: 'Press-On Nails',
    tags: ['nails', 'almond', 'french-tips', 'soft-minimal'],
    optionName: 'Style',
    optionValue: 'Almond Set',
    descriptionHtml:
      '<p>A modern take on the forever-favorite French set. Soft-focus color, a clean tip and an effortlessly put-together finish in an almond silhouette.</p>',
  },
  {
    collectionHandle: 'nails',
    handle: 'chrome-crush-mirror-press-on-nails',
    title: 'Chrome Crush Mirror Press-On Nails',
    price: '17.90',
    badge: 'TRENDING',
    productType: 'Press-On Nails',
    tags: ['nails', 'square', 'chrome'],
    optionName: 'Style',
    optionValue: 'Square Set',
    descriptionHtml:
      '<p>Meet your mirror moment. Chrome Crush brings a reflective, light-catching finish to a crisp square press-on silhouette.</p>',
  },
  {
    collectionHandle: 'nails',
    handle: 'petal-muse-soft-pink-press-on-nails',
    title: 'Petal Muse Soft Pink Press-On Nails',
    price: '16.90',
    badge: 'NEW',
    productType: 'Press-On Nails',
    tags: ['nails', 'oval', 'soft-minimal'],
    optionName: 'Style',
    optionValue: 'Oval Set',
    descriptionHtml:
      '<p>Petal Muse is your soft-focus manicure moment. A delicate pink finish meets an easy oval silhouette for everyday styling.</p>',
  },
  {
    collectionHandle: 'nails',
    handle: 'after-hours-sculpted-press-on-nails',
    title: 'After Hours Sculpted Press-On Nails',
    price: '18.00',
    badge: 'THE STATEMENT SET',
    productType: 'Press-On Nails',
    tags: ['nails', 'coffin', 'statement'],
    optionName: 'Style',
    optionValue: 'Coffin Set',
    descriptionHtml:
      '<p>For the nights that call for a little more. After Hours pairs a sculpted statement coffin silhouette with a sleek editorial finish.</p>',
  },

  // ---- LENSES (4) ----
  {
    collectionHandle: 'lenses',
    handle: 'cocoa-halo-brown-color-contact-lenses',
    title: 'Cocoa Halo Brown Color Contact Lenses',
    price: '24.90',
    badge: 'BESTSELLER',
    productType: 'Colored Contact Lenses',
    tags: ['lenses', 'brown', 'natural'],
    optionName: 'Shade',
    optionValue: 'Cocoa Halo Brown',
    descriptionHtml:
      '<p>A warm brown color story designed to bring soft definition to your eye look. Always verify lens specifications and follow your valid prescription and professional fitting.</p>',
  },
  {
    collectionHandle: 'lenses',
    handle: 'silver-smoke-gray-color-contact-lenses',
    title: 'Silver Smoke Gray Color Contact Lenses',
    price: '25.90',
    badge: 'COOL TONE EDIT',
    productType: 'Colored Contact Lenses',
    tags: ['lenses', 'gray', 'cool-tone'],
    optionName: 'Shade',
    optionValue: 'Silver Smoke Gray',
    descriptionHtml:
      '<p>Cool, considered and quietly striking. Silver Smoke explores a cool gray eye look with editorial contrast. Prescription and professional fitting required in the United States.</p>',
  },
  {
    collectionHandle: 'lenses',
    handle: 'olive-muse-green-color-contact-lenses',
    title: 'Olive Muse Green Color Contact Lenses',
    price: '26.00',
    badge: "EDITOR'S PICK",
    productType: 'Colored Contact Lenses',
    tags: ['lenses', 'olive-green', 'green'],
    optionName: 'Shade',
    optionValue: 'Olive Muse Green',
    descriptionHtml:
      '<p>An earthy olive-green color story with a fresh, unexpected point of view. Review verified measurements and follow your eye-care professional instructions.</p>',
  },
  {
    collectionHandle: 'lenses',
    handle: 'honey-haze-hazel-color-contact-lenses',
    title: 'Honey Haze Hazel Color Contact Lenses',
    price: '21.90',
    badge: 'WARM TONE EDIT',
    productType: 'Colored Contact Lenses',
    tags: ['lenses', 'hazel', 'warm-tone'],
    optionName: 'Shade',
    optionValue: 'Honey Haze Hazel',
    descriptionHtml:
      '<p>Warm, softly blended and full of character. Honey Haze is a golden hazel color story for understated or expressive eye looks.</p>',
  },

  // ---- LASHES (4) ----
  {
    collectionHandle: 'lashes',
    handle: 'barely-there-wispy-strip-lashes',
    title: 'Barely There Wispy Strip Lashes',
    price: '12.90',
    badge: 'EVERYDAY FAVORITE',
    productType: 'False Eyelashes',
    tags: ['lashes', 'wispy', 'natural'],
    optionName: 'Format',
    optionValue: 'Single Pair',
    descriptionHtml:
      '<p>An airy, wispy strip lash look for a soft everyday finish that adds delicate definition without taking over the whole look.</p>',
  },
  {
    collectionHandle: 'lashes',
    handle: 'catwalk-lift-cat-eye-strip-lashes',
    title: 'Catwalk Lift Cat-Eye Strip Lashes',
    price: '14.90',
    badge: 'CAT-EYE EDIT',
    productType: 'False Eyelashes',
    tags: ['lashes', 'cat-eye'],
    optionName: 'Format',
    optionValue: 'Single Pair',
    descriptionHtml:
      '<p>The cat-eye mood, made easy to style. Features an outer-corner-inspired silhouette for a lifted, defined eye look.</p>',
  },
  {
    collectionHandle: 'lashes',
    handle: 'cloud-nine-volume-strip-lashes',
    title: 'Cloud Nine Volume Strip Lashes',
    price: '16.90',
    badge: 'VOLUME EDIT',
    productType: 'False Eyelashes',
    tags: ['lashes', 'volume'],
    optionName: 'Format',
    optionValue: 'Single Pair',
    descriptionHtml:
      '<p>Turn up the flutter. Cloud Nine is a fuller-looking volume strip lash style for days when your eyes deserve the lead.</p>',
  },
  {
    collectionHandle: 'lashes',
    handle: 'the-full-set-lash-starter-kit',
    title: 'The Full Set Lash Starter Kit',
    price: '36.90',
    badge: 'STARTER KIT',
    productType: 'False Eyelashes',
    tags: ['lashes', 'kits', 'bundle'],
    optionName: 'Format',
    optionValue: 'Starter Kit',
    descriptionHtml:
      '<p>A considered first step into lash styling, bringing curated lash styles and routine essentials together in one starter kit.</p>',
  },

  // ---- FRAGRANCE (4) ----
  {
    collectionHandle: 'fragrance',
    handle: 'rose-static-eau-de-parfum',
    title: 'Rose Static Eau de Parfum',
    price: '42.00',
    badge: 'FLORAL EDIT',
    productType: 'Eau de Parfum',
    tags: ['fragrance', 'floral'],
    optionName: 'Format',
    optionValue: 'Eau de Parfum',
    descriptionHtml:
      '<p>Not your expected rose. Rose Static pairs petal-like floral brightness with a warmer, more textured finish.</p>',
  },
  {
    collectionHandle: 'fragrance',
    handle: 'skin-afterglow-eau-de-parfum',
    title: 'Skin Afterglow Eau de Parfum',
    price: '46.00',
    badge: 'MUSKY EDIT',
    productType: 'Eau de Parfum',
    tags: ['fragrance', 'musky'],
    optionName: 'Format',
    optionValue: 'Eau de Parfum',
    descriptionHtml:
      '<p>A close-to-skin musky Eau de Parfum built around warmth, closeness and an understated luminous mood.</p>',
  },
  {
    collectionHandle: 'fragrance',
    handle: 'citrus-theory-eau-de-parfum',
    title: 'Citrus Theory Eau de Parfum',
    price: '36.00',
    badge: 'FRESH EDIT',
    productType: 'Eau de Parfum',
    tags: ['fragrance', 'citrus', 'fresh'],
    optionName: 'Format',
    optionValue: 'Eau de Parfum',
    descriptionHtml:
      '<p>A fresh start, bottled. Citrus Theory opens with bright citrus energy before settling into a clean, airy finish.</p>',
  },
  {
    collectionHandle: 'fragrance',
    handle: 'the-layering-wardrobe-gift-set',
    title: 'The Layering Wardrobe Gift Set',
    price: '56.00',
    badge: 'GIFT EDIT',
    productType: 'Fragrance Gift Set',
    tags: ['fragrance', 'gift-sets', 'layering'],
    optionName: 'Format',
    optionValue: 'Gift Set',
    descriptionHtml:
      '<p>A curated scent pairing gift set built for fragrance discovery and creating a personal scent mood.</p>',
  },
];

const EDITORIAL_BLOG = {
  handle: 'editorial',
  title: 'Editorial',
  templateSuffix: 'editorial',
};

const EDITORIAL_ARTICLES = [
  {
    handle: 'the-beauty-of-play',
    title: 'The Beauty of Play: Expressive Everyday Style',
    tags: ['Runway', 'Beauty Guide', 'Trends'],
    summary:
      'There is no final version of your look. There is only the next idea, the next detail and the next way to make it yours.',
    body: '<p>Beauty notes for curious minds, changing moods and the joy of trying something new. From fashion-week beauty cues to effortless everyday rituals across nails, lenses, lashes and fragrance, explore how playful details turn personal style into self-expression.</p>',
  },
  {
    handle: 'the-art-of-a-look-that-feels-like-you',
    title: 'The Art of a Look That Feels Like You',
    tags: ['Beauty Guide', 'Trends'],
    summary:
      'Beauty is more fun when it starts with your mood. Build a look around one detail you love, experiment with texture and color, and leave room for the unexpected.',
    body: '<p>Forget the rulebook. Start with the mood you want, choose one detail to play with and build a look that feels natural to you. Whether it is a soft-focus French manicure, an airy wispy lash or a signature scent ritual, personal style starts with curiosity.</p>',
  },
  {
    handle: 'how-to-choose-your-nail-shape',
    title: 'Square, Almond or Oval? Find Your Nail Shape',
    tags: ['Trends', 'Beauty Guide'],
    summary:
      'Your nail shape changes the feel of a manicure. Get to know six popular silhouettes, compare their profiles and learn how to choose a shape that suits your style and daily routine.',
    body: '<p>Square brings a clean, structured outline; squoval softens the corners; round stays naturally balanced; oval offers a gentle taper; almond elongates the fingertips; and coffin delivers a bold statement silhouette. Compare product lengths and sizing before choosing your next set.</p>',
  },
  {
    handle: 'beginners-guide-to-colored-contact-lenses',
    title: "A Beginner's Guide to Colored Contact Lenses",
    tags: ['Lens Guide', 'Beauty Guide'],
    summary:
      'Color is only one part of choosing contact lenses. Learn why a professional eye exam, a valid prescription, proper fitting and the exact lens specifications matter before you choose a shade.',
    body: '<p>In the United States, decorative and colored contact lenses require a valid prescription even when they do not correct vision. Always consult a licensed eye-care professional for an eye exam and fitting, and verify the exact lens brand, base curve (B.C.), diameter (DIA) and replacement schedule before wearing.</p>',
  },
  {
    handle: 'natural-wispy-volume-lash-styles',
    title: 'Natural, Wispy or Volume? Find Your Lash Style',
    tags: ['Lash Guide', 'Beauty Guide'],
    summary:
      'Not sure which lash look to try? Compare natural, wispy, volume, cat-eye and cluster styles, then use the product dimensions and application instructions to find your fit.',
    body: '<p>Choose natural lashes for subtle everyday definition, wispy lashes for airy flutter, volume styles for fuller impact, cat-eye silhouettes for outer-corner lift, or clusters to customize your lash line in smaller sections. Always follow the product and adhesive label instructions.</p>',
  },
  {
    handle: 'top-heart-base-fragrance-notes',
    title: 'Top, Heart and Base Notes: How Fragrance Unfolds',
    tags: ['Fragrance Stories', 'Beauty Guide'],
    summary:
      'A fragrance is more than its first impression. Explore the role of top, heart and base notes, and learn how a scent story can develop from the first spray to its later stages.',
    body: '<p>Top notes create the bright opening moments right after application. Heart notes emerge as the opening settles to define the fragrance character. Base notes form the deeper foundation that lingers over time. Check each fragrance page for confirmed notes and full ingredient details.</p>',
  },
  {
    handle: 'fragrance-wardrobe-scent-families',
    title: 'The Fragrance Wardrobe: Choose a Scent for Your Mood',
    tags: ['Fragrance Stories', 'Runway'],
    summary:
      'Floral, musky, woody, citrus, sweet or fresh? Get to know six scent families and explore how different fragrance moods can become part of your everyday rituals.',
    body: '<p>Building a fragrance wardrobe starts with how you want a scent to feel. Explore floral petals, close-to-skin musks, grounded woods, crisp citrus, comforting sweet accords and airy fresh compositions—or experiment carefully with scent layering.</p>',
  },
];

/* ============================================================================
   5. Seeding Workflow Steps
   ============================================================================ */
async function findOnlineStorePublicationId() {
  console.log('\n[1/4] Querying Online Store publication channel...');
  const data = await adminGraphQL('GetPublications', Q_GET_PUBLICATIONS);
  const nodes = data?.publications?.nodes || [];

  const onlineStore = nodes.find((pub) => {
    const title = (pub?.catalog?.title || '').toLowerCase();
    return title === 'online store' || title.includes('online store');
  });

  if (!onlineStore) {
    console.warn('[WARN] Could not locate "Online Store" publication. Available publications:');
    console.warn(JSON.stringify(nodes, null, 2));
    return null;
  }

  console.log(`[OK] Online Store Publication ID: ${onlineStore.id} (${onlineStore.catalog?.title})`);
  return onlineStore.id;
}

async function publishResource(resourceId, publicationId, label) {
  if (!publicationId) return;
  const data = await adminGraphQL('PublishablePublish', M_PUBLISHABLE_PUBLISH, {
    id: resourceId,
    input: [{ publicationId }],
  });
  const payload = data?.publishablePublish;
  if (!logUserErrors(`Publish ${label}`, payload?.userErrors)) {
    console.log(`  -> [PUBLISHED] ${label} to Online Store`);
  }
}

async function seedChannelPages() {
  console.log('\n[2/4] Seeding 4 channel pages (nails, lenses, lashes, fragrance)...');

  for (const spec of CHANNEL_PAGES) {
    const lookup = await adminGraphQL('FindPagesByQuery', Q_FIND_PAGES, {
      query: `handle:${spec.handle}`,
    });
    const existing = (lookup?.pages?.nodes || []).find((p) => p.handle === spec.handle);

    if (existing) {
      const needsTemplate = existing.templateSuffix !== spec.templateSuffix;
      const needsPublish = !existing.isPublished;

      if (!needsTemplate && !needsPublish) {
        console.log(`[SKIPPED] Page /pages/${spec.handle} already exists with template "page.${spec.templateSuffix}"`);
        continue;
      }

      const updData = await adminGraphQL('PageUpdate', M_PAGE_UPDATE, {
        id: existing.id,
        page: {
          title: existing.title || spec.title,
          templateSuffix: spec.templateSuffix,
          isPublished: true,
        },
      });
      const updPayload = updData?.pageUpdate;
      if (logUserErrors(`PageUpdate /pages/${spec.handle}`, updPayload?.userErrors)) {
        // Fallback if template file (e.g. page.lashes.json / page.fragrance.json) isn't in published theme yet
        if (needsPublish) {
          const fallback = await adminGraphQL('PageUpdate', M_PAGE_UPDATE, {
            id: existing.id,
            page: { isPublished: true },
          });
          logUserErrors(`PageUpdate fallback /pages/${spec.handle}`, fallback?.pageUpdate?.userErrors);
        }
        console.log(
          `  -> [HINT] If template "page.${spec.templateSuffix}.json" is not yet published, re-run this script after publishing it.`
        );
      } else {
        console.log(
          `[UPDATED] Page /pages/${spec.handle} (${existing.id}) -> templateSuffix="${updPayload.page.templateSuffix}"`
        );
      }
      continue;
    }

    const createData = await adminGraphQL('PageCreate', M_PAGE_CREATE, {
      page: {
        title: spec.title,
        handle: spec.handle,
        body: spec.body,
        templateSuffix: spec.templateSuffix,
        isPublished: true,
      },
    });
    const createPayload = createData?.pageCreate;

    if (logUserErrors(`PageCreate /pages/${spec.handle}`, createPayload?.userErrors)) {
      // Fallback: create without templateSuffix if template hasn't been built/published yet (e.g., M3-C)
      const fbData = await adminGraphQL('PageCreate', M_PAGE_CREATE, {
        page: {
          title: spec.title,
          handle: spec.handle,
          body: spec.body,
          isPublished: true,
        },
      });
      const fbPayload = fbData?.pageCreate;
      if (!logUserErrors(`PageCreate fallback /pages/${spec.handle}`, fbPayload?.userErrors) && fbPayload?.page) {
        console.log(
          `[CREATED] Page /pages/${spec.handle} (${fbPayload.page.id}) with default template (re-run after publishing page.${spec.templateSuffix}.json to bind suffix)`
        );
      }
    } else if (createPayload?.page) {
      console.log(
        `[CREATED] Page /pages/${spec.handle} (${createPayload.page.id}) -> templateSuffix="${createPayload.page.templateSuffix}"`
      );
    }
  }
}

async function seedCollections(publicationId) {
  console.log('\n[3/4] Seeding 4 category collections...');
  const collectionMap = new Map();

  for (const spec of COLLECTIONS) {
    const lookup = await adminGraphQL('FindCollectionsByQuery', Q_FIND_COLLECTIONS, {
      query: `handle:${spec.handle}`,
    });
    const existing = (lookup?.collections?.nodes || []).find((c) => c.handle === spec.handle);

    if (existing) {
      collectionMap.set(spec.handle, existing.id);
      console.log(`[SKIPPED] Collection /collections/${spec.handle} already exists (${existing.id})`);
      await publishResource(existing.id, publicationId, `Collection ${spec.handle}`);
      continue;
    }

    const createData = await adminGraphQL('CollectionCreate', M_COLLECTION_CREATE, {
      input: {
        title: spec.title,
        handle: spec.handle,
        descriptionHtml: spec.descriptionHtml,
      },
    });
    const payload = createData?.collectionCreate;
    if (logUserErrors(`CollectionCreate ${spec.handle}`, payload?.userErrors)) {
      continue;
    }

    const col = payload?.collection;
    if (col?.id) {
      collectionMap.set(spec.handle, col.id);
      console.log(`[CREATED] Collection /collections/${spec.handle} (${col.id})`);
      await publishResource(col.id, publicationId, `Collection ${spec.handle}`);
    }
  }

  return collectionMap;
}

async function seedProducts(collectionMap, publicationId) {
  console.log('\n[4/4] Seeding 16 representative products (4 per category)...');

  for (const spec of PRODUCTS) {
    const collectionId = collectionMap.get(spec.collectionHandle);
    if (!collectionId) {
      console.error(`[ERROR] Missing collection ID for "${spec.collectionHandle}", skipping ${spec.handle}`);
      continue;
    }

    const lookup = await adminGraphQL('FindProductByHandle', Q_FIND_PRODUCT, {
      handle: spec.handle,
      collectionId,
    });
    const existing = lookup?.productByIdentifier;

    if (existing) {
      console.log(`[SKIPPED] Product "${spec.title}" (/products/${spec.handle}) already exists (${existing.id})`);

      if (!existing.inCollection) {
        const addRes = await adminGraphQL('CollectionAddProductsV2', M_COLLECTION_ADD_PRODUCTS, {
          id: collectionId,
          productIds: [existing.id],
        });
        if (!logUserErrors(`Add ${spec.handle} to ${spec.collectionHandle}`, addRes?.collectionAddProductsV2?.userErrors)) {
          console.log(`  -> [LINKED] Added existing product to collection "${spec.collectionHandle}"`);
        }
      }

      await publishResource(existing.id, publicationId, `Product ${spec.handle}`);
      continue;
    }

    const productInput = {
      title: spec.title,
      handle: spec.handle,
      descriptionHtml: spec.descriptionHtml,
      vendor: 'WANTORI®',
      productType: spec.productType,
      tags: spec.tags,
      status: 'ACTIVE',
      collections: [collectionId],
      productOptions: [
        {
          name: spec.optionName,
          values: [{ name: spec.optionValue }],
        },
      ],
      variants: [
        {
          optionValues: [
            {
              optionName: spec.optionName,
              name: spec.optionValue,
            },
          ],
          price: spec.price,
          inventoryPolicy: 'CONTINUE',
        },
      ],
      metafields: spec.badge
        ? [
            {
              namespace: 'custom',
              key: 'badge_text',
              type: 'single_line_text_field',
              value: spec.badge,
            },
          ]
        : [],
    };

    const setData = await adminGraphQL('ProductSet', M_PRODUCT_SET, {
      input: productInput,
      synchronous: true,
    });
    const payload = setData?.productSet;

    if (logUserErrors(`ProductSet ${spec.handle}`, payload?.userErrors)) {
      continue;
    }

    const created = payload?.product;
    if (created?.id) {
      const firstPrice = created.variants?.nodes?.[0]?.price || spec.price;
      console.log(
        `[CREATED] Product "${created.title}" (/products/${created.handle}) | $${firstPrice} | status=${created.status} | collection=${spec.collectionHandle}`
      );
      await publishResource(created.id, publicationId, `Product ${created.handle}`);
    }
  }
}

async function seedEditorialBlog() {
  console.log('\n[5/5] Seeding Editorial blog (/blogs/editorial) + 7 launch articles...');

  const blogLookup = await adminGraphQL('FindBlogsByQuery', Q_FIND_BLOGS, {
    query: `handle:${EDITORIAL_BLOG.handle}`,
  });
  let blogNode = (blogLookup?.blogs?.nodes || []).find((b) => b.handle === EDITORIAL_BLOG.handle);

  if (blogNode) {
    if (blogNode.templateSuffix !== EDITORIAL_BLOG.templateSuffix) {
      const upd = await adminGraphQL('BlogUpdate', M_BLOG_UPDATE, {
        id: blogNode.id,
        blog: {
          title: blogNode.title || EDITORIAL_BLOG.title,
          templateSuffix: EDITORIAL_BLOG.templateSuffix,
        },
      });
      if (logUserErrors('BlogUpdate /blogs/editorial', upd?.blogUpdate?.userErrors)) {
        console.log('  -> [HINT] Publish templates/blog.editorial.json first, then re-run to bind templateSuffix.');
      } else {
        blogNode = upd.blogUpdate.blog;
        console.log(`[UPDATED] Blog /blogs/${blogNode.handle} -> templateSuffix="${blogNode.templateSuffix}"`);
      }
    } else {
      console.log(`[SKIPPED] Blog /blogs/${blogNode.handle} already exists (${blogNode.id}) with template "blog.${blogNode.templateSuffix}"`);
    }
  } else {
    const createRes = await adminGraphQL('BlogCreate', M_BLOG_CREATE, {
      blog: {
        title: EDITORIAL_BLOG.title,
        handle: EDITORIAL_BLOG.handle,
        templateSuffix: EDITORIAL_BLOG.templateSuffix,
      },
    });
    if (logUserErrors('BlogCreate /blogs/editorial', createRes?.blogCreate?.userErrors)) {
      const fbRes = await adminGraphQL('BlogCreate', M_BLOG_CREATE, {
        blog: {
          title: EDITORIAL_BLOG.title,
          handle: EDITORIAL_BLOG.handle,
        },
      });
      if (!logUserErrors('BlogCreate fallback /blogs/editorial', fbRes?.blogCreate?.userErrors)) {
        blogNode = fbRes?.blogCreate?.blog;
        console.log(
          `[CREATED] Blog /blogs/${blogNode.handle} (${blogNode.id}) with default template (re-run after publishing blog.editorial.json to bind suffix)`
        );
      }
    } else {
      blogNode = createRes?.blogCreate?.blog;
      console.log(`[CREATED] Blog /blogs/${blogNode.handle} (${blogNode.id}) -> templateSuffix="${blogNode.templateSuffix}"`);
    }
  }

  if (!blogNode?.id) {
    console.error('[ERROR] Could not resolve editorial blog ID; skipping articles.');
    return;
  }

  for (const spec of EDITORIAL_ARTICLES) {
    const artLookup = await adminGraphQL('FindArticlesByQuery', Q_FIND_ARTICLES, {
      query: `blog_id:${blogNode.id.split('/').pop()}`,
    });
    const existing = (artLookup?.articles?.nodes || []).find((a) => a.handle === spec.handle);

    if (existing) {
      console.log(`[SKIPPED] Article "${spec.title}" (/blogs/editorial/${spec.handle}) already exists (${existing.id})`);
      continue;
    }

    const createArt = await adminGraphQL('ArticleCreate', M_ARTICLE_CREATE, {
      article: {
        blogId: blogNode.id,
        title: spec.title,
        handle: spec.handle,
        author: { name: 'WANTORI Editorial' },
        summary: spec.summary,
        body: spec.body,
        tags: spec.tags,
        isPublished: true,
      },
    });
    const payload = createArt?.articleCreate;
    if (!logUserErrors(`ArticleCreate ${spec.handle}`, payload?.userErrors) && payload?.article) {
      console.log(`[CREATED] Article "${payload.article.title}" (/blogs/editorial/${payload.article.handle})`);
    }
  }
}

async function main() {
  console.log('====================================================================');
  console.log(`WANTORI® Store Seeder — Target: ${STORE_DOMAIN} (API ${API_VERSION})`);
  console.log('====================================================================');

  const publicationId = await findOnlineStorePublicationId();
  await seedChannelPages();
  const collectionMap = await seedCollections(publicationId);
  await seedProducts(collectionMap, publicationId);
  await seedEditorialBlog();

  console.log('\n====================================================================');
  console.log('Seeding finished. Safe to re-run anytime (idempotent by handle).');
  console.log('====================================================================');
}

main().catch((err) => {
  console.error('\n[FATAL]', err?.message || err);
  process.exit(1);
});
