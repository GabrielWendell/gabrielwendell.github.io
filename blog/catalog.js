/* Blog catalog: edit this one place when publishing a post or curating a collection.
 * Content paths are relative to the website root, not to this script. The array
 * is newest-first; same-month posts retain their intended display order. Dates
 * here have month precision; individual articles retain their original dates.
 */
window.BLOG_CATALOG = {
  "featuredCollectionId": "von-neumann-elephant",
  "posts": [
    {
      "id": "can-a-fluid-solve-a-maze",
      "path": "blog/can-a-fluid-solve-a-maze.html",
      "title": "Can a Fluid Solve a Maze?",
      "excerpt": "From the Hele–Shaw approximation and graph Laplacians to an interactive maze: derive steady pressure-driven flow, verify conservation, and find out why the most conductive route need not be the shortest.",
      "date": "2026-12-31",
      "dateLabel": "December 31, 2026",
      "topics": [
        "Fluid Dynamics & MHD",
        "Mathematical Physics",
        "Scientific Computing",
        "Scientific Curiosities"
      ],
      "type": "Interactive experiment",
      "level": "Advanced",
      "tags": [
        "fluid-dynamics",
        "hele-shaw",
        "graph-theory",
        "finite-volume",
        "numerical-methods",
        "scientific-computing"
      ],
      "cover": {
        "src": "blog_assets/maze_physics/cover.png",
        "alt": "Pressure gradient and dominant flow through the high-permeability detour of a maze"
      },
      "readingMinutes": 28,
      "prerequisites": [
        "Vector calculus",
        "Linear algebra",
        "Basic graph theory"
      ],
      "related": [
        "topological_light_curves",
        "why-cant-i-take-my-underwear-off-topologically",
        "von-neumann-elephant-part-1"
      ],
      "collectionIds": []
    },
    {
      "id": "von-neumann-elephant-part-2",
      "path": "blog/von-neumann-elephant-part-2.html",
      "title": "Drawing a Mathematical Menagerie: From Von Neumann’s Elephant to Fourier Animals",
      "excerpt": "Reconstruct the classic elephant and create an owl, fox, and whale using Fourier descriptors, interactive harmonic controls, and animated contour deformations.",
      "date": "2026-12",
      "dateLabel": "December 2026",
      "topics": ["Topology & Geometry", "Pure Mathematics", "Scientific Computing"],
      "type": "Interactive experiment",
      "level": "Intermediate",
      "tags": ["fourier-analysis", "geometry", "scientific-computing"],
      "cover": {"src": "blog_assets/covers/fourier-menagerie.png", "alt": "Fourier contours of an elephant and an owl"},
      "readingMinutes": 13,
      "prerequisites": ["Basic Fourier series", "Complex numbers"],
      "related": ["von-neumann-elephant-part-1", "topological_light_curves", "cnn_1d_vs_2d_time_series"],
      "collectionIds": ["von-neumann-elephant"],
      "seriesPart": 2
    },
    {
      "id": "von-neumann-elephant-part-1",
      "path": "blog/von-neumann-elephant-part-1.html",
      "title": "The Elephant in the Room: Von Neumann and the Art of Overfitting",
      "excerpt": "From a famous joke in theoretical physics to overfitting, the bias–variance trade-off, Occam's razor, and an interactive experiment on polynomial regression.",
      "date": "2026-12",
      "dateLabel": "December 2026",
      "topics": ["Machine Learning", "Mathematical Physics", "Scientific Computing"],
      "type": "Interactive experiment",
      "level": "Intermediate",
      "tags": ["machine-learning", "overfitting", "mathematical-physics", "philosophy-of-science"],
      "cover": {"src": "blog_assets/covers/overfitting.png", "alt": "Low- and high-degree polynomial fits to noisy observations"},
      "readingMinutes": 13,
      "prerequisites": ["Basic functions and regression"],
      "related": ["von-neumann-elephant-part-2", "cnn_1d_vs_2d_time_series"],
      "collectionIds": ["von-neumann-elephant", "mathematics-of-learning"],
      "seriesPart": 1
    },
    {
      "id": "cnn_1d_vs_2d_time_series",
      "path": "blog/cnn_1d_vs_2d_time_series.html",
      "title": "1D versus 2D CNNs for Time-Series Classification",
      "excerpt": "Compare numerical sequences and pixel plots through information-preserving encodings, computational bounds, and reproducible CNN experiments on synthetic time series.",
      "date": "2026-11",
      "dateLabel": "November 2026",
      "topics": ["Machine Learning", "Scientific Computing"],
      "type": "Technical article",
      "level": "Advanced",
      "tags": ["machine-learning", "time-series", "cnn", "scientific-computing"],
      "cover": {"src": "blog_assets/cnn_time_series/01_representations.png", "alt": "Numerical sequences and their reversible pixel plots"},
      "readingMinutes": 18,
      "prerequisites": ["Convolutional neural networks", "Linear algebra", "Time series"],
      "related": ["von-neumann-elephant-part-1", "topological_light_curves", "topological-representation-of-exoplanet-transits"],
      "collectionIds": ["mathematics-of-learning"]
    },
    {
      "id": "finite_field",
      "path": "blog/finite_field.html",
      "title": "Why Do Finite Fields Have Prime-Power Size?",
      "excerpt": "A combinatorial route from unique factorization to an Euler-product generating function, Möbius inversion, and the existence of irreducible polynomials of every degree over finite prime fields.",
      "date": "2026-09",
      "dateLabel": "September 2026",
      "topics": ["Pure Mathematics"],
      "type": "Mathematical essay",
      "level": "Advanced",
      "tags": ["finite-fields", "algebra", "number-theory", "generating-functions"],
      "cover": {"src": "blog_assets/covers/finite-fields.png", "alt": "A multiplication table modulo 7 illustrating finite-field arithmetic"},
      "readingMinutes": 9,
      "prerequisites": ["Abstract algebra", "Generating functions"],
      "related": ["why-cant-i-take-my-underwear-off-topologically", "von-neumann-elephant-part-2"],
      "collectionIds": []
    },
    {
      "id": "why-cant-i-take-my-underwear-off-topologically",
      "path": "blog/why-cant-i-take-my-underwear-off-topologically.html",
      "title": "Why Can't I Take My Underwear Off While Wearing Pants? (Topologically)",
      "excerpt": "A playful but rigorous investigation of an everyday puzzle using pair-of-pants surfaces, fundamental groups, knot theory, spatial graphs, Alexander duality, and ambient isotopy.",
      "date": "2026-09",
      "dateLabel": "September 2026",
      "topics": ["Topology & Geometry", "Pure Mathematics", "Scientific Curiosities"],
      "type": "Mathematical essay",
      "level": "Advanced",
      "tags": ["topology", "algebraic-topology", "knot-theory", "fundamental-groups"],
      "cover": {"src": "blog_assets/covers/topology-pants.png", "alt": "A stylized pair-of-pants surface with three boundary components"},
      "readingMinutes": 12,
      "prerequisites": ["Basic topology", "Fundamental groups"],
      "related": ["finite_field", "topological_light_curves", "von-neumann-elephant-part-2"],
      "collectionIds": []
    },
    {
      "id": "topological-representation-of-exoplanet-transits",
      "path": "blog/topological-representation-of-exoplanet-transits.html",
      "title": "A Topological Representation of Exoplanet Transits",
      "excerpt": "From a limb-darkened exoplanet transit light curve to a delay-coordinate point cloud and persistent homology, with an interactive demonstration and reproducible Python example.",
      "date": "2026-08",
      "dateLabel": "August 2026",
      "topics": ["Astrophysics", "Topology & Geometry", "Scientific Computing"],
      "type": "Interactive experiment",
      "level": "Advanced",
      "tags": ["tda", "exoplanets", "time-series", "persistent-homology"],
      "cover": {"src": "blog_assets/topological-exoplanet-transit/topological_exoplanet_transit.png", "alt": "Simulated transit light curve and its topological representation"},
      "readingMinutes": 16,
      "prerequisites": ["Light curves", "Delay embeddings", "Persistent homology"],
      "related": ["topological_light_curves", "topological_stellar_spectra", "cnn_1d_vs_2d_time_series"],
      "collectionIds": ["topological-representations"]
    },
    {
      "id": "topological_stellar_spectra",
      "path": "blog/topological_stellar_spectra.html",
      "title": "Topological Representation of Stellar Spectra",
      "excerpt": "How can an absorption spectrum be converted into a multiscale topological object? We build the construction from first principles and test it on a reproducible synthetic spectrum near the Mg I b triplet.",
      "date": "2026-08",
      "dateLabel": "August 2026",
      "topics": ["Astrophysics", "Topology & Geometry", "Scientific Computing"],
      "type": "Technical article",
      "level": "Advanced",
      "tags": ["tda", "stellar-spectra", "spectroscopy", "astrophysics", "persistent-homology"],
      "cover": {"src": "blog_assets/stellar-spectra-topology/stellar-spectrum-topology-overview.png", "alt": "A stellar absorption spectrum and the persistence of its topological features"},
      "readingMinutes": 16,
      "prerequisites": ["Stellar spectra", "Sublevel-set filtrations"],
      "related": ["topological_light_curves", "topological-representation-of-exoplanet-transits"],
      "collectionIds": ["topological-representations"]
    },
    {
      "id": "topological_light_curves",
      "path": "blog/topological_light_curves.html",
      "title": "Topological Representation of Light Curves",
      "excerpt": "A two-part note on how a one-dimensional light curve can be converted into a geometric and topological object, and how this viewpoint helps characterize periodicity, transients, and structure beyond classical summary statistics.",
      "date": "2026-04",
      "dateLabel": "April 2026",
      "topics": ["Astrophysics", "Topology & Geometry", "Scientific Computing"],
      "type": "Technical article",
      "level": "Intermediate",
      "tags": ["tda", "time-series", "light-curves", "astrophysics", "persistent-homology"],
      "cover": {"src": "blog_assets/topological-light-curves/delay_embedding_3d.png", "alt": "Three-dimensional delay-coordinate representation of a synthetic light curve"},
      "readingMinutes": 10,
      "prerequisites": ["Time series", "Basic topology"],
      "related": ["topological_stellar_spectra", "topological-representation-of-exoplanet-transits", "cnn_1d_vs_2d_time_series"],
      "collectionIds": ["topological-representations"]
    },
    {
      "id": "welcome",
      "path": "blog/welcome.html",
      "title": "Welcome to my research notes",
      "excerpt": "An overview of what you can expect to find here: notes on physics, topological data analysis, machine learning, and small computational experiments that do not fit into formal papers.",
      "date": "2026-01",
      "dateLabel": "January 2026",
      "topics": ["General"],
      "type": "Introduction",
      "level": "Introductory",
      "tags": ["intro", "tda", "machine-learning"],
      "cover": {"src": "blog_assets/covers/field-notes.png", "alt": "A mathematical torus visualized as a geometric mesh and point cloud"},
      "readingMinutes": 3,
      "prerequisites": [],
      "related": ["topological_light_curves", "von-neumann-elephant-part-1", "why-cant-i-take-my-underwear-off-topologically"],
      "collectionIds": []
    }
  ],
  "collections": [
    {
      "id": "von-neumann-elephant",
      "path": "blog/collections/von-neumann-elephant.html",
      "title": "From Overfitting to Fourier Animals",
      "description": "Follow a famous mathematical joke from model complexity and generalization to Fourier descriptors, harmonic reconstruction, and animated geometric creatures.",
      "kind": "Two-part series",
      "postIds": ["von-neumann-elephant-part-1", "von-neumann-elephant-part-2"],
      "cover": {"src": "blog_assets/covers/fourier-menagerie.png", "alt": "Fourier contours of an elephant and an owl"},
      "playground": {"path": "playground/fourier-zoo.html", "title": "Fourier Zoo", "description": "Continue the series in the interactive Fourier Zoo: inspect animal profiles, morph contours, and build creatures from harmonic components."}
    },
    {
      "id": "topological-representations",
      "path": "blog/collections/topological-representations.html",
      "title": "Topological Representations",
      "description": "Explore how signals become geometric and topological objects through delay embeddings, sublevel filtrations, and persistent homology, with applications to astronomical observations.",
      "kind": "Thematic collection",
      "postIds": ["topological_light_curves", "topological_stellar_spectra", "topological-representation-of-exoplanet-transits"],
      "cover": {"src": "blog_assets/topological-light-curves/delay_embedding_3d.png", "alt": "Three-dimensional delay-coordinate representation of a synthetic light curve"}
    },
    {
      "id": "mathematics-of-learning",
      "path": "blog/collections/mathematics-of-learning.html",
      "title": "Mathematics of Learning",
      "description": "Investigate the relationship between models, representations, and data: from bias–variance and generalization to information preservation, convolution, and computational efficiency.",
      "kind": "Thematic collection",
      "postIds": ["von-neumann-elephant-part-1", "cnn_1d_vs_2d_time_series"],
      "cover": {"src": "blog_assets/cnn_time_series/01_representations.png", "alt": "Numerical sequences and their reversible pixel plots"}
    }
  ]
};
