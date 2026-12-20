# Taste of Tunisia

## Run on Windows PowerShell 5.1

Start Docker Desktop in Linux container mode. From the project root run

```powershell
Set-Location E:\nginx_app
docker compose config
docker compose up --build -d
docker compose ps
docker compose logs --tail 20
Invoke-RestMethod http://localhost:8080/health
```

Open http://localhost:8080/ or a direct link such as http://localhost:8080/#dish/brik. Stop with `docker compose down`.

## Rebuild the static directory and verify

Use Node.js 20.20 or newer for the development tools. Docker can run directly from the supplied files. After source or dependency changes, regenerate the assets before rebuilding the image.

```powershell
npm.cmd ci
npm.cmd run build
node_modules\.bin\playwright.cmd install chromium firefox webkit
docker compose up --build -d
npm.cmd test
node scripts/screens.js
$env:CHROME_PATH = node -p "require('playwright').chromium.executablePath()"
node_modules\.bin\lighthouse.cmd http://localhost:8080 --quiet --chrome-flags="--headless" --output=json --output-path=./.lighthouse.json --only-categories=performance,accessibility,best-practices,seo
```

The static artifact is `public/`. Serve it over HTTP so Fetch can load the catalog. The build supplies ignored copies of the source JSON and photos. Docker copies those sources directly into /site alongside the checked-in frontend, generated sizes, WebP variants, fonts and scripts. Keep the filenames, spaces, accents, UTF-8 encoding and case intact. Set the host's error document to 404.html when using a different HTTP server.

## Catalog provenance

The initial local input stopped after the opening brace of the Bambalouni description. During inspection it changed to a fragment starting with the Arabic tajine name. The tracked repository history had no catalog and the linked repository returned HTTP 404 for the file. `opening-fragment.txt` reconstructs the observed beginning and `original-fragment.txt` is the saved later file.

The root `food.json` contains the recovered Assida, Baklawa, Tajine, tea and Zlabia descriptions in three languages. It also keeps the observed Bambalouni names. Four additional English descriptions came from the legacy HTML for Brik, Couscous, Lablabi and Ojja. The other 77 descriptions are new editorial copy. Unavailable IDs and names were inferred from the photographs, filenames, legacy HTML and brief. Review those against the complete source if it becomes available. In particular, hallem.png is interpreted as Hlalem and bezin kalia.jpeg is described conservatively from the picture. Validation checks completeness and exact paths. It cannot certify equivalence to missing data.

The four coastal associations follow the supplied examples. They indicate local connections, without claims of exclusive origin. The map uses [Natural Earth 1:10m country geometry](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson) in a local equirectangular projection. [Slow Food's Tunisian pasta guide](https://www.fondazioneslowfood.com/wp-content/uploads/2023/09/Tunisia_Libretto.pdf) provides context on Hlalem. All photographs are the supplied originals or smaller WebP encodings. The smallest originals have limited sharpness on high-density screens.

## Files

- Root changes include food.json, package.json, package-lock.json, Dockerfile, docker-compose.yaml, nginx.conf, .dockerignore and .gitignore. The legacy server.js and tunisian-food.html are retained outside the production image.
- public/index.html, 404.html, robots.txt, favicon.svg, olive.svg, tile.svg and tunisia.svg define the pages and artwork.
- public/css/site.css, js/main.js, js/icons.js, js/data.js, js/motion.js, metadata.json and locales/{en,fr,ar}.json implement the interface.
- public/fonts contains locally hosted Fontsource files and licenses. public/vendor contains GSAP and ScrollTrigger with their distribution notices. public/optimized and sizes.json are generated.
- scripts/build.js, validate.js, images.json and screens.js handle assets, the exact source inventory and captures.
- playwright.config.js and tests/*.spec.js run browser checks against the container. screenshots/ contains the eight requested views.

