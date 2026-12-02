// GET /api/obras → estado y precio de cada obra, leídos de Notion.
const { listObras } = require('./_notion');

module.exports = async (req, res) => {
  try {
    const obras = await listObras();
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json(obras.map(({ t, precio, estado }) => ({ t, precio, estado })));
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'notion' });
  }
};
