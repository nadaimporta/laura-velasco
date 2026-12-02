/* Las que escuchan · catálogo y reservas
   Estado de cada obra: 'disponible' | 'reservada' | 'vendida'.
   (Cuando conectemos Notion, este listado se leerá de allí.) */

const IMG = '/assets/las-que-escuchan/';
const LIENZO = 'Gouache, acrílico, óleo e hilo sobre lienzo de algodón y bastidor de madera';
const TABLONES = 'Gouache, acrílico, óleo e hilo sobre lienzo de algodón y dos tablones de madera';
const GRES = 'Gres de alta temperatura, modelado y esmaltado a mano, doble cocción';

const OBRAS = [
  { g: 'pintura', t: 'Raíz 1', m: '60 × 50 cm', mat: LIENZO, p: 550, img: ['raiz-1'] },
  { g: 'pintura', t: 'Raíz 2', m: '60 × 50 cm', mat: LIENZO, p: 550, img: ['raiz-2'] },
  { g: 'pintura', t: 'Raíz 3', m: '60 × 50 cm', mat: LIENZO, p: 550, img: ['raiz-3'] },
  { g: 'pintura', t: 'Sombra 1', m: '150 × 110 cm', mat: TABLONES, p: 1250, img: ['sombra-1'] },
  { g: 'pintura', t: 'Sombra 2', m: '150 × 110 cm', mat: TABLONES, p: 1250, img: ['sombra-2'] },
  { g: 'pintura', t: 'Sombra 3', m: '150 × 110 cm', mat: TABLONES, p: 1250, img: ['sombra-3'] },
  { g: 'pintura', t: 'Sombra 4', m: '150 × 110 cm', mat: TABLONES, p: 1250, img: ['sombra-4'] },
  { g: 'pintura', t: 'Semilla 1', m: '100 × 100 cm', mat: LIENZO, p: 890, img: ['semilla-1'] },
  { g: 'pintura', t: 'Semilla 2', m: '100 × 100 cm', mat: LIENZO, p: 890, img: ['semilla-2'] },
  { g: 'pintura', t: 'Semilla 3', m: '100 × 100 cm', mat: LIENZO, p: 890, img: ['semilla-3'] },

  { g: 'ceramica', t: 'Madre', img: ['madre-3', 'madre-1', 'madre-2'] },
  { g: 'ceramica', t: 'Ser del mar', img: ['ser-del-mar-1', 'ser-del-mar-2'] },
  { g: 'ceramica', t: 'Ser de arena', img: ['ser-de-arena'] },
  { g: 'ceramica', t: 'El guardián', img: ['el-guardian-1', 'el-guardian-2', 'el-guardian-3'] },
  { g: 'ceramica', t: 'Sin título', img: ['sin-titulo'] },
  { g: 'ceramica', t: 'Útero', img: ['utero'] },
  { g: 'ceramica', t: 'Ser de marisma', img: ['ser-de-marisma'] },
  { g: 'ceramica', t: 'Dentro', img: ['dentro-1', 'dentro-2'] },
  { g: 'ceramica', t: 'Ser alpino', img: ['ser-alpino'] },
  { g: 'ceramica', t: 'Ser de la marisma', img: ['ser-de-la-marisma-2', 'ser-de-la-marisma-1', 'ser-de-la-marisma-3'] },
  { g: 'ceramica', t: 'Ser de otoño', img: ['ser-de-otono'] },
  { g: 'ceramica', t: 'Hija', img: ['hija'] },
];

const STATUS_LABEL = { disponible: 'Disponible', reservada: 'Reservada', vendida: 'Vendida' };
const EMAIL = 'hola@lauravelasco.me';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const price = o => (o.p ? o.p.toLocaleString('es-ES') + ' €' : 'Precio a consultar');

function card(o, i) {
  const st = o.estado || 'disponible';
  const thumbs = o.img.length > 1
    ? `<div class="lqe-thumbs">${o.img.map((s, k) =>
        `<button type="button" class="${k ? '' : 'active'}" data-src="${IMG + s}.jpg" aria-label="Foto ${k + 1}"><img src="${IMG + s}.jpg" alt="" loading="lazy"></button>`).join('')}</div>`
    : '';
  const meta = o.g === 'pintura' ? `<p class="lqe-meta">${esc(o.m)}<br>${esc(o.mat)}</p>` : '';
  const action = st === 'disponible'
    ? `<button type="button" class="btn lqe-reserve" data-i="${i}">Reservar</button>`
    : '';
  return `
    <article class="lqe-card is-${st}">
      <div class="lqe-media"><img src="${IMG + o.img[0]}.jpg" alt="${esc(o.t)}, Laura Velasco" loading="lazy"></div>
      ${thumbs}
      <div class="lqe-card-body">
        <div class="lqe-card-head">
          <h3 class="lqe-card-title">${esc(o.t)}</h3>
          <span class="lqe-price">${price(o)}</span>
        </div>
        ${meta}
        <div class="lqe-card-foot">
          <span class="lqe-status lqe-status--${st}">${STATUS_LABEL[st]}</span>
          ${action}
        </div>
      </div>
    </article>`;
}

document.querySelectorAll('[data-group]').forEach(grid => {
  const g = grid.dataset.group;
  grid.innerHTML = OBRAS.map((o, i) => (o.g === g || (o.g === 'pintura' && o.t.startsWith(g)) ? card(o, i) : '')).join('');
});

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
  current = OBRAS[b.dataset.i];
  document.getElementById('reservaObra').textContent = current.t;
  dlg.showModal();
});

form.addEventListener('submit', e => {
  if (e.submitter && e.submitter.value === 'cancel') return;
  e.preventDefault();
  if (!form.reportValidity()) return;
  const d = Object.fromEntries(new FormData(form));
  // De momento la reserva se envía por email. Más adelante irá directa a Notion.
  const subject = `Reserva: ${current.t} · Las que escuchan`;
  const body = [
    `Hola Laura, me gustaría reservar «${current.t}» (${price(current)}).`,
    '',
    `Nombre: ${d.nombre}`,
    `Email: ${d.email}`,
    d.telefono ? `Teléfono: ${d.telefono}` : '',
    d.mensaje ? `\n${d.mensaje}` : '',
  ].filter(Boolean).join('\n');
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  dlg.close();
  form.reset();
});
