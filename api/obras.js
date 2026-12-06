// GET /api/obras?c=bolas → estado, precio (y tamaño y fotos) de cada obra, leídos de Notion.
const { listObras } = require('./_notion');

module.exports = async (req, res) => {
  try {
    const obras = await listObras(req.query && req.query.c);
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json(obras.filter(o => o.t).map(({ t, precio, estado, tamano, fotos }) => ({ t, precio, estado, tamano, fotos })));
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'notion' });
  }
};
