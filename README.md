# Film Atlas — 世界胶卷图鉴

An independent course prototype using D3.js and real Film Packaging Archive records. Static HTML/CSS/JavaScript, ready to host on GitHub Pages; no backend or API key is needed.

[中文](https://dxxnomore.github.io/film-atlas/) · [English](https://dxxnomore.github.io/film-atlas/en.html)

Both editions share the same catalogue, prices, charts and illustrations. A language switch transfers the active filters and price settings within the same tab.

GitHub Pages serves the root of the `gh-pages` branch. The source lives on `main`. To publish an update after committing changes to `docs/` on `main`, run `git push origin main` and then `git subtree push --prefix=docs origin gh-pages`. Check the Pages deployment in GitHub Actions before sharing the updated site.

## Preview

Serve `docs/` with a static HTTP server. The site uses local data, D3, map geometry and downloaded archive thumbnails. Do not open `index.html` with file:// because browsers restrict local JSON requests.

## Data

Run `python3 prepare_data.py` to regenerate the dataset from `raw/packaging.csv`, `raw/sheet-films.json`, `raw/retail-rolls.json`, `raw/origin-review.json` and `raw/catalogue-supplement.json`. The code merges matching product/specification records, retains unknown values and original archive IDs, preserves ISO ranges, and keeps raw process labels. Brand origins are a separate manually curated reference table; they do not assert the manufacture location of any product. See the in-app data explanation for scope and limitations.

The 690 catalogue entries cover 112 brands, 19 formats and 24 countries and territories. Of 164 previously unresolved entries, 132 have documented assignments, 26 have provisional assignments and 6 remain unresolved. Provisional records are flagged in the treemap, film details and exports. The unresolved index lists the remaining brands. See `docs/data/brand-origins.csv` for evidence `raw/retail-rolls.json` and `raw/origin-review.json` for the brand review and edition-specific notes.

Source data and educational packaging scans: https://github.com/dekuNukem/Film-Packaging — dekuNukem and contributors. Source snapshot 2026-11-09, retrieved 2026-11-25. Packaging and image rights belong to the respective rights holders; the source archive MIT license applies to non-image code only. Contributor attribution appears in each film detail.

The December 9 supplement documents 57 additional product formats in `raw/catalogue-supplement.json`, including six Fujifilm sheet-film SKUs with JAN codes. Candidate models were checked using The Big Film Database, Photographic Film Index and Every Film Ever. Manufacturer specifications take precedence when catalogues disagree. The catalogue does not assert continuous production or current stock. The DX file is a reference and is not bulk-imported. DX Database and Every Film Ever use CC BY-SA 4.0. Each supplemented specification has its own source link.

D3: https://d3js.org/ (ISC license included). Basemap: https://github.com/holtzy/D3-graph-gallery/blob/master/DATA/world.geojson . Historical origins are placed using contemporary geography; the map is illustrative and is not a map of factory sites or historical borders.

## Selection edition, December 6, 2026

The two-level D3 treemap groups records by historical brand origin, then by brand. Area counts archived product and format entries. The Natural Earth projection in the masthead is decorative. The treemap, process and ISO bubble chart, catalogue and price comparison share a filter state.

## Prices and historical sources

The 2026-12-09 snapshot in `docs/data/prices.json` contains 5,001 records for 182 catalogue IDs. Current prices cover 166 IDs with 3,918 retail and 57 official offers. Another 931 records are unavailable or backordered and 95 are historical. Each record includes its product link or historical source. Stock flags describe the retrieved listings and can change. Commercial search results can be older than the collection date. Always consult the linked product page before buying.

Use `python3 price_audit.py` to validate the data. The optional argument `--csv prices.csv` exports the complete snapshot. The website exports the current catalogue selection with all periods and currencies. The optional argument `--check-online` checks 453 stable product variant IDs against public store catalogues and prints proposed changes as JSON. Review the sizes, counts and market before updating the data. A missing listing can result from pagination or a network failure. Nothing is changed automatically. The remaining records require manual review.

The [rolllog API](https://rolllog.io/docs) contributes 3,554 observations from 68 stores, checked on December 7–8, 2026. The import matches the brand, model and format, then checks the roll count or the sheet count per box. It keeps 36-exposure listings for 135, and excludes unclear variants and observations marked stale by rolllog. Each imported row records the store country, product link, original currency, observation date and source. Existing comparable offers from the same shop and package count are kept, unless a new observation confirms stock for a previously unavailable listing. Rolllog offers are identified in the price panel and CSV export.

A quote belongs to one film and format. For 135 only 36-exposure rolls qualify. The count for 135 and 120 is the number of rolls or the minimum purchase for a quantity discount. The count for 4×5 and 8×10 is the number of sheets in one box. The `cents` field stores the total in hundredths of USD, GBP, CNY, JPY or CZK. Divide by `qty` before ranking by unit price. Converted references are flagged and restricted to current prices. No shipping or extra checkout fees are added. British prices may include VAT.

Historical prices use searchable catalogue text from the B&H photography editions of summer 2017, winter 2018, winter 2019 and summer 2019, plus the 2019 invoice and 2020 list prices reported by Johnny Martyr. The original catalogue PDFs could not be opened directly during collection. Edition names and PDF page references are included with the quotes. These are nominal observations, without inflation adjustments. Unavailable and historical observations do not compete for the lowest listed price.

## Combined film finder

Choose 135, 120, 4×5, 8×10 or any of 15 other formats. Each bubble groups the matching records by processing method and marked ISO. The diameter uses a square-root scale with a minimum for legibility. The printed count is exact. Expand the ISO axis to see every speed, range and missing-value group. Row and column labels support partial selection.

Hover or keyboard focus previews packaging and names. Click or press Enter to pin the matching list and update the other views. While pinned, neighbouring bubbles show thumbnail tooltips. A second click or Escape clears the process and speed. Switching formats retains compatible filters. The clear button also clears the format.

## Sheet film supplement

The catalogue now contains 690 entries across 19 formats. It includes 601 archive entries and six additional retail roll formats. The original retail supplement added 15 four-by-five and 11 eight-by-ten entries for ILFORD, Kodak and Foma. Each record has a retail product reference, a product photo URL and an attribution. Sources include Analogue Wonderland and Glazer’s Camera. The ILFORD sheet film catalogue is at https://www.ilfordphoto.com/black-white-film/sheet-film . Some listings share representative packaging across sizes. Consult the format field and the product link for size. The product photographs remain the property of their respective owners.

The supplement is separate from the packaging archive statistics. The price comparison covers all 26 original retail supplement entries. One has only unavailable prices in this snapshot.

## Model comparison and cartons

Each column is a filtered stock. Points are individual retailer records. Horizontal displacement within a column prevents collisions. Vertical position uses exact unit price or the selected whole-box price. The default normalizes multipacks and quantity discounts by roll. The single-roll filter removes them. The film label selects its offer list, and each point links to its source.

Packaging uses the available retailer or manufacturer box photograph, then the original flat archive scan. The application does not reconstruct cartons from archive artwork. A supplementary specification without a verified packaging image shows the film name. Photo and specification sources are credited separately.

## Brand and regional prices

One chart combines local brand and retailer listings. A stock’s representative amount prioritizes the official store, then B&H, then a local seller, with bulk discounts ranked after ordinary packs. All matching local offers remain visible. A hollow marker means no matching local offer was found. It uses a single overseas quote converted at the ECB reference rates in prices.json. Switch to local-only to hide these points. Prices are observed snapshots and can vary by region, tax, stock and promotion.

Seven markets are available (China, US, Japan, UK, Czechia, the euro area and Canada). Automatic selection on HTTPS tries the same-origin country trace and then https://api.country.is/ without credentials or a referrer. The external service sees the connection IP. The app stores no IP. Unsupported countries default to US. If lookup fails or the page is offline, a timezone estimate or US default is labelled. Manual market selection is saved locally and disables lookup until automatic selection is restored.

The China chart includes 62 Taobao and Tmall observations from public indexes and 43 quotes checked on Taobao product pages for 22 catalogue entries. When at least three distinct verified Taobao stores offer a comparable item, the chart shows the median of their observed regular prices and keeps the source links and individual quotes. Roll medians use single rolls. Sheet medians use the per-sheet price or compare boxes with the same sheet count. Observed promotions and shipping to Shanghai are shown separately when captured. The optional manual form saves personal CNY observations only in local browser storage. Both price exports omit personal entries. Run node market_test.cjs to check region selection and coverage.


The [Kodak ISO 400 example](https://dxxnomore.github.io/film-atlas/?brand=Kodak&iso=400&format=135&market=CNY#prices) opens the 135 comparison for China. It leaves the visitor’s saved market unchanged. The December 7 update adds local 36-exposure listings for Portra 400, Tri-X 400 and T-MAX 400. The Portra retailer explicitly quotes a single roll from a five-pack. Older observations retain their individual dates.

### Contact sheet edition

The Chinese and English pages share the same filters and data. Select a package to mark it. Select the caption to open the record. “Marked only” intersects the current filters with the marked films, including for export and price comparison. Marks carry over through the language control in the same tab. They are cleared by a full reload. Perforated borders frame each view. The upper edge carries the step number and name, and the lower edge carries the matching frame code. The contact sheet is the only layout on the live site.

The unchanged source and published trees from before this update are tagged `film-atlas-before-contact-sheet` and `pages-before-contact-sheet`. They correspond to commits `86ad652` and `80b1dde`. Restore the versioned files from the source tag in a new commit for a full rollback, then publish the matching docs subtree.
