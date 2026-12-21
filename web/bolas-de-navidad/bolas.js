/* Bolas de Navidad · catálogo
   La lista sale de Notion (tabla «Bolas»): número, estado, precio, tamaño y foto.
   Estados (los cambia Laura en Notion): Disponible, Reservada y Vendida.
   «Comprar» abre un email a Laura; no cambia nada en Notion.
   Las bolas con foto en la web usan la de aquí (más ligera); las nuevas, la de Notion. */

const IMG = '/assets/bolas-de-navidad/';
const FOTOS = {
  'Bola 2': ['bola-2', 'bola-2-b'],
  'Bola 3': ['bola-3'],
  'Bola 4': ['bola-4', 'bola-4-b'],
  'Bola 5': ['bola-5', 'bola-5-b'],
  'Bola 6': ['bola-6', 'bola-6-b'],
  'Bola 7': ['bola-7', 'bola-7-b'],
  'Bola 8': ['bola-8'],
  'Bola 10': ['bola-10'],
  'Bola 11': ['bola-11', 'bola-11-b'],
  'Bola 12': ['bola-12'],
  'Bola 13': ['bola-13', 'bola-13-b'],
  'Bola 14': ['bola-14', 'bola-14-b'],
  'Bola 15': ['bola-15', 'bola-15-b'],
  'Bola 16': ['bola-16', 'bola-16-b', 'bola-16-c'],
  'Bola 17': ['bola-17', 'bola-17-b'],
  'Bola 18': ['bola-18', 'bola-18-b', 'bola-18-c'],
};
// Si Notion no responde, se muestra esto
let BOLAS = [
  { t: 'Bola 2', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 3', p: 47, tamano: 'Redonda · 8 × 8 cm', estado: 'reservada' },
  { t: 'Bola 4', p: 52, tamano: 'Redonda · 9 × 9 cm', estado: 'reservada' },
  { t: 'Bola 5', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'disponible' },
  { t: 'Bola 6', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'vendida' },
  { t: 'Bola 7', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 8', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'vendida' },
  { t: 'Bola 10', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'vendida' },
  { t: 'Bola 11', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 12', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'vendida' },
  { t: 'Bola 13', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'disponible' },
  { t: 'Bola 14', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'vendida' },
  { t: 'Bola 15', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'disponible' },
  { t: 'Bola 16', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'disponible' },
  { t: 'Bola 17', p: 52, tamano: 'Redonda · 9 × 9 cm', estado: 'disponible' },
  { t: 'Bola 18', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'disponible' },
];

const STATUS_LABEL = { disponible: 'Disponible', reservada: 'Reservada', vendida: 'Vendida' };
const ESTADO = { Disponible: 'disponible', Reservada: 'reservada', Vendida: 'vendida' };
const estado = e => ESTADO[e] || 'disponible';
const EMAIL = 'hola@lauravelasco.me';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const price = o => (o.p ? o.p.toLocaleString('es-ES') + ' €' : 'Precio a consultar');
const fotos = o => (FOTOS[o.t] ? FOTOS[o.t].map(s => IMG + s + '.jpg') : o.fotos || []);

function mailtoCompra(o) {
  const subject = `Quiero comprar la ${o.t} · Bolas de Navidad`;
  const body = [
    `Hola Laura, me gustaría comprar la ${o.t} (${price(o)}${o.tamano ? ', ' + o.tamano : ''}).`,
    '',
    'Nombre:',
    'Teléfono:',
    'Ciudad (para el envío o la recogida):',
  ].join('\n');
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function card(o) {
  const st = STATUS_LABEL[o.estado] ? o.estado : 'disponible';
  const imgs = fotos(o);
  const thumbs = imgs.length > 1
    ? `<div class="lqe-thumbs">${imgs.map((src, k) =>
        `<button type="button" class="${k ? '' : 'active'}" data-src="${esc(src)}" aria-label="Foto ${k + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}</div>`
    : '';
  const media = imgs.length ? `<img src="${esc(imgs[0])}" alt="${esc(o.t)}, bola de Navidad de Laura Velasco" loading="lazy">` : '';
  const meta = o.tamano ? `<p class="lqe-meta">${esc(o.tamano)}</p>` : '';
  const action = st === 'disponible'
    ? `<a class="btn lqe-reserve" href="${esc(mailtoCompra(o))}" data-t="${esc(o.t)}">Comprar</a>`
    : '';
  return `
    <article class="lqe-card is-${st}">
      <div class="lqe-media">${media}</div>
      ${thumbs}
      <div class="lqe-card-body">
        <div class="lqe-card-head">
          <h3 class="lqe-card-title">${esc(o.t)}</h3>
          <span class="lqe-price">${st === 'vendida' ? '' : price(o)}</span>
        </div>
        ${meta}
        <div class="lqe-card-foot">
          <span class="lqe-status lqe-status--${st}">${STATUS_LABEL[st]}</span>
          ${action}
        </div>
      </div>
    </article>`;
}

// Primero las disponibles, después reservadas y vendidas
const RANK = { disponible: 0, reservada: 1, vendida: 2 };
function render() {
  const grid = document.querySelector('[data-group="bolas"]');
  const order = [...BOLAS].sort((a, b) => (RANK[a.estado] || 0) - (RANK[b.estado] || 0));
  grid.innerHTML = order.map(card).join('');
}
render();

fetch('/api/obras?c=bolas')
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(list => {
    if (!list.length) return;
    BOLAS = list.map(n => ({ t: n.t, p: n.precio, tamano: n.tamano, fotos: n.fotos, estado: estado(n.estado) }));
    render();
  })
  .catch(() => {});

// Galería de miniaturas
document.addEventListener('click', e => {
  const b = e.target.closest('.lqe-thumbs button');
  if (!b) return;
  const cardEl = b.closest('.lqe-card');
  cardEl.querySelector('.lqe-media img').src = b.dataset.src;
  cardEl.querySelectorAll('.lqe-thumbs button').forEach(x => x.classList.toggle('active', x === b));
});

// Cuenta en GoatCounter cada clic en «Comprar»
document.addEventListener('click', e => {
  const a = e.target.closest('.lqe-reserve');
  if (!a || !window.goatcounter || !window.goatcounter.count) return;
  window.goatcounter.count({ path: 'comprar/bolas/' + a.dataset.t, title: 'Comprar · ' + a.dataset.t, event: true });
});
