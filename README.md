# Candela

Website for Candela, a nonprofit research lab for AI × Bio safety that concentrates on interpretability and evaluation techniques.

The site is one static page, `index.html`, with no build step. GitHub Pages serves it from `main`.

- `logo.svg`: door, keyhole light and company name
- `mark.svg`: main logo without the name
- `favicon.svg`: keyhole only, for browser tabs

Preview locally:

```bash
python3 -m http.server 8000
```

## Mailing list

The form is not connected to a provider yet. Set `SUBSCRIBE_URL` near the bottom of `index.html` to your provider's form URL. Until then, the form tells visitors that their address was not saved.
