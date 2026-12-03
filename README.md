# Candela

Website for Candela, an independent biosecurity research nonprofit that builds white-box interpretability methods and empirical evaluations for biological AI.

The site is static HTML with no build step. GitHub Pages serves it from `main`.

- `index.html`: homepage
- `vision/index.html`: full vision essay
- `about/index.html`: stage, collaboration, and disclosure policy
- `story.js`: scroll story on the homepage. The page falls back to a static layout without it, with reduced motion, or in very short windows
- `style.css`: styles for all pages
- `protein.png`: green fluorescent protein, rendered from PDB entry 1EMA with 3Dmol.js
- `logo.svg`: door, keyhole light and company name
- `mark.svg`: main logo without the name (`mark-light.svg` is for dark backgrounds)
- `favicon.svg`: keyhole only, for browser tabs

Preview locally:

```bash
python3 -m http.server 8000
```

## Mailing list

The signup section in `index.html` is hidden until a [Buttondown](https://buttondown.com) account exists. To turn it on, replace `USERNAME` in the form's `action` with your Buttondown username and delete the `hidden` attribute on the section.

## Research projects

Add projects to the research section of `index.html` as they become active. Each one needs a title, research question, status, technical summary, and links to any paper or code.
