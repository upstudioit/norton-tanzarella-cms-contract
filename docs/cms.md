# CMS — Contratto v0.38.0

## Export

- `PAGE_REGISTRY`, `PAGE_KEYS`, `isPageKey`, `getM1PageKeys`
- `cmsPageDocumentSchema`, `cmsSectionSchema`
- `sectionContentByType`, `parseSectionContent`
- `zodToFieldMeta` (kind `image` | `video` | `icon`, `localeScope: shared | i18n`, string `format: markdown`)
- `siteMenuSettingsSchema`, `collectMenuMediaIds`, `DEFAULT_SITE_MENU_SETTINGS_IT|EN`
- `questionnaireSchema`, `mergeQuestionnaireDefaults`, `DEFAULT_QUESTIONNAIRE_IT|EN`
- `extractLegacyStatementQuestionnaire`, `stripStatementQuestionnaire`
- `migrateSellWithUsPage`, `isLegacySellWithUsDocument`
- `isSafeHref`, `isHttpUrl`, `SAFE_HREF_MESSAGE`, `HTTP_URL_MESSAGE` (v0.38.0)

## Link sicuri (v0.38.0)

- `ctaLinkSchema.to` e `contactForm.privacyPolicyUrl` accettano solo: un percorso del sito con un solo `/` iniziale (non `//` né `/\`), `#…`, `?…`, `http(s)://…`, `mailto:`, `tel:`. Rifiutati i caratteri di controllo (il browser toglie tab e a capo: `/\t/x` diventerebbe `//x`); gli spazi interni vanno bene (`tel:+39 000 000 0000`).
- `organization.mapUrl`, `youtubeGallery.subscribeChannelUrl` e l'URL YouTube di `sellMethod` accettano solo `http(s)://`: `.url()` da solo ammette anche `javascript:` e `data:`.
- Cambio più stretto: un valore già salvato che non rispetta la regola non passa più la validazione, e per le impostazioni `mergeSiteSettingsDefaults` lancia un errore su tutto il sito. Prima di aggiornare il pin nel backend va controllato che nel database non ce ne siano. Valori che prima passavano e ora no:
  - `to` vuoto con l'etichetta piena (in `optionalCtaLinkSchema` l'etichetta e il `to` entrambi vuoti restano ammessi: la CTA si toglie);
  - percorsi senza `/` iniziale (`contact`, `www.example.com`) e link protocol-relative (`//…`);
  - `javascript:`, `data:`, `vbscript:` e ogni altro schema;
  - spazio iniziale nel `to` di una CTA obbligatoria (le CTA opzionali fanno il trim) e `privacyPolicyUrl` fatto di soli spazi;
  - in `mapUrl`, `subscribeChannelUrl` e URL YouTube: tutto ciò che non è `http(s)://`.

## FieldMeta.localeScope (v0.9.0)

- `i18n` — stringhe editabili per lingua (default)
- `shared` — image, video, icon, boolean, number, enum, `to`, `href`, `categorySlug`, `iubendaPolicyId`, `value`, `key`, `id`, oggetti/array strutturali

## `pageHeader` (v0.30.0 / v0.30.1 / v0.30.2 / v0.30.6)

- `title` (max 80, i18n), `lead?` (max 200, i18n), `eyebrow?` (max 40, i18n, v0.30.6)
- `mediaId?` (shared) — immagine; hero full-bleed su **Immobili** e **Contatti**; ritratto 4:5 su **Trova immobile**; altre pagine ignorano
- `imageAlt?` (max 160, i18n)
- Defaults `immobili-index`: IT «Trova il posto che chiamerai casa.» / EN «Find your place to call home.» (`mediaId` vuoto finché caricato dal BO)
- Defaults `contatti` (v0.30.1): IT «Contattaci» + lead valutazioni/visite; EN «Contact us» + lead equivalente; `richText` off di default; upload hero in `cms/contatti/`
- `property-finder` (v0.30.6): briefing canvas, non più hero Contatti; upload in `cms/property-finder/`

## Pagine M1

Solo `home` — tipi ammessi: `hero`, `statement`, `categoryGrid`, `features`, `featuredCollection`, `googleReviews`, `aboutTeaser`, `cta`.

Defaults ordine (v0.29.1): hero → statement → categoryGrid → featuredCollection → features → aboutTeaser → googleReviews → cta.

## `aboutTeaser` (v0.29.0 → v0.30.7)

