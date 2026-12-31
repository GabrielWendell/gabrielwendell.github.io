# gabrielwendell.github.io

Static source for Gabriel Wendell's academic website. The site is served from
the repository root; no build step is required to deploy the already-generated
HTML pages.

## Scientific blog — Phases I–IV

Open `blog.html` for the redesigned scientific blog. It includes a featured
series, a companion link to the Fourier Zoo, a searchable catalogue with
topic/format/technical-level/tag filters, and curated thematic collections.
The nine original article URLs are unchanged. The article enhancements share
a common stylesheet and script; the original equations, code, references,
figures, interactive demonstrations, and downloads remain in their original
HTML files.

### Publishing or curating a post

1. Copy `blog/post-template.html` to a distinct, stable article filename;
   write the article and retain the common article CSS/JavaScript, site
   navigation, and mascot includes. Give major headings unique, descriptive
   IDs where practical (existing IDs should not change).
2. Add the article to `blog/catalog.js`. Use a unique ID matching its filename
   stem and site-root-relative `path`; supply the title, excerpt, publication
   month, display date, topics, format, level, searchable tags, cover image
   with alt text, estimated reading minutes, prerequisites, related article
   IDs, and any collection IDs. Keep the articles in newest-first order.
   Reading times are approximate and do not include time spent running
   experiments or solving derivations.
3. If applicable, add the new ID to a collection's ordered `postIds` array.
   The corresponding post entry's `collectionIds` must include that collection.
   Use the featured collection ID to select the homepage feature.
4. Add the resource links and citation data to `blog/resources.js` (do not invent
   unavailable data, notebooks, or download links). If relevant, associate the
   article with an experiment in `playground/labs-data.js` and a concept in
   `atlas/atlas-data.js`. From the repository root, regenerate the static blog and collection pages
   so that people without JavaScript and search engines can browse them:

   ```bash
   node scripts/build-blog-index.cjs
   node scripts/build-collections.cjs
   node scripts/build-discovery.cjs
   node scripts/build-explore-links.cjs
   ```

5. Run the blog and existing site regression tests, preview locally, and
   commit the catalogue, generated HTML, and any new article assets.

   ```bash
   node --test tests/*.cjs
   ```

The generators require only Node.js, with no npm installation. The cover
art for five articles is committed as PNG; if you want to regenerate those
illustrations, run `python blog_assets/covers/generate_covers.py` with
NumPy and Matplotlib available. Four other cards reuse existing scientific
figures. The shared article enhancement is loaded by the reusable template.
Reading mode is opt-in and can be exited with the visible toggle or Escape,
restoring the normal navigation and Betti.

All four generators also
support `--check` to detect stale generated output without rewriting files.
For a local preview from the repository root, start `python -m http.server 8000`
and visit `http://localhost:8000/blog.html`. The original article HTML remains
readable without JavaScript; enhanced navigation, search, and interactive
experiments require JavaScript.

The blog uses only static files and browser-side JavaScript. It does not
introduce a database, server, analytics service, or account requirement.
The original GitHub Pages hosting workflow is unchanged. Existing third-party
MathJax/Prism dependencies remain as used by their respective articles.


## Scientific blog — Phases V–VIII

This extension retains the original nine article URLs, site style, Fourier Zoo,
and the Phase I–IV catalogue, collections, reading mode and article features.

- **V — Reproducibility and discovery:** each article has an index of available
  supporting material and a citation/BibTeX panel. The finite-field notebook
  is available in `notebooks/finite-field-counts.ipynb`. Article metadata,
  RSS (`feed.xml`), `sitemap.xml` and `robots.txt` are static files; regenerate
  the metadata and discovery files whenever the catalogue changes. The
  notebook is a self-contained illustration, not a rerun of other articles'
  computations. Publication dates retain their known precision.
- **VI — Scientific Playground:** `playground.html` links the existing Fourier
  Zoo and five new interactive browser laboratories in `playground/labs.html`.
  The Ising Lab uses a finite square-lattice Metropolis simulation; the Topology
  Lab computes finite Vietoris–Rips H0/H1 over a small point cloud; the Chaos
  Lab explores the logistic map; the MHD Lab illustrates a linear Alfvén wave
  in ideal MHD; the Exoplanet Lab uses a uniform-brightness stellar disk and
  a delay-coordinate embedding. These are pedagogical models with explicit
  assumptions, not observational fitting or production CFD tools.
