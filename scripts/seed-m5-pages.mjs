#!/usr/bin/env node
/**
 * WANTORI® M5-A Auxiliary Pages Seeder (Zero-Dependency, Strict Isolation, Idempotent)
 *
 * Strictly manages ONLY the 5 M5-A Online Store pages via Shopify Admin GraphQL API (2026-01):
 *   1. about        -> "Our Story"    (templateSuffix: "about")
 *   2. faq          -> "FAQs"         (templateSuffix: "faq")
 *   3. contact      -> "Contact Us"   (templateSuffix: "contact", updates existing page)
 *   4. track-order  -> "Track Order"  (templateSuffix: "" -> default page.json)
 *   5. member-perks -> "Member Perks" (templateSuffix: "" -> default page.json)
 *
 * Never touches products, collections, blogs, or articles.
 *
 * Usage:
 *   node scripts/seed-m5-pages.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

/* ============================================================================
   1. Zero-Dependency Windows-Safe .env Loader (No credentials printed)
   ============================================================================ */
function loadDotEnv(envPath) {
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;

  const raw = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1).trim();
    }

    if (key) vars[key] = value;
  }
  return vars;
}

const dotEnv = loadDotEnv(path.join(ROOT_DIR, '.env'));

const RAW_DOMAIN = (process.env.SHOPIFY_STORE_DOMAIN || dotEnv.SHOPIFY_STORE_DOMAIN || '').trim();
const STORE_DOMAIN = RAW_DOMAIN.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
const ADMIN_TOKEN = (process.env.SHOPIFY_ADMIN_TOKEN || dotEnv.SHOPIFY_ADMIN_TOKEN || '').trim();
const API_VERSION = (process.env.SHOPIFY_API_VERSION || dotEnv.SHOPIFY_API_VERSION || '2026-01').trim();

if (!STORE_DOMAIN || !ADMIN_TOKEN) {
  console.error('[ERROR] Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_ADMIN_TOKEN in root .env');
  process.exit(1);
}

const GRAPHQL_ENDPOINT = `https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`;

/* ============================================================================
   2. Admin GraphQL Helper with Explicit Scope / Permission Guard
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
    throw new Error(`[${operationName}] HTTP ${res.status} non-JSON response: ${text.slice(0, 300)}`);
  }

  if (Array.isArray(json.errors) && json.errors.length > 0) {
    const accessErr = json.errors.find(
      (e) =>
        e?.extensions?.code === 'ACCESS_DENIED' ||
        /access denied|scope|permission/i.test(e?.message || '')
    );
    if (accessErr) {
      console.error(`[PERMISSION_ERROR] ${operationName} denied by Shopify Admin API:`);
      console.error(`  Message: ${accessErr.message}`);
      if (accessErr.extensions?.requiredAccess) {
        console.error(`  Required Scope: ${accessErr.extensions.requiredAccess}`);
      }
      process.exit(2);
    }
    throw new Error(`[${operationName}] GraphQL errors:\n${JSON.stringify(json.errors, null, 2)}`);
  }

  if (!res.ok) {
    throw new Error(`[${operationName}] HTTP ${res.status}: ${JSON.stringify(json, null, 2)}`);
  }

  return json.data;
}

/* ============================================================================
   3. GraphQL Operations (Pages Only)
   ============================================================================ */
