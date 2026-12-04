# Halal Products Check

বাংলা ও ইংরেজি সমর্থিত, mobile-first ingredient screening website.

## Features
- Manual barcode entry and product lookup through the Open Food Facts API v3.
- Camera barcode scanning where the browser supports BarcodeDetector.
- Ingredient-label photo OCR with Tesseract.js in the browser.
- Editable OCR text and re-check workflow.
- Three conservative outcomes: strong non-halal indicators, ingredients requiring verification, and no listed warning ingredient found.
- Ingredient guide search, language toggle, theme controls and local recent-check labels.
- No account, analytics, image-upload service or server-side user history.

## Local development
Requires Node.js 18 or later.

```bash
npm start
```

Open http://localhost:3000.

## Deploy on Vercel
1. Import `taslima18101-ai/halal-products-check` from GitHub in Vercel.
2. Keep the project root at `/` and select the Other framework preset.
3. Do not set a build command; the root `index.html` is served as a static page.
4. Keep `vercel.json` and `api/product/[barcode].js`; Vercel deploys the barcode endpoint as a serverless function.
5. Deploy. Camera access requires the HTTPS Vercel domain and browser permission.

## Important scope and limitations
This site is an ingredient-screening aid, not a halal certification authority, fatwa, or substitute for a qualified scholar or recognised halal certifier. It cannot inspect manufacturing lines, cross-contact, ingredient suppliers, slaughter methods, or certificate validity. It intentionally does not declare a product definitively halal merely because no warning ingredient was found.

Barcode information comes from Open Food Facts, a community-maintained database. Product records may be missing or incomplete. OCR can misread labels; review and correct extracted text before relying on the screen. Some ingredients have multiple sources and halal assessments may vary between authorities.

The browser camera requires permission and HTTPS (or localhost). Live barcode scanning depends on browser BarcodeDetector support; manual barcode entry remains available. Tesseract.js may download language data on first use.

## Data handling
Ingredient-photo OCR runs in the browser; image bytes are not uploaded to this app's server. Barcode numbers are sent to the Vercel serverless endpoint, which requests public product data from Open Food Facts. Recent scan labels are stored only in local browser storage; complete scan results are not saved on a server.
