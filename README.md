# Sean Dinwiddie · Portfolio

A static portfolio site and résumé for Sean Dinwiddie (Sean Tech Solutions). There's no build step: open `index.html` in a browser, or upload the folder to any static host (Netlify, Vercel, GitHub Pages, S3).

## Files

| Path | What it is |
|---|---|
| `index.html` | The portfolio page |
| `resume.html` | The résumé, laid out as two US Letter pages (prints exactly as shown) |
| `assets/Sean-Dinwiddie-Resume.pdf` | The PDF behind every "Download résumé" button |
| `assets/css/style.css` | Styles for the portfolio, including the dark and light themes |
| `assets/js/main.js` | Theme toggle, mobile menu, scroll reveals, counters, project filters and the project dialog |
| `assets/img/` | Profile photo, cover image and project screenshots |
| `assets/fonts/` | Self-hosted Bricolage Grotesque, Inter and JetBrains Mono |

## Content source

Profile content comes from Sean's public Freelancer profile (freelancer.com/u/seandinwiddie) as of December 2026: headline, about text, skills, portfolio projects and their stated results, ratings and delivery stats, and client reviews (quoted verbatim; a trailing "…" marks a shortened quote). When the profile changes, update the matching text in `index.html` and `resume.html`.

To update Sean's email, phone, or WhatsApp, edit the contact section in `index.html` and the header of `resume.html`, then rebuild the résumé PDF.

## Rebuilding the résumé PDF

After editing `resume.html`, regenerate the PDF with headless Chrome (PowerShell):

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --no-pdf-header-footer --virtual-time-budget=6000 `
  --print-to-pdf="$PWD\assets\Sean-Dinwiddie-Resume.pdf" "file:///$($PWD -replace '\\','/')/resume.html"
```

Or open `resume.html` in Chrome, press Print, choose "Save as PDF", and set margins to None with background graphics on.
