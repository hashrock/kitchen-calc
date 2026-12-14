import { recipes, formatGrams, parseGrams, amountOf, baseFromItem } from './recipes.js';

const app = document.getElementById('app');
const BOOK_URL = 'https://read.amazon.co.jp/?asin=B0BTY4DSH3';
const bookLink = (label) => h('a', { href: BOOK_URL, class: 'book-link', target: '_blank', rel: 'noopener' }, label);

const storeKey = (id) => `kitchen-calc:base:${id}`;

function loadBase(r) {
  const v = parseFloat(localStorage.getItem(storeKey(r.id)));
  return v > 0 ? v : r.defaultBase;
}

function saveBase(r, base) {
  localStorage.setItem(storeKey(r.id), String(base));
}

const show = (...nodes) => app.replaceChildren(...nodes.flat().filter((c) => c != null && c !== false));

const h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
};

// ---- 一覧 ----

function renderList() {
  document.title = 'ミニマルレシピ計算';
  show(
    h('header', { class: 'top' }, h('h1', {}, 'ミニマルレシピ計算')),
    h('ul', { class: 'recipe-list' },
      recipes.map((r) =>
        h('li', {},
          h('a', { href: `#/${r.id}` },
            h('span', { class: 'title' }, r.title),
            r.page && h('span', { class: 'page' }, r.page),
          ),
        ),
      ),
    ),
    h('p', { class: 'book' }, bookLink('Kindle で本を開く')),
  );
}

// ---- レシピ ----

function renderRecipe(r) {
  document.title = r.title;
  let base = loadBase(r);
  const inputs = []; // { item, el }
  const ranges = []; // { item, el }

  const scaleEl = h('span', { class: 'scale' });
  const servingsEl = h('span', { class: 'servings-value' });

  function update(from) {
    for (const { item, el } of inputs) {
      if (el !== from) el.value = formatGrams(amountOf(item, base));
    }
    for (const { item, el } of ranges) {
      const [lo, hi] = amountOf(item, base);
      el.textContent = `${formatGrams(lo)}〜${formatGrams(hi)}`;
    }
    const scale = base / r.defaultBase;
    scaleEl.textContent = Math.abs(scale - 1) < 0.005 ? '本の分量' : `本の分量 ×${formatGrams(scale)}`;
    if (r.servingsPer) servingsEl.textContent = formatGrams(base / r.servingsPer);
    saveBase(r, base);
  }

  function setBase(b, from) {
    base = b;
    update(from);
  }

  function row(item) {
    let amount;
    if (item.ratio != null) {
      const el = h('input', {
        type: 'text',
        inputmode: 'decimal',
        enterkeyhint: 'done',
        autocomplete: 'off',
        'aria-label': `${item.name}（g）`,
        class: 'amount-input',
        oninput: () => {
          const v = parseGrams(el.value);
          if (v != null) setBase(baseFromItem(item, v), el);
        },
        onfocus: () => el.select(),
        onblur: () => update(),
        onkeydown: (e) => { if (e.key === 'Enter') el.blur(); },
      });
      inputs.push({ item, el });
      amount = h('label', { class: 'amount' },
        item.approx && h('span', { class: 'pre' }, '約'),
        el,
        h('span', { class: 'unit' }, 'g'),
        item.suffix && h('span', { class: 'post' }, item.suffix),
      );
    } else if (item.range) {
      const el = h('span', { class: 'range-value' });
      ranges.push({ item, el });
      amount = h('span', { class: 'amount static' }, el, h('span', { class: 'unit' }, 'g'));
    } else {
      amount = h('span', { class: 'amount static text' }, item.text);
    }

    return h('li', { class: `item${item.ratio === 1 ? ' is-base' : ''}` },
      h('div', { class: 'name' },
        h('span', { class: 'name-main' }, item.name),
        item.prep && h('span', { class: 'prep' }, item.prep),
        item.note && h('span', { class: 'note' }, item.note),
      ),
      amount,
    );
  }

  // グループ（A・B・C）ごとにまとめる
  const groups = [];
  for (const item of r.items) {
    const last = groups.at(-1);
    if (last && last.name === (item.group ?? null)) last.items.push(item);
    else groups.push({ name: item.group ?? null, items: [item] });
  }

  const servings = r.servingsPer && h('div', { class: 'servings' },
    h('button', {
      type: 'button', class: 'step', 'aria-label': '1人前へらす',
      onclick: () => setBase(Math.max(1, Math.round(base / r.servingsPer) - 1) * r.servingsPer),
    }, '−'),
    h('span', { class: 'servings-label' }, servingsEl, ' 人前'),
    h('button', {
      type: 'button', class: 'step', 'aria-label': '1人前ふやす',
      onclick: () => setBase((Math.round(base / r.servingsPer) + 1) * r.servingsPer),
    }, '+'),
  );

  show(
    h('header', { class: 'top' },
      h('a', { href: '#/', class: 'back', 'aria-label': '一覧へ' }, '‹'),
      h('h1', {}, r.title, r.page && h('span', { class: 'page' }, r.page)),
    ),
    r.lead && h('p', { class: 'lead' }, r.lead),
    h('p', { class: 'book' }, bookLink(r.page ? `Kindle で本を開く（${r.page}）` : 'Kindle で本を開く')),
    h('p', { class: 'hint' }, 'どの分量を書きかえても、ほかの材料が計算し直されます。'),
    servings,
    groups.map((g) =>
      h('section', { class: 'group' },
        g.name && h('h2', { class: 'group-name' }, g.name),
        h('ul', { class: 'items' }, g.items.map(row)),
      ),
    ),
    h('footer', { class: 'tools' },
      scaleEl,
      h('button', { type: 'button', class: 'reset', onclick: () => setBase(r.defaultBase) }, '本の分量に戻す'),
      wakeLockToggle(),
    ),
  );
  update();
}

// ---- 画面をつけたままにする ----

let wakeLock = null;
let wantWake = false;

async function acquireWake() {
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch {
    wakeLock = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (wantWake && document.visibilityState === 'visible' && !wakeLock) acquireWake();
});

function wakeLockToggle() {
  if (!('wakeLock' in navigator)) return null;
  const box = h('input', {
    type: 'checkbox',
    checked: wantWake,
    onchange: async () => {
      wantWake = box.checked;
      if (wantWake) await acquireWake();
      else { await wakeLock?.release(); wakeLock = null; }
    },
  });
  return h('label', { class: 'wake' }, box, '画面を消さない');
}

// ---- ルーティング ----

function route() {
  const id = location.hash.replace(/^#\/?/, '');
  const r = recipes.find((x) => x.id === id);
  if (r) renderRecipe(r);
  else renderList();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