- `title` (max 80, i18n), `body` (max 600, i18n), `button` (i18n label; `to` default `/about`)
- `backgroundMediaId?`, `backgroundImageAlt?` (i18n alt)
- **v0.30.7:** rimossi `carouselItems` e `autoplayMs` (solo sfondo full-bleed + testo)
- Media upload: cartella `home/`

## `googleReviews` (v0.27.0)

- `title?` (max 80, i18n) — es. «GOOGLE REVIEWS»
- `maxItems` (1–5, default 5, shared)
- `hideWhenEmpty` (default true, shared)
- `showSummary` (default true, shared) — rating + totale + link Maps
- Dati review da Places API (settings admin: Place ID + API key); non nel documento CMS
- Limite Google Place Details: tipicamente ~5 review

## `features` (v0.23.0)

- `eyebrow?` (max 40, i18n) — sopratitolo uppercase
- `title?`, `lead?`, `outro?`
- `items[]` (1–12): `title`, `description`, `iconKey?` (shared, Iconify `mdi:` / `tabler:`)
- Web: layout bento Expertise quando ci sono esattamente 4 item (01 scuro wide)

## `statement` (v0.19.0 / v0.32.0)

- `title` (max 80) — titolo serif
- `body` (max 600) — paragrafo
- `tagline?` (max 120) — riga uppercase spaced
- Sostituisce le immagini "pietra" del vecchio `categoryShowcase` sulla homepage
- **v0.32.0:** questionario non più nested — vedi `cms_settings.questionnaire`; lettura strip `statement.questionnaire` legacy; lift in settings se assente

## `questionnaire` settings (v0.32.0)

- In `cms_settings` accanto a `contactForm`: `enabled`, `buttonLabel`, `modalTitle?`, `submitLabel`, `successMessage`, `steps[1–12]`
- Seed IT|EN via `buildHomeQuestionnaireDefaults` / `mergeQuestionnaireDefaults`
- Riuso web: home statement CTA, Trova immobile, listing immobili, scheda (intent messaggio)

## `categoryGrid` (v0.20.0, header v0.29.2, items flex v0.35.0)

- `eyebrow?` (max 60, i18n) — sopratitolo uppercase spaced
- `title?` (max 80, i18n) — titolo principale serif
- `tagline?` (max 160, i18n) — sottotitolo corsivo sotto il titolo
- `items[0–6]`: `label` (max 60, i18n), `mediaId?` (shared), `imageAlt?` (max 160, i18n), `categorySlug` (max 80, shared), `ctaLabel?` (max 60, i18n)
- Defaults: Case in campagna / Case in città (`case-in-campagna`, `case-in-citta`); array vuoto → sezione nascosta sul web
- Ripristina la navigazione per categoria rimossa per errore con `categoryShowcase`; estetica sobria (intestazione editoriale + griglia rettangolare, no maschere a pietra)

## Branding / tipografia (v0.19.0)

- `fontSans`: Minion Pro (default, self-hosted), Montserrat, Nunito Sans, Inter, DM Sans
- `fontHeading`: Cormorant Garamond (default), Playfair Display, Libre Baskerville, Source Serif 4
- CSS vars `--font-sans` / `--font-display` da `scalarsToCssVars`

## Pagine M2 — Chi siamo (v0.14.0 / v0.30.5 / v0.30.7)

`chi-siamo`: `hero`, `imageSlideshow`, `stickySplits`, `team`, `cta`, `faq`.

Defaults: hero → slideshow → stickySplits → team → cta → faq (IT|EN).

- `imageSlideshow`: 2–8 slide (`mediaId?`, `imageAlt?`, `caption?`), `autoplayMs?` — full-viewport
- `stickySplits`: `items[1–12]` (ex N× `split`); `hero.subtitle` max 600
- **v0.30.7:** rimossa sezione `stats` (refuso); `hero.videoMediaId` resta nello schema ma è **solo homepage** (BO lo nasconde su Chi siamo)
- Immagini shared (`mediaId`) su slideshow / stickySplits / team; upload folder `cms/chi-siamo/`
- **v0.36.0:** `team.bio` max **1500** (ex 500)

## `virtual-tours` (v0.26.0)

- `pageHeader` + `youtubeGallery` (`playlistId`, `pageSize`, `columns`, `subscribeChannelUrl`, `subscribeLabel`)
- Defaults: playlist Norton Tanzarella `UU2weLZdp6gU82cmEb2URPvA`, 15/pagina, 3 colonne

## `property-finder` (v0.30.6)