- **VII — Betti as a scientific curator:** use the existing mascot button
  and open its curator tools for contextual reading, experiments, prerequisites,
  glossary search and a rotating set of challenges. No account, backend or
  generative service is involved.
- **VIII — Knowledge Atlas:** `knowledge-atlas.html` provides a searchable
  graph of topics, concepts, article and collection entries, experiments and
  selected research projects. It has overview/focus views and shareable
  selected-node URLs. The graph is a curated thematic map, not a citation
  network or a formal statement of mathematical implication. The detailed
  connection list exposes all first-hop links even when the visualization
  limits the number of visible nodes.

The existing static GitHub Pages workflow is unchanged. To maintain the new
features, edit the following data sources:

| Path | Purpose |
| --- | --- |
| `blog/catalog.js` | Article and collection catalogue |
| `blog/resources.js` | Verified article resources and citation metadata |
| `playground/labs-data.js` | Laboratory catalogue, topics and related articles |
| `atlas/atlas-data.js` | Curated concepts, research entries and thematic edges |
| `scripts/build-discovery.cjs` | Rebuild static resource panels, metadata, feed and sitemap |
| `scripts/build-explore-links.cjs` | Rebuild reciprocal blog/lab/Atlas links |

Run all four generators from the repository root, followed by their
`--check` modes and `node --test tests/*.cjs`. Serve the site locally using the
instructions below and review `blog.html`, `playground.html`,
`playground/labs.html`, and `knowledge-atlas.html` on desktop and mobile.
No added npm or server dependencies are required.

## New article and experiment: Can a Fluid Solve a Maze?

- Article: `blog/can-a-fluid-solve-a-maze.html` — derivation of thin-gap Darcy/Hele–Shaw flow, continuum and discrete boundary-value problems, graph Laplacians, conservation, energy and resistance, exact path algorithms, and numerical results.
- Standalone laboratory: `playground/maze-physics.html` — edit walls, terminals and permeability, load four analytical presets or generate a seeded maze, inspect pressure/flux, compare BFS, Dijkstra and a greedy positive-flow route, and export JSON. The numerical kernel is `playground/maze-core.js`.
- Reference reproduction: `python_codes/maze_physics/experiments.py` uses an independent SciPy sparse direct solve; browser and Python fixtures are checked in `tests/test_maze_reproduction.cjs`.

The experiments are dimensionless **steady scalar pressure-flow networks**, not full Navier–Stokes or transient dye transport. All original posts and experiments are retained. The new article/laboratory are linked on the homepage, blog, Playground, Knowledge Atlas, sitemap, RSS feed and Betti's curator.

From the repository root, optionally regenerate the numerical figures and reference results:

```bash
python -m pip install -r python_codes/maze_physics/requirements.txt
python python_codes/maze_physics/experiments.py
node --test tests/*.cjs
```

If changing the JavaScript preset geometry, regenerate `python_codes/maze_physics/presets.json` to match before recomputing the Python results. The reproduction tests reject inconsistent geometries or numerical outputs. Static-site generators are unchanged.

## CNN time-series classification post

The post **1D versus 2D CNNs for Time-Series Classification** is available at
`blog/cnn_1d_vs_2d_time_series.html`. It is listed in `blog.html`, appears
in the homepage news, and follows the finite-fields article in the post
navigation. Its original article date, November 21, 2026, is retained.

| Path | Purpose |
| --- | --- |
| `blog/cnn_1d_vs_2d_time_series.html` | Article, including the pretypeset SVG equations |
| `blog_assets/cnn_time_series/post.css` | Article-specific styles, loaded after the shared `style.css` |
| `blog_assets/cnn_time_series/*.svg` | Five figures used by the article; the existing PNG copies are also retained |
| `blog_assets/cnn_time_series/results.json` | Recorded configuration, timings, training histories, and scores |
| `python_codes/cnn_time_series/experiments.py` | Downloadable experiment script |
| `python_codes/cnn_time_series/requirements.txt` | Tested Python dependencies |
| `files/cnn_time_series/cnn_1d_vs_2d_blog_package.zip` | Complete companion package, including editable text, code, figures, and raw results |