const Q_LIST_PAGES = `
  query ListStorePages($cursor: String) {
    pages(first: 100, after: $cursor) {
      nodes {
        id
        handle
        title
        templateSuffix
        isPublished
      }
      pageInfo {
        hasNextPage
        endCursor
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

/* ============================================================================
   4. Target 5 M5-A Pages Specification
   ============================================================================ */
const M5_PAGES = [
  {
    handle: 'about',
    title: 'Our Story',
    templateSuffix: 'about',
    body: '<p>WANTORI is your everyday beauty playground for expressive press-on nails, colored contact lenses, false eyelashes and curated Eau de Parfum. A Little Play, Every Day.</p>',
  },
  {
    handle: 'faq',
    title: 'FAQs',
    templateSuffix: 'faq',
    body: '<p>Find clear answers to common questions about WANTORI orders, shipping, press-on nails, colored contact lenses, lashes, fragrance and returns.</p>',
  },
  {
    handle: 'contact',
    title: 'Contact Us',
    templateSuffix: 'contact',
    body: '<p>Questions about an order, sizing or product details? Reach out to the WANTORI customer care team anytime.</p>',
  },
  {
    handle: 'track-order',
    title: 'Track Order',
    templateSuffix: '',
    body: [
      '<h2>How to Track Your WANTORI Order</h2>',
      '<p>As soon as your order leaves our studio, we send a shipping confirmation email containing your tracking number and direct carrier link. Click the link inside your confirmation email for the latest delivery scans and estimated arrival date.</p>',
      '<h3>Processing &amp; Dispatch Window</h3>',
      '<ul>',
      '  <li><strong>Order Processing:</strong> Standard orders are typically packed and dispatched within <strong>1–2 business days</strong> (Monday through Friday, excluding public holidays).</li>',
      '  <li><strong>Carrier Updates:</strong> Please allow up to 24 hours after receiving your dispatch email for the carrier to post the first tracking scan.</li>',
      '  <li><strong>Multiple Items:</strong> Orders containing curated sets or specialty items may occasionally arrive in separate parcels, each with its own tracking number.</li>',
      '</ul>',
      '<blockquote>Tip: If you do not see your shipping confirmation email in your inbox, check your spam or promotions folder for messages from WANTORI.</blockquote>',
      '<h3>Need a Hand with Your Delivery?</h3>',
      '<p>Have a question about an in-transit parcel or need to update an order note? Visit our <a href="/pages/faq">FAQs</a> for quick shipping answers or send our team your order number on the <a href="/pages/contact">Contact Us</a> page and we will gladly look into it for you.</p>',
    ].join('\n'),
  },
  {
    handle: 'member-perks',
    title: 'Member Perks',
    templateSuffix: '',
    body: [
      '<h2>A Little Extra Play, On Us</h2>',
      '<p>At WANTORI, getting ready should feel like your favorite daily ritual. Join our community to unlock thoughtful perks designed for every new nail set, lash edit and fragrance mood.</p>',
      '<h3>Your Everyday Benefits</h3>',
      '<ul>',
      '  <li><strong>10% OFF Your First Order:</strong> New to the beauty playground? Enjoy 10% off your first qualifying WANTORI purchase at checkout.</li>',
      '  <li><strong>Free Shipping Over $49:</strong> Qualifying orders over $49 automatically unlock complimentary shipping — track your progress live inside your bag.</li>',
      '  <li><strong>First Looks &amp; Fresh Edits:</strong> Subscribers receive early access to limited nail drops, seasonal scent edits and styling notes straight from The WANTORI Edit.</li>',
      '  <li><strong>Easy 30-Day Returns:</strong> Shop with confidence knowing eligible items are backed by our straightforward 30-day return window.</li>',
      '</ul>',
      '<blockquote>No rigid rules — just fresh beauty essentials, early previews and little rewards every time you switch up your look.</blockquote>',
      '<h3>Ready to Play?</h3>',
      '<p>Start building your next look right now. <a href="/collections/all">Shop all WANTORI best sellers →</a> or join our newsletter below for first dibs on what is coming next.</p>',
    ].join('\n'),
  },
];

/* ============================================================================
   5. Execution Flow
   ============================================================================ */
async function fetchAllExistingPages() {
  const byHandle = new Map();
  let cursor = null;

  while (true) {
    const data = await adminGraphQL('ListStorePages', Q_LIST_PAGES, { cursor });
    const conn = data?.pages;
    for (const node of conn?.nodes || []) {
      byHandle.set(node.handle, node);
    }
    if (!conn?.pageInfo?.hasNextPage) break;
    cursor = conn.pageInfo.endCursor;
  }

  return byHandle;
}

async function run() {
  console.log(`Target store: ${STORE_DOMAIN} (API ${API_VERSION})`);
  console.log('Scanning existing Online Store pages...');

  const existingByHandle = await fetchAllExistingPages();
  console.log(`Found ${existingByHandle.size} existing page(s) in store.\n`);

  const results = [];

  for (const spec of M5_PAGES) {
    const existing = existingByHandle.get(spec.handle);
    const desiredSuffix = spec.templateSuffix || '';

    if (existing) {
      const updateInput = {
        title: spec.title,
        templateSuffix: desiredSuffix,
        isPublished: true,
      };
      // Only set body on track-order/member-perks or if existing body is empty
      if (spec.handle === 'track-order' || spec.handle === 'member-perks') {
        updateInput.body = spec.body;
      }

      const data = await adminGraphQL('PageUpdate', M_PAGE_UPDATE, {
        id: existing.id,
        page: updateInput,
      });
      const payload = data?.pageUpdate;
      if (payload?.userErrors?.length) {
        console.error(`[ERROR] pageUpdate failed for /pages/${spec.handle}:`);
        console.error(JSON.stringify(payload.userErrors, null, 2));
        process.exit(1);
      }

      const p = payload.page;
      results.push({
        action: 'updated',
        id: p.id,
        handle: p.handle,
        title: p.title,
        templateSuffix: p.templateSuffix ?? '',
        isPublished: p.isPublished,
      });
    } else {
      const createInput = {
        handle: spec.handle,
        title: spec.title,
        body: spec.body,
        isPublished: true,
      };
      if (desiredSuffix !== '') {
        createInput.templateSuffix = desiredSuffix;
      }

      const data = await adminGraphQL('PageCreate', M_PAGE_CREATE, {
        page: createInput,
      });
      const payload = data?.pageCreate;
      if (payload?.userErrors?.length) {
        console.error(`[ERROR] pageCreate failed for /pages/${spec.handle}:`);
        console.error(JSON.stringify(payload.userErrors, null, 2));
        process.exit(1);
      }

      const p = payload.page;
      results.push({
        action: 'created',
        id: p.id,
        handle: p.handle,
        title: p.title,
        templateSuffix: p.templateSuffix ?? '',
        isPublished: p.isPublished,
      });
    }
  }

  console.log('=== M5-A Page Sync Summary ===');
  for (const r of results) {
    const tpl = r.templateSuffix ? `page.${r.templateSuffix}.json` : 'page.json (default)';
    console.log(
      `[${r.action.toUpperCase()}] /pages/${r.handle} | id=${r.id} | title="${r.title}" | templateSuffix="${r.templateSuffix}" (${tpl}) | published=${r.isPublished}`
    );
  }
}

run().catch((err) => {
  console.error('[FATAL]', err.message || err);
  process.exit(1);
});
