// Utilidades para hablar con Notion desde las funciones de Vercel.
// Necesita la variable de entorno NOTION_TOKEN (secreto de la integración interna).
// Cada colección de venta tiene su tabla de obras y su tabla de reservas en Notion.
const COLECCIONES = {
  lqe: { obras: '42a6b3fc28bb8107b904e75b63386e4b', reservas: '42a6b3fc28bb81a198c3c76c5ebc0b06', rel: 'Obra' },
  bolas: { obras: '42e6b3fc28bb81ed833ed45cae7dbdd6', reservas: '42e6b3fc28bb812aaf1dc60b765a9320', rel: 'Bola' },
};
const coleccion = c => COLECCIONES[c] || COLECCIONES.lqe;

async function notion(path, body, method = 'POST') {
  const res = await fetch('https://api.notion.com/v1/' + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + process.env.NOTION_TOKEN,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Notion ${res.status}: ${data.message || 'error'}`);
  return data;
}

const plain = rt => (rt || []).map(t => t.plain_text).join('');

const fileUrl = f => (f.type === 'external' ? f.external.url : f.file.url);

async function listObras(c) {
  const db = coleccion(c).obras;
  const out = [];
  let cursor;
  do {
    const r = await notion(`databases/${db}/query`, {
      sorts: [{ property: 'Orden', direction: 'ascending' }],
      start_cursor: cursor,
    });
    for (const p of r.results) {
      const pr = p.properties;
      out.push({
        id: p.id,
        t: plain((Object.values(pr).find(x => x.type === 'title') || {}).title).trim(),
        precio: pr.Precio ? pr.Precio.number : null,
        estado: pr.Estado && pr.Estado.select ? pr.Estado.select.name : 'Disponible',
        tamano: pr['Tamaño'] ? plain(pr['Tamaño'].rich_text) : '',
        fotos: pr.Foto ? pr.Foto.files.map(fileUrl) : [],
      });
    }
    cursor = r.has_more ? r.next_cursor : undefined;
  } while (cursor);
  return out;
}

module.exports = { notion, listObras, coleccion };
