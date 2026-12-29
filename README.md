# Juan Carlos Bayocot portfolio

Static HTML, CSS and browser JavaScript. No package installation or site build is needed.
Run `python3 -m http.server 4618 --bind 127.0.0.1` from this directory and open http://127.0.0.1:4618/.
Vercel serves the root. Keep secrets and private material outside it.
The retired React, Three.js and Tailwind build is recoverable from commit 788ee7c.

## Add a case study

1. From the repo root, run `node new-study.mjs --blank > ../study.json` with an unused draft filename. Only the authoring helper requires Node.
2. Fill in the draft. Use a lowercase hyphenated slug, short summary for Selected work, headline, your role, problem, work, concrete steps, verified result and HTTPS source. For each screenshot enter a path under `assets/screens/` and a descriptive caption. Use three approved images with matching aspect ratios. Explain which screens are public references or prototypes. Never publish private screenshots or invented results.
3. Run `node new-study.mjs ../study.json` once. This creates an HTML page, adds the homepage preview and structured reference, and updates sitemap.xml locally. It refuses to overwrite an existing page.
4. Edit the resulting HTML directly. Add source notes and limitations. Customize the .study-SLUG palette in showcase.css and the homepage identity in product.css. Check the CV and services page if the work affects them.
5. Compare desktop, tablet and phone screenshots, test the preview, keyboard navigation, reduced motion, gallery and source links. Check the diff before publishing. The helper never pushes or submits URLs.

## Attribution

Actionairy uses https://www.actionairy.com/favicon.svg and public App Store images (6748028096). Setmaker uses https://setmaker.co/img/icon-logo.png. Keep public product visuals labeled as context. Retain THIRD_PARTY_NOTICES.md for the earlier design and font licenses under assets/.

## Task verification experiment

See [VERIFIER.md](VERIFIER.md) for setup, failure modes and tests. A static server alone cannot run the API. After installing the development requirements, serve the private preview from the repository root with

    python -c 'from api.verify import app; from fastapi.staticfiles import StaticFiles; import uvicorn; app.mount("/", StaticFiles(directory=".", html=True)); uvicorn.run(app,host="127.0.0.1",port=4620)'

Open http://127.0.0.1:4620/agent-workflow-verification.html. Refresh the public Python source download after code changes with

    python -c 'from zipfile import ZipFile,ZIP_DEFLATED; z=ZipFile("assets/task-verifier.zip","w",ZIP_DEFLATED); [z.write(p) for p in "api/verify.py tests/test_verify.py requirements.txt requirements-dev.txt VERIFIER.md".split()]; z.close()'
