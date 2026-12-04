'use strict';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const barcode = String(req.query.barcode || '');
  if (!/^\d{8,14}$/.test(barcode)) {
    return res.status(400).json({ error: 'Invalid barcode' });
  }

  try {
    const fields = 'code,product_name,product_name_en,generic_name,brands,image_url,image_front_url,image_front_small_url,ingredients_text,ingredients_text_en,ingredients_text_with_allergens,labels,labels_tags,quantity';
    const url = 'https://world.openfoodfacts.org/api/v3/product/' +
      encodeURIComponent(barcode) + '?fields=' + fields + '&cc=bd&lc=en&tags_lc=en';
    const upstream = await fetch(url, {
      headers: { 'User-Agent': 'HalalCheck/1.0', 'Accept': 'application/json' },
      signal: AbortSignal.timeout(12000)
    });
    if (!upstream.ok) return res.status(502).json({ error: 'Product data provider returned an error' });
    const data = await upstream.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({
      error: 'Could not retrieve product data',
      detail: error.name === 'TimeoutError' ? 'upstream timeout' : 'network error'
    });
  }
};
