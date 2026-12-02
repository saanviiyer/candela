# Candela

Website for Candela, an independent biosecurity research nonprofit that builds white-box interpretability methods and empirical evaluations for biological AI.

The site is static HTML with no build step. GitHub Pages serves it from `main`.

- `index.html`: homepage
- `vision/index.html`: full vision essay
- `style.css`: styles for both pages
- `logo.svg`: door, keyhole light and company name
- `mark.svg`: main logo without the name
- `favicon.svg`: keyhole only, for browser tabs

Preview locally:

```bash
python3 -m http.server 8000
```

## Mailing list

The form is built for [Buttondown](https://buttondown.com) and is not connected to an account yet. To connect it, add this attribute to the `<form>` in `index.html`, with your Buttondown username:

```html
action="https://buttondown.com/api/emails/embed-subscribe/USERNAME"
```

Until then, the form tells visitors that their address was not saved.
