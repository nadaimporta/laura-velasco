/* Bolas de Navidad · catálogo y reservas
   La lista sale de Notion (tabla «Bolas»): número, estado, precio, tamaño y foto.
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
  'Bola 9': ['bola-9', 'bola-9-b'],
  'Bola 10': ['bola-10'],
  'Bola 11': ['bola-11', 'bola-11-b'],
  'Bola 12': ['bola-12'],
};
// Si Notion no responde, se muestra esto
let BOLAS = [
  { t: 'Bola 2', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 3', p: 47, tamano: 'Redonda · 8 × 8 cm', estado: 'disponible' },
  { t: 'Bola 4', p: 52, tamano: 'Redonda · 9 × 9 cm', estado: 'disponible' },
  { t: 'Bola 5', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'disponible' },
  { t: 'Bola 6', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'vendida' },
  { t: 'Bola 7', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 8', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'vendida' },
  { t: 'Bola 9', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 10', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'vendida' },
  { t: 'Bola 11', p: 45, tamano: 'Alargada · 5,5 × 7 cm', estado: 'disponible' },
  { t: 'Bola 12', p: 45, tamano: 'Redonda · 6 × 6 cm', estado: 'vendida' },
];

const STATUS_LABEL = { disponible: 'Disponible', reservada: 'Reservada', vendida: 'Vendida' };
const ESTADO = { Disponible: 'disponible', Reservada: 'reservada', Vendida: 'vendida' };
const EMAIL = 'hola@lauravelasco.me';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const price = o => (o.p ? o.p.toLocaleString('es-ES') + ' €' : 'Precio a consultar');
const fotos = o => (FOTOS[o.t] ? FOTOS[o.t].map(s => IMG + s + '.jpg') : o.fotos || []);

function card(o, i) {
  const st = o.estado || 'disponible';
  const imgs = fotos(o);
  const thumbs = imgs.length > 1
    ? `<div class="lqe-thumbs">${imgs.map((src, k) =>
        `<button type="button" class="${k ? '' : 'active'}" data-src="${esc(src)}" aria-label="Foto ${k + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}</div>`
    : '';
  const media = imgs.length ? `<img src="${esc(imgs[0])}" alt="${esc(o.t)}, bola de Navidad de Laura Velasco" loading="lazy">` : '';
  const meta = o.tamano ? `<p class="lqe-meta">${esc(o.tamano)}</p>` : '';
  const action = st === 'disponible'
    ? `<button type="button" class="btn lqe-reserve" data-i="${i}">Reservar</button>`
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
  const order = BOLAS.map((o, i) => [o, i]).sort((a, b) => RANK[a[0].estado || 'disponible'] - RANK[b[0].estado || 'disponible']);
  grid.innerHTML = order.map(([o, i]) => card(o, i)).join('');
}
render();

fetch('/api/obras?c=bolas')
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(list => {
    if (!list.length) return;
    BOLAS = list.map(n => ({
      t: n.t, p: n.precio, tamano: n.tamano, fotos: n.fotos,
      estado: ESTADO[n.estado] || 'disponible',
    }));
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

// Reserva
const dlg = document.getElementById('reserva');
const form = document.getElementById('reservaForm');
let current = null;

document.addEventListener('click', e => {
  const b = e.target.closest('.lqe-reserve');
  if (!b) return;
  current = BOLAS[b.dataset.i];
  document.getElementById('reservaObra').textContent = current.t;
  dlg.showModal();
});

function mailtoReserva(d) {
  const subject = `Reserva: ${current.t} · Bolas de Navidad`;
  const body = [
    `Hola Laura, me gustaría reservar la «${current.t}» (${price(current)}).`,
    '',
    `Nombre: ${d.nombre}`,
    `Email: ${d.email}`,
    d.telefono ? `Teléfono: ${d.telefono}` : '',
    d.mensaje ? `\n${d.mensaje}` : '',
  ].filter(Boolean).join('\n');
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Aviso por email a Laura (FormSubmit). Si falla, la reserva ya está en Notion.
function avisoEmail(d) {
  fetch('https://formsubmit.co/ajax/' + EMAIL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `Nueva reserva: ${current.t} · Bolas de Navidad`,
      _template: 'table',
      _captcha: 'false',
      _replyto: d.email,
      Bola: `${current.t} (${price(current)})`,
      Nombre: d.nombre,
      Email: d.email,
      'Teléfono': d.telefono || '—',
      Mensaje: d.mensaje || '—',
    }),
  }).catch(() => {});
}

function thanks(msg) {
  form.innerHTML = `<button type="button" class="lqe-close" aria-label="Cerrar">×</button>
    <span class="section-label">Reserva</span>
    <h3 class="lqe-form-title">${esc(current.t)}</h3>
    <p class="lqe-thanks">${msg}</p>`;
}

dlg.addEventListener('click', e => {
  if (e.target.closest('.lqe-close') || e.target === dlg) dlg.close();
});
const formHTML = form.innerHTML;
dlg.addEventListener('close', () => { form.innerHTML = formHTML; });

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const d = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('.lqe-submit');
  btn.disabled = true;
  btn.textContent = 'Enviando…';
  try {
    const r = await fetch('/api/reservar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...d, obra: current.t, coleccion: 'bolas' }),
    });
    if (r.status === 409) {
      current.estado = 'reservada';
      render();
      thanks('Lo siento, esta bola acaba de reservarse. Escríbeme si quieres que te avise cuando pinte nuevas.');
      return;
    }
    if (!r.ok) throw new Error();
    avisoEmail(d);
    current.estado = 'reservada';
    render();
    thanks('Gracias. Tu reserva está registrada y te escribiré en los próximos días para confirmarla.');
  } catch {
    mailtoReserva(d);
    dlg.close();
  }
});
