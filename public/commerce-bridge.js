/* Thin commerce wiring — does not change chapter/3D design.
   Talks to Next.js commerce API (default http://localhost:3000). */
import { API_BASE } from './config.js';

const CART_KEY = 'bmc-cart';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function loadCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
}
function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  renderCart();
}
function inr(paise) {
  return `₹${(Number(paise) / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

let catalog = new Map(); // productId -> API product

async function fetchCatalog() {
  try {
    const r = await fetch(`${API_BASE}/api/products`);
    if (!r.ok) return;
    const data = await r.json();
    catalog = new Map((data.products || []).map((p) => [p.id, p]));
    window.BMC_COMMERCE = { catalog, api: API_BASE, refresh: fetchCatalog };
    enhanceBuyableUI();
    renderCart();
  } catch (e) {
    console.warn('[bmc-commerce] API offline — site still works in coming-soon mode', e);
  }
}

function cartCount(items = loadCart()) {
  return items.reduce((n, i) => n + i.qty, 0);
}

function renderCart() {
  const items = loadCart();
  const countEl = $('#cartCount');
  if (countEl) countEl.textContent = String(cartCount(items));
  const sheet = $('#cart .sheet');
  if (!sheet) return;

  if (!items.length) {
    sheet.innerHTML = `<header><h2 id="carth">Your cart</h2><button class="ibtn" data-close aria-label="Close cart"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="empty"><p class="mono">0 items</p><p>Your cart is empty.</p><a class="btn btn-signal" href="#drops" data-close>Browse the drop</a></div>`;
    return;
  }

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  sheet.innerHTML = `<header><h2 id="carth">Your cart</h2><button class="ibtn" data-close aria-label="Close cart"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <ul class="cart-list" style="list-style:none;display:flex;flex-direction:column;gap:14px;padding:8px 4px 20px;overflow:auto;flex:1">
      ${items.map((i) => {
        const vid = escapeAttr(i.variantId);
        const img = safeUrl(i.image);
        return `<li style="display:flex;gap:12px;align-items:center">
        ${img ? `<img src="${escapeAttr(img)}" alt="" width="56" height="56" style="object-fit:cover;border-radius:2px">` : ''}
        <div style="flex:1;min-width:0"><b style="display:block;font-size:14px">${escapeHtml(i.name)}</b>
        <span class="mono" style="opacity:.7;font-size:11px">${escapeHtml(i.colour)} / ${escapeHtml(i.size)}</span>
        <div style="margin-top:6px;display:flex;gap:8px;align-items:center">
          <button type="button" data-cart-dec="${vid}" aria-label="Decrease" style="width:28px;height:28px;border:1px solid rgba(244,240,230,.25)">−</button>
          <span>${Number(i.qty) || 0}</span>
          <button type="button" data-cart-inc="${vid}" aria-label="Increase" style="width:28px;height:28px;border:1px solid rgba(244,240,230,.25)">+</button>
          <button type="button" data-cart-rm="${vid}" style="margin-left:auto;font-size:12px;opacity:.75">Remove</button>
        </div></div>
        <span style="font-size:14px">${inr(i.price * i.qty)}</span>
      </li>`;
      }).join('')}
    </ul>
    <div style="border-top:1px solid rgba(244,240,230,.12);padding:16px 4px 8px">
      <p style="display:flex;justify-content:space-between;margin-bottom:12px"><span class="mono">Total</span><strong>${inr(total)}</strong></p>
      <a class="btn btn-signal" style="width:100%;text-align:center" href="${API_BASE}/checkout">Checkout</a>
    </div>`;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/`/g, '&#96;');
}
function safeUrl(u) {
  const s = String(u || '');
  if (!s) return '';
  if (/^(https?:|\/|data:image\/)/i.test(s) && !/javascript:/i.test(s)) return s;
  return '';
}

