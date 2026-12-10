# tafsela-order-claude

Private working copy of the Tafsela order builder (11 steps, WhatsApp as the only output, no prices).
Based on `leithaus-site` `preview/tafsela-order/index.html` at commit adfd613. Not deployed; the live site is untouched.

Run locally: `python -m http.server 8732` in this folder, open http://127.0.0.1:8732/

- `data.js` copied verbatim from the original (universities, products, fabrics, steps).
- `app.js` / `styles.css` / `index.html` rewritten; see commit message for what changed.
- Removed on purpose: the "thousands of students every season" claim (pending client confirmation).
