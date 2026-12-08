// POST /api/reservar → crea la reserva en Notion y marca la obra como «Reservada».
const { notion, listObras, coleccion } = require('./_notion');

const clip = (s, n) => String(s || '').trim().slice(0, n);
const text = s => [{ type: 'text', text: { content: s } }];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const b = req.body || {};
  if (b.web) return res.status(200).json({ ok: true }); // campo trampa anti-spam
  // Ya no hay reservas desde la web: «Comprar» abre un email a Laura.
  // Si una página antigua en caché llama aquí, el error hace que caiga al email.
  return res.status(410).json({ error: 'sin-reservas' });

  const nombre = clip(b.nombre, 120);
  const email = clip(b.email, 200);
  const telefono = clip(b.telefono, 40);
  const mensaje = clip(b.mensaje, 1800);
  const titulo = clip(b.obra, 120);
  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !titulo) {
    return res.status(400).json({ error: 'datos' });
  }

  const col = coleccion(b.coleccion);
  try {
    const obra = (await listObras(b.coleccion)).find(o => o.t === titulo);
    if (!obra) return res.status(404).json({ error: 'obra' });
    if (obra.estado !== 'Disponible') return res.status(409).json({ error: 'no-disponible', estado: obra.estado });

    const props = {
      Compradora: { title: text(nombre) },
      [col.rel]: { relation: [{ id: obra.id }] },
      Email: { email },
    };
    if (telefono) props['Teléfono'] = { phone_number: telefono };
    if (mensaje) props.Mensaje = { rich_text: text(mensaje) };

    await notion('pages', { parent: { database_id: col.reservas }, properties: props });
    await notion(`pages/${obra.id}`, { properties: { Estado: { select: { name: 'Reservada' } } } }, 'PATCH');

    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'notion' });
  }
};