function addToCart({ variantId, productId, name, colour, size, price, image }) {
  const items = loadCart();
  const existing = items.find((i) => i.variantId === variantId);
  if (existing) existing.qty += 1;
  else items.push({ variantId, productId, name, colour, size, price, image, qty: 1 });
  saveCart(items);
  const drawer = $('#cart');
  if (drawer) {
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function pickBuyVariant(product, colourName, size) {
  const variants = product.variants || [];
  const match = variants.find((v) => v.name === colourName && (!size || v.size === size) && v.price > 0 && v.stock > 0)
    || variants.find((v) => v.price > 0 && v.stock > 0)
    || variants[0];
  return match;
}

function enhanceBuyableUI() {
  // Quick view: inject Add to cart when product is available in API
  const qv = $('#qv');
  if (qv && !$('#qvBuy')) {
    const form = $('#qvForm');
    const buy = document.createElement('div');
    buy.id = 'qvBuy';
    buy.hidden = true;
    buy.innerHTML = `<p class="price" id="qvPrice"></p>
      <label class="sr-only" for="qvSize">Size</label>
      <select id="qvSize" style="width:100%;margin:10px 0;padding:10px;background:transparent;border:1px solid rgba(16,22,18,.2);color:inherit"></select>
      <button type="button" class="btn btn-signal" id="qvAdd" style="width:100%">Add to cart</button>`;
    form?.parentNode?.insertBefore(buy, form);
  }

  // Liquid Metal hero notify → also show add when available
  const notifyBtn = $('#notifyBtn');
  if (notifyBtn && !$('#heroAdd')) {
    const heroAdd = document.createElement('button');
    heroAdd.type = 'button';
    heroAdd.className = 'btn btn-signal';
    heroAdd.id = 'heroAdd';
    heroAdd.hidden = true;
    heroAdd.textContent = 'Add to cart';
    notifyBtn.parentNode?.insertBefore(heroAdd, notifyBtn);
    heroAdd.addEventListener('click', () => {
      const p = catalog.get('liquid-metal-tee');
      if (!p) return;
      const colour = $('#cwName')?.textContent || 'Chrome Black';
      const v = pickBuyVariant(p, colour, 'M');
      if (!v || !v.price) return;
      addToCart({
        variantId: v.id,
        productId: p.id,
        name: p.name,
        colour: v.name,
        size: v.size || 'M',
        price: v.price,
        image: v.image || p.frontImage,
      });
    });
  }

  syncProductStatus();
}

function syncProductStatus() {
  const lm = catalog.get('liquid-metal-tee');
  const heroAdd = $('#heroAdd');
  const notifyBtn = $('#notifyBtn');
  const priceEl = document.querySelector('#liquid-metal .price');
  if (lm && lm.status === 'available') {
    const v = pickBuyVariant(lm, 'Chrome Black', 'M');
    if (heroAdd) heroAdd.hidden = false;
    if (notifyBtn) notifyBtn.hidden = true;
    if (priceEl && v?.price) {
      priceEl.innerHTML = `${inr(v.price)}<small>Inclusive of taxes. Shipping calculated at checkout.</small>`;
    }
    const soon = document.querySelector('#liquid-metal .badge.soon');
    if (soon) soon.textContent = 'Available';
  }

  // Shop card meta: show price when available
  $$('#dropsGrid .card, #carryRail .card').forEach((card) => {
    const qvBtn = card.querySelector('[data-qv]');
    if (!qvBtn) return;
    const p = catalog.get(qvBtn.dataset.qv);
    const meta = card.querySelector('.meta .soon');
    if (!p || !meta) return;
    if (p.status === 'available') {
      const v = (p.variants || []).find((x) => x.price > 0);
      meta.textContent = v ? inr(v.price) : 'Available';
      meta.classList.remove('soon');
    }
  });
}

// Patch openQV if sections defined it — listen on dialog show
const _origShow = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function (...args) {
  const result = _origShow.apply(this, args);
  if (this.id === 'qv') queueMicrotask(() => hydrateQuickView());
  return result;
};

function hydrateQuickView() {
  const name = $('#qvName')?.textContent;
  if (!name) return;
  const product = [...catalog.values()].find((p) => p.name === name);
  const buy = $('#qvBuy');
  const form = $('#qvForm');
  if (!buy || !product) return;

  if (product.status === 'available') {
    const sizes = [...new Set((product.variants || []).filter((v) => v.price > 0).map((v) => v.size || 'One Size'))];
    const sizeSel = $('#qvSize');
    if (sizeSel) {
      sizeSel.innerHTML = sizes.map((s) => `<option value="${escapeAttr(s)}">${escapeHtml(s)}</option>`).join('');
      sizeSel.hidden = sizes.length <= 1;
    }
    const colour = $('#qvSwName')?.textContent || product.variants?.[0]?.name;
    const v = pickBuyVariant(product, colour, sizeSel?.value);
    $('#qvPrice').textContent = v?.price ? inr(v.price) : 'Price TBA';
    buy.hidden = false;
    if (form) form.hidden = true;
    const status = $('#qvStatus');
    if (status) status.textContent = 'Available';
    buy.dataset.productId = product.id;
  } else {
    buy.hidden = true;
    if (form) form.hidden = false;
  }
}

document.addEventListener('click', (e) => {
  const t = e.target;
  if (!(t instanceof Element)) return;

  const add = t.closest('#qvAdd');
  if (add) {
    const productId = $('#qvBuy')?.dataset.productId;
    const product = catalog.get(productId);
    if (!product) return;
    const colour = $('#qvSwName')?.textContent || product.variants?.[0]?.name;
    const size = $('#qvSize')?.value || 'M';
    const v = pickBuyVariant(product, colour, size);
    if (!v?.price) return;
    addToCart({
      variantId: v.id,
      productId: product.id,
      name: product.name,
      colour: v.name,
      size: v.size || size,
      price: v.price,
      image: v.image || product.frontImage,
    });
    return;
  }

  const inc = t.closest('[data-cart-inc]');
  if (inc) {
    const items = loadCart();
    const row = items.find((i) => i.variantId === inc.getAttribute('data-cart-inc'));
    if (row) row.qty += 1;
    saveCart(items);
    return;
  }
  const dec = t.closest('[data-cart-dec]');
  if (dec) {
    let items = loadCart();
    const id = dec.getAttribute('data-cart-dec');
    items = items.map((i) => (i.variantId === id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0);
    saveCart(items);
    return;
  }
  const rm = t.closest('[data-cart-rm]');
  if (rm) {
    saveCart(loadCart().filter((i) => i.variantId !== rm.getAttribute('data-cart-rm')));
  }
});

// Enable account / search buttons → commerce routes (no design change)
function wireUtilButton(matchLabel, onClick, title) {
  const btn = [...document.querySelectorAll('.util .ibtn')].find((el) =>
    (el.getAttribute('aria-label') || '').toLowerCase().startsWith(matchLabel)
  );
  if (!btn || btn.dataset.bmcWired) return;
  btn.dataset.bmcWired = '1';
  btn.removeAttribute('aria-disabled');
  if (title) {
    btn.title = title;
    btn.setAttribute('aria-label', title);
  }
  btn.addEventListener('click', onClick);
}

wireUtilButton('account', () => { window.location.href = `${API_BASE}/login`; }, 'Account');
wireUtilButton('search', () => { document.querySelector('#drops')?.scrollIntoView({ behavior: 'smooth' }); }, 'Search products');

// Point footer help links at the live commerce origin
document.querySelectorAll('[data-bmc-link]').forEach((a) => {
  const path = a.getAttribute('data-bmc-link');
  if (path) a.setAttribute('href', `${API_BASE}/${path}`);
});

fetchCatalog();
renderCart();
