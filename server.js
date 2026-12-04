'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'};
const cache = new Map();
function send(res, status, body, type='application/json; charset=utf-8') { res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}); res.end(body); }
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/health') return send(res,200,JSON.stringify({ok:true,service:'HalalCheck'}));
  const productMatch = url.pathname.match(/^\/api\/product\/(\d{8,14})$/);
  if (req.method === 'GET' && productMatch) {
    const code = productMatch[1];
    const cached = cache.get(code);
    if (cached && cached.until > Date.now()) return send(res,200,cached.body);
    try {
      const fields = 'code,product_name,product_name_en,generic_name,brands,image_url,image_front_url,image_front_small_url,ingredients_text,ingredients_text_en,ingredients_text_with_allergens,labels,labels_tags,quantity';
      const apiUrl = `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(code)}?fields=${fields}&cc=bd&lc=en&tags_lc=en`;
      const upstream = await fetch(apiUrl, {headers:{'User-Agent':'HalalCheck/1.0','Accept':'application/json'}, signal:AbortSignal.timeout(12000)});
      const body = await upstream.text();
      if (!upstream.ok) return send(res,502,JSON.stringify({error:'Product data provider returned an error'}));
      cache.set(code,{body,until:Date.now()+5*60*1000});
      return send(res,200,body);
    } catch (error) {
      return send(res,502,JSON.stringify({error:'Could not retrieve product data',detail:error.name==='TimeoutError'?'upstream timeout':'network error'}));
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res,405,JSON.stringify({error:'Method not allowed'}));
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.resolve(ROOT, '.' + pathname);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT,'index.html')) return send(res,403,'Forbidden','text/plain; charset=utf-8');
  fs.readFile(filePath,(err,data)=>{
    if (err) return send(res,404,'Not found','text/plain; charset=utf-8');
    res.writeHead(200,{'Content-Type':MIME[path.extname(filePath)]||'application/octet-stream','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:data);
  });
});
server.listen(PORT,'0.0.0.0',()=>console.log(`HalalCheck listening on ${PORT}`));
