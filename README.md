# vanwien.com

The website of Van Wien Intelligence. Plain static HTML and CSS with no build step, hosted on GitHub Pages.

## Files

| Path | What it is |
|---|---|
| `index.html` | Homepage |
| `about/index.html` | About us and the team |
| `404.html` | Page-not-found |
| `assets/site.css` | All styles (navy, dark oak and smoke). Colour and type tokens are at the top; each section picks a palette with `.on-navy`, `.on-bone` or `.on-bone-2`. |
| `assets/site.js` | Smoke and oak textures, mobile menu, scroll fade-ins. The site reads fine without it. |
| `assets/fonts/` | Self-hosted fonts (Source Serif 4 for headlines, Inter for text and labels, Sora for the logo wordmark). No Google Fonts calls, which keeps the site GDPR-friendly. |
| `assets/illustrations/` | Line-drawn Henk scenes for the homepage story (buried in checks, the consultant's report, calm with Van Wien) |
| `assets/logo-mark.svg`, `assets/logo-mark-reversed.svg`, `favicon.svg` | Logo D1 (linked check), for light and navy backgrounds |
| `llms.txt`, `index.md`, `about/index.md` | Plain-text versions for AI assistants. **Update these when the page copy changes.** |
| `robots.txt`, `sitemap.xml` | Search and AI crawler access |
| `CNAME` | Records the custom domain `vanwien.com` (GitHub Actions deploys take the domain from Settings → Pages) |
| `.github/workflows/static.yml` | Deploys the site files to GitHub Pages on every push to `main` |

## Preview locally

```sh
nix shell nixpkgs#python3 -c python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish on GitHub Pages with vanwien.com

1. **Push** this repository to `github.com/Van-Wien-Intelligence/vanwien-website` (branch `main`).
2. **Verify the domain** (recommended, prevents domain takeover): GitHub organisation → Settings → Pages → *Add a domain* → `vanwien.com`. Add the TXT record GitHub shows you at your domain registrar, then click *Verify*.
3. **DNS at the registrar** for vanwien.com:

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153` |
   | AAAA | `@` | `2606:50c0:8001::153` |
   | AAAA | `@` | `2606:50c0:8002::153` |
   | AAAA | `@` | `2606:50c0:8003::153` |
   | CNAME | `www` | `van-wien-intelligence.github.io` |

   Remove any other A/AAAA records and any "parking" or URL-forwarding on `@`. **Leave the MX records alone**, or hello@vanwien.com stops receiving mail.
4. **Turn on Pages**: repository → Settings → Pages → Source: *GitHub Actions*. Custom domain: `vanwien.com`. Every push to `main` then runs `.github/workflows/static.yml`, which publishes only the site files (not this README or the Nix files). If you add a new top-level site file, add it to the `cp` line in that workflow.
5. **HTTPS**: once the DNS check shows green, tick *Enforce HTTPS*. The certificate can take up to 24 hours.

Check DNS with `dig vanwien.com +short` (should list the four 185.199.x.153 addresses) and `dig www.vanwien.com +short`.
