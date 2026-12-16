# PrayerHub

Aartis, chalisas and stotras in Devanagari and Roman script. React + Vite, hash-routed, offline-capable (service worker), deployable to GitHub Pages.

- One language switch (मराठी / English) in the header controls the interface **and** the prayer script.
- Light/dark/auto theme, adjustable text size, keep-screen-awake, share, previous/next.

## Develop
```bash
npm install
npm run dev
npm run lint && npm run build
```

## Deploy (GitHub Pages)
Push to `main`; `.github/workflows/deploy.yml` builds and publishes `dist/`. In the repo settings set **Pages → Source: GitHub Actions**. The Vite `base` is derived from `GITHUB_REPOSITORY`, so project pages (`/<repo>/`) work.

## Image credits
Images come from Wikimedia Commons and are stored locally in `public/images/deities/`. All but one are public-domain Raja Ravi Varma / Ravi Varma Press prints:
- Ganesh: *Ganapati*, Raja Ravi Varma — `File:Ganapati1.jpg`
- Shiva: *Shiva Parvati*, attributed to Raja Ravi Varma — `File:Siva-parvati-by-raja-ravi-varma.jpg`
- Rama: *Ramapanchayan*, Raja Ravi Varma — `File:Ramapanchayan, Ravi Varma Press.jpg`
- Hanuman: Ravi Varma Press print, 1910s — `File:Hanuman fetches the herb-bearing mountain, in a print from the Ravi Varma Press, 1910's.jpg`
- Devi: *Mahishasura-mardini*, Ravi Varma Press — `File:Mahishasura-mardini.jpg`
- Lakshmi: *Goddess Lakshmi*, Raja Ravi Varma, 1896 — `File:Raja Ravi Varma, Goddess Lakshmi, 1896.jpg`
- Shri Hari (Krishna): *Venugopal Krishna*, Ravi Varma Press oleograph, c. 1930s — `File:VenugopalKrishna-CGRamanujam-RaviVarmaPressOleographPrint-IndianPainting 976d929e-9cb4-472a-94a2-9dfd59cff9b2 (1).jpg`
- Before-meal prayer: *Homemade Maharashtrian Thali*, Smarthem, CC0 1.0 — `File:Homemade Thali, Maharashtrian Thali.jpg`

Each prayer page links its image credit to the file's Commons page. Images and fonts are all served from this site (system fonts only, no Google Fonts or other third-party requests); credit links open with `rel="noreferrer"`.