`pageHeader` + `itinerary` + `statement` + `destinations` + `cta`. Ordine locked. Defaults IT|EN (copy mandato). Upload in `cms/property-finder/`.

- `pageHeader.eyebrow?` (max 40) — sopratitolo small caps; `mediaId?` ritratto 4:5 (non full-bleed)
- `itinerary`: `eyebrow?`, `title?`, `items[3–6]` (`title` max 40, `body` max 280)
- `destinations`: `eyebrow?`, `title?`, `lead?`, `outro?`, `items[2–6]` (`name`, `caption?`, `mediaId?`, `imageAlt?`)
- Web: view dedicata (non sticky, non hero Contatti); CTA apre modale form
- Lettura: `migratePropertyFinderBriefing` (titolo brochure → nuovi defaults; preserva `mediaId`); `richText` legacy droppato

## `sell-with-us` (v0.33.1)

`sellHero` + `sellMethod` + `valuationLead` + `socialReach`. Ordine locked. Defaults IT|EN (landing mandato / luxury, traffico ads). Upload in `cms/sell-with-us/`.

- `sellHero`: `title`, `titleHighlight?`, `subtitle?`, `mediaId?`, `imageAlt?`, `primaryCta.label`
- `sellMethod`: `title`, `intro?`, `bullets[1–6]`, `closing?`, `youtubeUrl` (shared)
- `valuationLead`: `title`, `mediaId?`, labels/placeholders Nome/Telefono/Email/Località, `submitLabel`
- `socialReach`: `title`, `items[2–6]` (`value`, `decimals?`, `unit?`, `suffix?`, `label`), `quote`
- Lettura: `migrateSellWithUsPage` — stickySplits/hero/richText/cta legacy → defaults; copy performance v0.33 (`Vuoi vendere casa più velocemente` / EN) → defaults luxury preservando `mediaId` / `imageAlt` / `youtubeUrl`

`immobili-index` (v0.24.0): `pageHeader` + `cta` (reorderable); CTA defaults verso `/sell-with-us` (frase / didascalia / immagine / pulsante).

## Layout header (v0.8.1 / nav v0.30.4)

- `headerCta` — Contattaci
- `headerNav` include «Vendi con noi» (`/sell-with-us`)
- `headerSecondaryCta` — stesso path, usato nel footer (dedupe); `mergeHeaderNav` esclude solo `headerCta`

## Menu overlay (v0.22.0)

- `menu.mediaId?` (shared) — immagine pannello fullscreen; upload `brand/`
- `menu.quote` (max 240, i18n) — frase sull’immagine
- `menu.attribution?` (max 80, i18n)
- `collectMenuMediaIds(menu)` — UUID referenziati
- Non duplica `headerNav` / loghi / `organization`

## `cta` (v0.21.0)

- `title`, `description?`, `button`
- `mediaId?` (shared) — immagine sfondo full-bleed
- `imageAlt?` (max 160, i18n) — testo alternativo

## Media sezioni

- Sezioni `hero` / `split` / `team` / `cta`: campo `mediaId` (uuid)
- `split` / `team` / `cta`: `mediaId` opzionale
- `collectPageMediaIds(document)` — UUID referenziati nelle sezioni

## Branding scalars — `propertyWatermark` (v0.28.0, persistenza logo v0.30.3)

- `propertyWatermark.enabled` (boolean, default `false`)
- `propertyWatermark.mediaId?` (uuid → `media_assets` in `brand/`) — persistito anche se `enabled=false`; obbligatorio se `enabled=true`
- `collectBrandingMediaIds(scalars)` — loghi + filigrana
- Backend applica filigrana al caricamento immagini `context=immobili` (non retroattivo)

## Branding scalars — `maintenance` (v0.34.0)

- `maintenance.enabled` (boolean, default `false`) — switch immediato su `cms_settings.scalars`
- `maintenance.retryAfterSeconds` (int, default `3600`, range 60–604800) — header `Retry-After` sulle risposte 503
- Non è una pageKey; il sito pubblico risponde 503 sullo stesso URL (vedi workspace `docs/cms-requirements.md`)
- v0.30.3: `normalizeSettingsScalars` non elimina `mediaId` quando lo switch è spento

## Hero video (v0.16.0)

- `hero.videoMediaId?` (uuid shared) — sfondo full-bleed homepage
- Sezione `videoShowcase` **rimossa** (v0.15 → v0.16); migrare `videoMediaId` sull’hero in backoffice

## `featuredCollection`

- `collectionKey`: solo `immobili`