The article uses the website's shared navigation, footer, fonts, and background.
Its mathematical content and numerical results are preserved from the approved
draft. The equations are pretypeset, so the article does not require a client
MathJax download. Figure and download URLs are relative to the repository root.

For full numerical reproduction, download and extract the companion ZIP and
follow its README. It contains the supporting scripts and per-seed predictions
in addition to the files exposed individually on the website.

## Von Neumann elephant blog series

The two articles appear in the featured collection in reading order (Part I, then Part II), and in the searchable article archive.
Both use the shared site navigation, styling and Betti mascot. Each article links
to its companion and back to the blog index.

| Path | Purpose |
| --- | --- |
| `blog/von-neumann-elephant-part-1.html` | History, overfitting, parsimony and interactive polynomial fitting |
| `blog/von-neumann-elephant-part-2.html` | Fourier contours and the animated elephant, owl, fox and whale |
| `blog_assets/von_neumann_elephant/post.css` | Scoped styles shared by both articles |
| `blog_assets/von_neumann_elephant/animals.js` | Fourier reconstruction and animal animation controls |
| `blog_assets/von_neumann_elephant/overfitting.js` | Fixed reproducible regression data and interactive plots |
| `python_codes/von_neumann_elephant/*.py` | Downloadable NumPy / Matplotlib examples |

The interactive plots and animations run in the browser without a backend.
MathJax and Prism use the same CDNs as the post template. To verify locally,
serve the repository as documented below, then visit the two cards. Try the
polynomial degree control, animal harmonic sliders, amplitude, pause and reset;
check navigation, code copying and mascot behavior.

## Playground: the Fourier Zoo

Open `playground.html` or `playground/fourier-zoo.html`. The independent, client-side
exhibit contains eight animal profiles (the four original blog animals plus a
butterfly, jellyfish, octopus and seahorse), a searchable catalogue, Betti's
curator challenges, harmonic and motion controls, spectrum/RMS diagnostics,
a proper-crossing indicator, an H₀ minimum-spanning-tree persistence inspector, an epicycle inspector, JSON/Python downloads,
a pairwise coefficient morph laboratory with a Fourier-descriptor PCA map, and a pointer/keyboard creature builder.

| Path | Purpose |
| --- | --- |
| `playground.html`, `playground/fourier-zoo.html` | Hub and exhibit |
| `playground/zoo-data.js` | Animal metadata and ordered perimeter landmarks |
| `playground/fourier-core.js` | Pure Fourier, normalization, alignment and deformation algorithms |
| `playground/zoo-view.js` | Responsive Canvas 2D rendering |
| `playground/zoo-app.js`, `playground/hub.js` | Interactive state and catalogue |
| `playground/playground.css` | Scoped Playground styles |
| `tests/test_fourier_zoo.cjs`, `tests/test_fourier_zoo_app.cjs` | Numerical and mocked interaction regression checks |

To run the tests from the repository root:

```bash
node tests/test_fourier_zoo.cjs
node tests/test_fourier_zoo_app.cjs
node tests/test_mascot.cjs
```

The profiles reproduce the blog's elephant formula and source landmark sets. The
new animals are original schematic drawings. The fixed Fourier truncation
applies to stationary contours, not the pointwise animated deformations; eyes
and other decorative marks are not fitted coefficients. The morph lab aligns
unit-RMS, arc-length-resampled outlines by proper rotation and cyclic shift.
A sampled segment-crossing count does not establish a persistent-homology
invariant. The H₀ inspector computes finite merge thresholds from a Euclidean MST;
it does not compute H₁. The illustrative PCA map uses descriptors aligned to the
elephant and is not a biological taxonomy. Python exports reconstruct the stationary selected cutoff and support the same
illustrative deformation via `python creature.py --animate`.

The playground runs without a backend or new external libraries. Browser motion
is opt-in, respects reduced-motion preference changes, and pauses when leaving
an experiment. Custom drawings are kept in memory and downloaded only when
requested; they are not uploaded or permanently added to the catalogue.
Use the local server below to check visual layout and the controls.

## Preview locally

From the repository root, run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/blog.html` and select the CNN article. Check the
contents links, full navigation, figures, and companion downloads. Local file
and anchor checks were completed during integration; a browser preview was
unavailable in the editing environment.
