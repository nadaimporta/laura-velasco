// Utilidades para hablar con Notion desde las funciones de Vercel.
// Necesita la variable de entorno NOTION_TOKEN (secreto de la integración interna).
const OBRAS_DB = '42a6b3fc28bb8107b904e75b63386e4b';
const RESERVAS_DB = '42a6b3fc28bb81a198c3c76c5ebc0b06';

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

async function listObras() {
  const out = [];
  let cursor;
  do {
    const r = await notion(`databases/${OBRAS_DB}/query`, {
      sorts: [{ property: 'Orden', direction: 'ascending' }],
      start_cursor: cursor,
    });
    for (const p of r.results) {
      const pr = p.properties;
      out.push({
        id: p.id,
        t: plain(pr.Obra && pr.Obra.title),
        precio: pr.Precio ? pr.Precio.number : null,
        estado: pr.Estado && pr.Estado.select ? pr.Estado.select.name : 'Disponible',
      });
    }
    cursor = r.has_more ? r.next_cursor : undefined;
  } while (cursor);
  return out;
}

module.exports = { notion, listObras, RESERVAS_DB };
