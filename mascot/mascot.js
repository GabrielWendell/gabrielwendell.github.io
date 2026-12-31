/*
 * Betti — an original geometric-cosmic owl for the Gabriel Wendell website.
 * A deliberately small, dependency-free, client-side companion.
 *
 * Install with a deferred <script src="mascot/mascot.js"></script>
 * plus mascot.css. For nested HTML pages, adjust the relative script/CSS paths.
 * All artwork and internal links are then resolved relative to this script.
 */
(function () {
  "use strict";

  const script = document.currentScript ||
    Array.from(document.scripts).find((item) => /\/mascot\/mascot\.js(?:[?#]|$)/.test(item.src));
  if (!script || !script.src) return;

  const mascotDirectory = new URL("./", script.src);
  const siteRoot = new URL("../", mascotDirectory);
  const artURL = new URL("assets/betti.webp", mascotDirectory).href;
  const storage = {
    minimized: "betti.mascot.v1.minimized",
    motion: "betti.mascot.v1.motion"
  };

  const destinations = {
    home: ["Home", "index.html"],
    research: ["Explore the research", "research.html"],
    publications: ["Browse publications", "publications.html"],
    talks: ["Find talks and posters", "talks.html"],
    software: ["Explore software", "software.html"],
    teaching: ["Teaching resources", "teaching.html"],
    cv: ["View the CV", "cv.html"],
    download: ["Download the CV (PDF)", "files/CV_Gabriel_Wendell.pdf"],
    blog: ["Read the blog", "blog.html"],
    playground: ["Visit the Playground", "playground.html"],
    zoo: ["Explore the Fourier Zoo", "playground/fourier-zoo.html"],
    morph: ["Try the morph laboratory", "playground/fourier-zoo.html#morph"],
    builder: ["Build your own creature", "playground/fourier-zoo.html#builder"],
    atlas: ["Open the Knowledge Atlas", "knowledge-atlas.html"],
    labs: ["Explore the scientific labs", "playground/labs.html"],
    collections: ["Explore the reading collections", "blog/collections.html"]
  };

  const contexts = {
    home: {
      subtitle: "Your cosmic companion",
      message: "Hello, traveler! I'm Betti, the little guardian of this website. Ready to explore Gabriel's work?",
      prop: "✦",
      links: ["research", "publications", "software", "blog", "playground"]
    },
    research: {
      subtitle: "The research constellation",
      message: "From microscopic systems to entire galaxies, there are patterns everywhere. Which part of Gabriel's research interests you?",
      prop: "🪐",
      links: ["publications", "software", "talks"]
    },
    publications: {
      subtitle: "At the reading perch",
      message: "Shhh… I'm reading! You can explore Gabriel's published work and preprints here, then discover the projects behind them.",
      prop: "📖",
      links: ["research", "talks", "software"]
    },
    talks: {
      subtitle: "At the blackboard",
      message: "A little physics is worth sharing. Take a look at Gabriel's talks and posters, or explore his publications for the details.",
      prop: "✏️",
      links: ["publications", "teaching", "research"]
    },
    software: {
      subtitle: "In the computational nest",
      message: "I've been pecking at some code! This is where you can discover Gabriel's computational tools and research software.",
      prop: "💻",
      links: ["research", "publications", "blog"]
    },
    teaching: {
      subtitle: "The learning corner",
      message: "Curiosity is the beginning of science. Explore the teaching resources here and find more explanations on the blog.",
      prop: "📚",
      links: ["blog", "talks", "research"]
    },
    cv: {
      subtitle: "A researcher’s journey",
      message: "Looking for Gabriel's academic background? You're in the right place. You can also download the CV or explore his research.",
      prop: "📜",
      links: ["download", "research", "publications"]
    },
    blog: {
      subtitle: "A nest of ideas",
      message: "Welcome to the little corner of ideas! There are mathematical puzzles, physics, computational experiments, and more to explore.",
      prop: "☾",
      links: ["research", "software", "home", "zoo"]
    },
    post: {
      subtitle: "Keeping you company",
      message: "I'll keep you company while you read! When you're ready, head back to the blog for more ideas and experiments.",
      prop: "📖",
      links: ["blog", "research", "software", "zoo"]
    },
    playground: {
      subtitle: "Your playground guide",
      message: "Hoot! The Playground is home to interactive mathematics and computational physics. Find the Fourier Zoo and the scientific labs.",
      prop: "✦",
      links: ["zoo", "labs", "morph", "builder", "blog"]
    },
    zoo: {
      subtitle: "Curator of the Fourier Zoo",
      message: "Welcome to my mathematical menagerie! Pick a creature and change its harmonics. Try the morph laboratory or draw a creature of your own.",
      prop: "∑",
      links: ["morph", "builder", "playground", "blog"]
    },
    lab: {
      subtitle: "In the scientific laboratory",
      message: "Change a parameter, make a prediction, and check the result! These experiments are simplified scientific models.",
      prop: "β",
      links: ["playground", "zoo", "atlas", "blog"]
    },
    collection: {
      subtitle: "Curated reading paths",
      message: "A collection is a path through related ideas. I can suggest a starting article and an experiment to try.",
      prop: "📖",
      links: ["collections", "blog", "atlas", "playground"]
    },
    atlas: {
      subtitle: "Charting scientific ideas",
      message: "Follow the connections between concepts, articles and experiments. Use my reading guide or glossary to explore a new term.",
      prop: "✧",
      links: ["blog", "collections", "labs", "research"]
    }
  };

  // Short, self-contained facts. No external service or generative AI is involved.
  const curiosities = [
    "My name comes from Betti numbers! Roughly speaking, they count independent homological features, such as connected components and loops.",
    "A Möbius strip has just one side and one boundary component. Try making one from a paper strip with a half-twist!",
    "For a connected, closed, orientable surface with g handles, the Euler characteristic is 2 − 2g.",
    "Persistent homology measures how homological features appear and disappear as a scale or threshold changes.",
    "A sphere and a torus are topologically distinct: the torus has two independent one-dimensional homology generators, while the sphere has none.",
    "Gravitational waves are ripples in spacetime. In general relativity, their propagation speed in vacuum is the speed of light.",
    "A tiny change to initial conditions can eventually make very different trajectories in a chaotic deterministic system.",
    "A Fourier transform describes a signal using its frequency content, while a wavelet transform can reveal local structure across different scales."
  ];

  const easterEggs = [
    "Hoot! Even a topologist needs a little space sometimes.",
    "I may be small, but my curiosity has an unbounded domain.",
    "You found my secret perch! No loops were harmed in the making of this mascot.",
    "Do I look like a torus? Please don't answer that."
  ];

  /*
   * The curator is a local, editorial guide, not a chatbot. These compact
   * fallback records keep it useful outside the blog, where BLOG_CATALOG
   * need not be loaded. When the shared catalog(s) are available, their
   * current titles, paths and prerequisites take precedence.
   */
  const curatorPosts = {
    "can-a-fluid-solve-a-maze": ["Can a Fluid Solve a Maze?", ["Vector calculus", "Linear algebra", "Basic graph theory"]],
    "welcome": ["Welcome to my research notes", ["A curious mind"]],
    "topological_light_curves": ["Topological Representation of Light Curves", ["Time series", "Basic topology"]],
    "topological_stellar_spectra": ["Topological Representation of Stellar Spectra", ["Stellar spectra", "Sublevel-set filtrations"]],
    "topological-representation-of-exoplanet-transits": ["A Topological Representation of Exoplanet Transits", ["Light curves", "Delay embeddings", "Persistent homology"]],
    "finite_field": ["Why Do Finite Fields Have Prime-Power Size?", ["Abstract algebra", "Generating functions"]],
    "why-cant-i-take-my-underwear-off-topologically": ["Why Can't I Take My Underwear Off While Wearing Pants? (Topologically)", ["Basic topology", "Fundamental groups"]],
    "cnn_1d_vs_2d_time_series": ["1D versus 2D CNNs for Time-Series Classification", ["Convolutional neural networks", "Linear algebra", "Time series"]],
    "von-neumann-elephant-part-1": ["The Elephant in the Room: Von Neumann and the Art of Overfitting", ["Basic functions and regression"]],
    "von-neumann-elephant-part-2": ["Drawing a Mathematical Menagerie", ["Basic Fourier series", "Complex numbers"]]
  };
  const curatorCollections = {
    "von-neumann-elephant": "From Overfitting to Fourier Animals",
    "topological-representations": "Topological Representations",
    "mathematics-of-learning": "Mathematics of Learning"
  };
  const curatorLabs = {
    maze: ["Maze Physics Lab", "playground/maze-physics.html"],
    fourier: ["Fourier Zoo", "playground/fourier-zoo.html"],
    ising: ["Ising Lab", "playground/labs.html#ising"],
    topology: ["Topology Lab", "playground/labs.html#topology"],
    chaos: ["Chaos Lab", "playground/labs.html#chaos"],
    mhd: ["MHD Lab", "playground/labs.html#mhd"],
    exoplanet: ["Exoplanet Lab", "playground/labs.html#exoplanet"]
  };

  const generalProfile = {
    topic: "general", article: "welcome", collection: "topological-representations", lab: "topology",
    note: "Start with the research notes, then follow a collection or experiment."
  };
  const postProfiles = {
    "can-a-fluid-solve-a-maze": { topic: "maze", lab: "maze", note: "Try a higher-permeability detour. Does the greatest branch flow follow the shortest path?" },
    "welcome": { topic: "general", article: "topological_light_curves", collection: "topological-representations", lab: "topology", note: "Try a first geometric representation of data." },
    "topological_light_curves": { topic: "topology", article: "topological-representation-of-exoplanet-transits", collection: "topological-representations", lab: "topology", note: "Continue from a delay-coordinate reconstruction to a planetary transit." },
    "topological_stellar_spectra": { topic: "topology", article: "topological_light_curves", collection: "topological-representations", lab: "topology", note: "Compare sublevel-set topology of a spectrum with the geometry of a time series." },
    "topological-representation-of-exoplanet-transits": { topic: "astro", article: "topological_light_curves", collection: "topological-representations", lab: "exoplanet", note: "Light curves and delay embeddings provide useful background." },
    "finite_field": { topic: "algebra", article: "why-cant-i-take-my-underwear-off-topologically", lab: "topology", note: "The suggested next essay explores a different branch of pure mathematics; the lab visualizes discrete complexes." },
    "why-cant-i-take-my-underwear-off-topologically": { topic: "topology", article: "topological_light_curves", collection: "topological-representations", lab: "topology", note: "Move from topological reasoning about surfaces to scale-dependent features of data." },
    "cnn_1d_vs_2d_time_series": { topic: "learning", article: "von-neumann-elephant-part-1", collection: "mathematics-of-learning", lab: "chaos", note: "Explore generalization and try a dynamical system that produces a time series." },
    "von-neumann-elephant-part-1": { topic: "learning", article: "von-neumann-elephant-part-2", collection: "von-neumann-elephant", lab: "fourier", note: "Continue the two-part series from model flexibility to Fourier curves." },
    "von-neumann-elephant-part-2": { topic: "fourier", article: "von-neumann-elephant-part-1", collection: "von-neumann-elephant", lab: "fourier", note: "Review the fitting story that motivated the animal reconstructions." }
  };
  const labProfiles = {
    maze: { topic: "maze", article: "can-a-fluid-solve-a-maze", lab: "mhd", note: "Read the derivation and reproducible benchmarks; compare this steady-flow model with the distinct MHD wave experiment." },
    fourier: { topic: "fourier", article: "von-neumann-elephant-part-2", collection: "von-neumann-elephant", lab: "topology", note: "Learn how Fourier descriptors build these contours, then compare a topological description." },
    ising: { topic: "ising", lab: "chaos", note: "Try another model from mathematical physics. There is no dedicated Ising article in the blog yet." },
    topology: { topic: "topology", article: "topological_light_curves", collection: "topological-representations", lab: "exoplanet", note: "See how topological methods extend from a finite point cloud to astronomical data." },
    chaos: { topic: "chaos", article: "topological_light_curves", collection: "topological-representations", lab: "topology", note: "The temporal sequence generated by a map can be studied through its geometric representations." },
    mhd: { topic: "mhd", lab: "ising", note: "MHD and the Ising model are distinct physical models. Explore Gabriel's research for context." },
    exoplanet: { topic: "astro", article: "topological-representation-of-exoplanet-transits", collection: "topological-representations", lab: "topology", note: "Compare this simplified transit experiment with the more detailed blog discussion." }
  };
  const collectionProfiles = {
    "von-neumann-elephant": { topic: "fourier", article: "von-neumann-elephant-part-1", lab: "fourier", note: "Begin with overfitting, continue to Fourier animals, then reconstruct your own." },
    "topological-representations": { topic: "topology", article: "topological_light_curves", lab: "topology", note: "Follow the suggested reading order, beginning with light curves." },
    "mathematics-of-learning": { topic: "learning", article: "von-neumann-elephant-part-1", lab: "chaos", note: "Start with a discussion of model complexity and generalization." }
  };

  const glossary = [
    { term: "Betti numbers", topic: "topology", keywords: "homology components holes loops beta", definition: "The k-th Betti number is the dimension of k-dimensional homology over a chosen field. β₀ counts connected components; β₁ counts independent one-dimensional homology classes.", lab: "topology" },
    { term: "Filtration", topic: "topology", keywords: "rips threshold scale", definition: "A nested family of spaces or complexes indexed by a parameter, often a distance or function threshold. Features can be followed as the parameter grows.", lab: "topology" },
    { term: "Persistent homology", topic: "topology", keywords: "tda barcode birth death scale", definition: "Tracks homology classes through a filtration, summarizing the scales at which features appear and cease to persist.", lab: "topology" },
    { term: "Vietoris–Rips complex", topic: "topology", keywords: "simplicial complex clique simplex point cloud distance rips", definition: "A simplicial complex on a metric point set: a simplex is added when all pairwise distances among its vertices are at most a chosen threshold.", lab: "topology" },
    { term: "Fundamental group", topic: "topology", keywords: "paths homotopy loops algebraic topology", definition: "The group of based loops in a space, identified when they can be continuously deformed into one another while keeping the base point fixed.", article: "why-cant-i-take-my-underwear-off-topologically" },
    { term: "Fourier series", topic: "fourier", keywords: "frequency harmonics sine cosine periodic", definition: "Represents a periodic function through a sum of sinusoidal or complex exponential components, with coefficients encoding amplitude and phase.", lab: "fourier" },
    { term: "Fourier descriptors", topic: "fourier", keywords: "contour shapes geometry frequency reconstruction", definition: "Fourier coefficients of a parametrized contour. Truncating the harmonic expansion gives an approximation whose detail depends on the retained coefficients.", lab: "fourier" },
    { term: "Overfitting", topic: "learning", keywords: "generalization training validation variance", definition: "A model fits features of its training sample, including noise or idiosyncrasies, that fail to generalize to the intended new data.", article: "von-neumann-elephant-part-1" },
    { term: "Bias and variance", topic: "learning", keywords: "learning error generalization model complexity", definition: "Under squared loss, expected prediction error can be decomposed into squared bias, estimator variance, and irreducible noise under the standard assumptions.", article: "von-neumann-elephant-part-1" },
    { term: "Convolutional neural network", topic: "learning", keywords: "cnn 1d 2d kernel filters weight sharing", definition: "A neural network using learned filters with shared weights across positions; 1D and 2D convolutions exploit different input geometries.", article: "cnn_1d_vs_2d_time_series" },
    { term: "Delay-coordinate embedding", topic: "astro", keywords: "delay embedding time series takens lag attractor topology", definition: "Maps a scalar sequence into vectors such as (xₜ, xₜ₋τ, …). Under suitable conditions this can reconstruct aspects of the underlying state-space geometry.", article: "topological_light_curves" },
    { term: "Exoplanet transit", topic: "astro", keywords: "planet star light curve photometry astronomy transit", definition: "A decrease in observed stellar flux as a planet passes in front of the stellar disk. In an idealized central transit of a uniform star, the depth is approximately the squared radius ratio.", lab: "exoplanet" },
    { term: "Stellar spectrum", topic: "astro", keywords: "spectroscopy absorption wavelength stars", definition: "The recorded distribution of stellar radiation over wavelength or frequency. Absorption lines and continuum shape carry physical information about the emitting system.", article: "topological_stellar_spectra" },
    { term: "Finite field", topic: "algebra", keywords: "galois prime power arithmetic number theory", definition: "A finite algebraic field in which nonzero elements have multiplicative inverses. Its cardinality is pⁿ for a prime p and positive integer n.", article: "finite_field" },
    { term: "Ising model", topic: "ising", keywords: "spins magnetism statistical physics lattice temperature", definition: "A discrete spin model with interactions between spins and possibly an external field. The spin values are typically +1 and −1.", lab: "ising" },
    { term: "Magnetization", topic: "ising", keywords: "spin order parameter alignment", definition: "In an Ising lattice, the average spin per site, m = Σsᵢ/N. The signed average distinguishes orientations; its magnitude measures net alignment.", lab: "ising" },
    { term: "Deterministic chaos", topic: "chaos", keywords: "logistic map sensitivity initial conditions dynamical systems", definition: "Irregular behavior in a deterministic system, often involving sensitive dependence on initial conditions within a bounded region of the state space.", lab: "chaos" },
    { term: "Logistic map", topic: "chaos", keywords: "bifurcation discrete iteration dynamics fixed period xn", definition: "The iteration xₙ₊₁ = r xₙ(1 − xₙ), a simple map exhibiting fixed points, periodic cycles and chaotic behavior for different r.", lab: "chaos" },
    { term: "Hydraulic resistance", topic: "maze", keywords: "maze flow permeability conductance pressure graph laplacian", definition: "For a linear pressure-driven edge, resistance is the pressure drop divided by flow. Resistances add in series, while conductances add for parallel branches.", lab: "maze" },
    { term: "Magnetohydrodynamics (MHD)", topic: "mhd", keywords: "fluid plasma magnetized magnetic conducting", definition: "A continuum description of conducting fluids coupled to electromagnetic fields, often using a single-fluid approximation appropriate to large-scale plasma dynamics.", lab: "mhd" },
    { term: "Alfvén wave", topic: "mhd", keywords: "alfven wave magnetic tension density speed", definition: "A transverse MHD wave supported by magnetic tension. In uniform ideal MHD its propagation speed along the background field is vₐ = B₀/√(μ₀ρ).", lab: "mhd" }
  ];

  const challenges = [
    { topic: "topology", question: "Four points form a square (only its vertices). At a Rips threshold equal to the side length and smaller than the diagonal, what are β₀ and β₁?", answer: "β₀ = 1 and β₁ = 1. The four sides form a single connected cycle, but no triangles are present. At the diagonal threshold the full simplex is added and that loop becomes trivial.", lab: "topology" },
    { topic: "fourier", question: "If a Fourier contour is reconstructed using progressively fewer harmonics, what generally happens to its detail?", answer: "High-frequency detail is removed, so the approximation can become smoother. The exact effect depends on the contour coefficients; retained low-frequency terms capture its coarse variation.", lab: "fourier" },
    { topic: "learning", question: "Two models have similar training errors, but one has much larger validation error. Which one is more likely overfitting?", answer: "The model with larger validation error, assuming comparable, representative splits. Training error alone is not evidence of generalization.", article: "von-neumann-elephant-part-1" },
    { topic: "astro", question: "For an ideal uniform star and a central transit of a much smaller planet, what is the expected flux drop when the planet radius is 0.1 times the stellar radius?", answer: "About 1%, since the occulted fraction of the projected area is (Rₚ/R★)² = 0.1² = 0.01. Limb darkening and transit geometry can modify a real light curve.", lab: "exoplanet" },
    { topic: "algebra", question: "Can a field have exactly six elements?", answer: "No. The size of a finite field must be a prime power pⁿ. Six is 2 × 3, not a power of any prime.", article: "finite_field" },
    { topic: "ising", question: "If 75 of 100 Ising spins point up (+1) and 25 point down (−1), what is the signed magnetization per site?", answer: "(75 − 25)/100 = 0.5. Perfect alignment in the up direction would give m = +1.", lab: "ising" },
    { topic: "chaos", question: "For the logistic map xₙ₊₁ = 2xₙ(1 − xₙ), what happens when x₀ = 0.5?", answer: "The next state is 2 × 0.5 × 0.5 = 0.5. The system remains at this fixed point in exact arithmetic.", lab: "chaos" },
    { topic: "mhd", question: "In the uniform ideal-MHD model, if the mass density quadruples while the background field stays fixed, how does the Alfvén speed change?", answer: "It halves: vₐ is proportional to 1/√ρ. The relation assumes the other model parameters are unchanged.", lab: "mhd" },
    { topic: "maze", question: "Two parallel maze paths have 16 and 24 identical unit-resistance edges. What fraction of the flow uses the longer path?", answer: "40%: the longer branch carries (1/24)/(1/16 + 1/24) = 2/5. Both carry flow, even though only one is shortest.", lab: "maze" }
  ];

  function routeRelative() {
    const path = location.pathname;
    const rootPath = siteRoot.pathname;
    const relative = path.startsWith(rootPath) ? path.slice(rootPath.length) : path;
    return relative.replace(/^\/+/, "");
  }

  function safeLocalResource(item, fallback) {
    if (item && typeof item.path === "string" && item.path &&
        !/^(?:\/|[a-z][a-z0-9+.-]*:)/i.test(item.path) &&
        !item.path.split(/[?#]/)[0].split("/").includes("..")) {
      return { title: item.title || fallback?.title || item.path, path: item.path };
    }
    return fallback;
  }

  function curatorResource(type, id) {
    if (type === "article") {
      const fallback = curatorPosts[id];
      const record = (window.BLOG_CATALOG?.posts || []).find(post => post.id === id);
      return safeLocalResource(record, fallback ? { title: fallback[0], path: "blog/" + id + ".html" } : null);
    }
    if (type === "collection") {
      const record = (window.BLOG_CATALOG?.collections || []).find(collection => collection.id === id);
      return safeLocalResource(record, curatorCollections[id] ? { title: curatorCollections[id], path: "blog/collections/" + id + ".html" } : null);
    }
    if (type === "lab") {
      const fallback = curatorLabs[id];
      const record = (Array.isArray(window.LAB_CATALOG) ? window.LAB_CATALOG : []).find(lab => lab.id === id);
      return safeLocalResource(record, fallback ? { title: fallback[0], path: fallback[1] } : null);
    }
    return null;
  }

  function profileForLocation() {
    const relative = routeRelative();
    const hash = (location.hash || "").replace(/^#/, "").toLowerCase();
    const article = /^blog\/([^/]+)\.html$/i.exec(relative);
    const collection = /^blog\/collections\/([^/]+)\.html$/i.exec(relative);
    if (collection && collectionProfiles[collection[1]]) return collectionProfiles[collection[1]];
    if (relative === "playground/maze-physics.html") return labProfiles.maze;
    if (relative === "playground/fourier-zoo.html") return labProfiles.fourier;
    if (relative === "playground/labs.html") return labProfiles[hash] || { ...generalProfile, article: "topological_light_curves", note: "Choose a lab, then consult a related article for the mathematical context." };
    if (article && postProfiles[article[1]]) {
      const id = article[1], profile = postProfiles[id];
      const record = (window.BLOG_CATALOG?.posts || []).find(post => post.id === id);
      return { ...profile, prerequisites: record?.prerequisites || curatorPosts[id]?.[1] || [] };
    }
    // Future posts can participate without editing the curated fallback table.
    if (article && window.BLOG_CATALOG?.posts) {
      const record = window.BLOG_CATALOG.posts.find(post => post.id === article[1]);
      if (record) {
        const lab = (Array.isArray(window.LAB_CATALOG) ? window.LAB_CATALOG : []).find(item => (item.postIds || []).includes(record.id));
        return {
          ...generalProfile, article: (record.related || [])[0], collection: (record.collectionIds || [])[0],
          lab: lab?.id, prerequisites: record.prerequisites || [], note: "Follow the article's cataloged connections."
        };
      }
    }
    if (relative === "knowledge-atlas.html") return { ...generalProfile, article: "topological_light_curves", note: "Follow topics in the atlas to find connected articles and experiments." };
    return generalProfile;
  }

  function curatorLink(type, id, className = "betti-curator-link", prefix = "") {
    const resource = curatorResource(type, id);
    if (!resource) return null;
    return element("a", className, { href: new URL(resource.path, siteRoot).href }, prefix + resource.title);
  }

  function rankedByTopic(items, topic) {
    return [...items.filter(item => item.topic === topic), ...items.filter(item => item.topic !== topic)];
  }

  function normalizedText(value) {
    return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function buildCurator() {
    let profile = profileForLocation();
    let glossaryLimit = 4;
    let challengeIndex = 0;
    let selected = "path";
    const toggle = element("button", "betti-curator-toggle", {
      type: "button", "aria-expanded": "false", "aria-controls": "betti-curator"
    }, "✦ Explore with Betti");
    const region = element("section", "betti-curator", {
      id: "betti-curator", "aria-label": "Betti's scientific curator", hidden: ""
    });
    const intro = element("p", "betti-curator-intro", {}, "A little reading guide, glossary, and science challenge.");
    const nav = element("div", "betti-curator-nav", { role: "group", "aria-label": "Choose a curator tool" });
    const panels = {};
    const buttons = {};
    [["path", "Reading"], ["glossary", "Glossary"], ["challenge", "Challenge"]].forEach(([key, label]) => {
      buttons[key] = element("button", "betti-curator-tab betti-curator-tab-" + key, {
        type: "button", "aria-pressed": String(key === selected), "aria-controls": "betti-curator-" + key
      }, label);
      panels[key] = element("div", "betti-curator-view betti-curator-view-" + key, {
        id: "betti-curator-" + key, "aria-label": label, ...(key === selected ? {} : { hidden: "" })
      });
      nav.append(buttons[key]);
    });

    function renderPath() {
      const panel = panels.path;
      panel.textContent = "";
      panel.append(element("p", "betti-curator-note", {}, profile.note));
      if (Array.isArray(profile.prerequisites) && profile.prerequisites.length) {
        const background = element("div", "betti-curator-background");
        background.append(
          element("strong", "", {}, "Useful background"),
          element("p", "", {}, profile.prerequisites.join(" · "))
        );
        panel.append(background);
      }
      [
        { type: "article", id: profile.article, label: "Suggested reading" },
        { type: "collection", id: profile.collection, label: "Reading collection" },
        { type: "lab", id: profile.lab, label: "Try an experiment" }
      ].forEach(item => {
        const link = curatorLink(item.type, item.id);
        if (!link) return;
        const card = element("div", "betti-curator-resource");
        card.append(element("span", "betti-curator-label", {}, item.label), link);
        panel.append(card);
      });
      if (profile.topic === "ising" || profile.topic === "mhd") {
        panel.append(element("a", "betti-curator-link", { href: new URL("research.html", siteRoot).href }, "Explore research themes"));
      }
      panel.append(element("a", "betti-curator-atlas", { href: new URL("knowledge-atlas.html", siteRoot).href }, "Explore the Knowledge Atlas →"));
    }

    const searchLabel = element("label", "betti-curator-search-label", { for: "betti-glossary-search" }, "Search the glossary");
    const search = element("input", "betti-glossary-search", {
      id: "betti-glossary-search", type: "search", autocomplete: "off", placeholder: "e.g. filtration, MHD"
    });
    const glossaryStatus = element("p", "betti-glossary-status", { role: "status", "aria-atomic": "true" });
    const glossaryList = element("dl", "betti-glossary-list");
    const more = element("button", "betti-glossary-more", { type: "button" }, "Show more terms");
    panels.glossary.append(searchLabel, search, glossaryStatus, glossaryList, more);
    function renderGlossary() {
      const query = normalizedText(search.value || "").trim().split(/\s+/).filter(Boolean);
      const matches = rankedByTopic(glossary, profile.topic).filter(item => {
        const text = normalizedText([item.term, item.keywords, item.definition].join(" "));
        return query.every(word => text.includes(word));
      });
      const shown = Math.min(glossaryLimit, matches.length);
      glossaryList.textContent = "";
      glossaryStatus.textContent = matches.length
        ? "Showing " + shown + " of " + matches.length + " terms."
        : "No glossary terms match. Try a shorter query.";
      matches.slice(0, shown).forEach(item => {
        const definition = element("dd", "betti-glossary-definition", {}, item.definition);
        const link = curatorLink(item.lab ? "lab" : "article", item.lab || item.article, "betti-curator-inline-link", "Explore: ");
        if (link) definition.append(link);
        glossaryList.append(element("dt", "betti-glossary-term", {}, item.term), definition);
      });
      more.hidden = matches.length <= 4;
      more.textContent = shown >= matches.length ? "Show fewer terms" : "Show more terms";
    }
    search.addEventListener("input", () => { glossaryLimit = 4; renderGlossary(); });
    more.addEventListener("click", () => {
      glossaryLimit = more.textContent === "Show fewer terms" ? 4 : glossaryLimit + 4;
      renderGlossary();
    });

    const questionCounter = element("p", "betti-challenge-counter");
    const question = element("p", "betti-challenge-question", { "aria-live": "polite" });
    const answerButton = element("button", "betti-challenge-answer-button", {
      type: "button", "aria-expanded": "false", "aria-controls": "betti-challenge-answer"
    }, "Show answer");
    const answer = element("div", "betti-challenge-answer", { id: "betti-challenge-answer", hidden: "" });
    const next = element("button", "betti-challenge-next", { type: "button" }, "Next challenge");
    const challengeControls = element("div", "betti-challenge-controls");
    challengeControls.append(answerButton, next);
    panels.challenge.append(questionCounter, question, challengeControls, answer);
    function renderChallenge() {
      const items = rankedByTopic(challenges, profile.topic);
      const item = items[challengeIndex];
      questionCounter.textContent = "Challenge " + (challengeIndex + 1) + " of " + items.length;
      question.textContent = item.question;
      answer.textContent = "";
      answer.append(element("p", "", {}, item.answer));
      const link = curatorLink(item.lab ? "lab" : "article", item.lab || item.article, "betti-curator-inline-link", "Explore: ");
      if (link) answer.append(link);
      answer.hidden = true;
      answerButton.setAttribute("aria-expanded", "false");
      answerButton.textContent = "Show answer";
    }
    answerButton.addEventListener("click", () => {
      answer.hidden = !answer.hidden;
      answerButton.setAttribute("aria-expanded", String(!answer.hidden));
      answerButton.textContent = answer.hidden ? "Show answer" : "Hide answer";
    });
    next.addEventListener("click", () => {
      challengeIndex = (challengeIndex + 1) % challenges.length;
      renderChallenge();
    });

    function selectView(key) {
      selected = key;
      Object.keys(panels).forEach(name => {
        panels[name].hidden = name !== key;
        buttons[name].setAttribute("aria-pressed", String(name === key));
      });
      if (key === "path") renderPath();
      if (key === "glossary") renderGlossary();
      if (key === "challenge") renderChallenge();
    }
    Object.keys(buttons).forEach(key => buttons[key].addEventListener("click", () => selectView(key)));

    function refresh() {
      profile = profileForLocation();
      challengeIndex = 0;
      glossaryLimit = 4;
      if (!region.hidden) selectView(selected);
    }
    toggle.addEventListener("click", () => {
      region.hidden = !region.hidden;
      toggle.setAttribute("aria-expanded", String(!region.hidden));
      if (!region.hidden) selectView(selected);
    });
    // The lab hub changes topic through hash navigation without reloading.
    window.addEventListener("hashchange", () => {
      if (routeRelative() === "playground/labs.html") refresh();
    });
    region.append(intro, nav, panels.path, panels.glossary, panels.challenge);
    return { toggle, region, refresh };
  }

  function readSetting(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      // File previews, strict privacy settings and restricted origins may block storage.
      return null;
    }
  }

  function saveSetting(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // The current widget still functions without persistence.
    }
  }

  function contextForLocation() {
    const path = location.pathname;
    const rootPath = siteRoot.pathname;
    const relative = path.startsWith(rootPath) ? path.slice(rootPath.length) : path;
    if (/^\/?playground\/fourier-zoo\.html$/i.test(relative)) return "zoo";
    if (/^\/?playground\/labs\.html$/i.test(relative)) return "lab";
    if (/^\/?blog\/collections(?:\.html|\/)/i.test(relative)) return "collection";
    if (/^\/?knowledge-atlas\.html$/i.test(relative)) return "atlas";
    if (/^\/?playground\//i.test(relative)) return "playground";
    if (/^(?:\/?blog\/|\/?posts\/)/i.test(relative)) return "post";

    const name = relative.split("/").filter(Boolean).pop() || "index";
    const withoutExtension = name.replace(/\.html?$/i, "").toLowerCase();
    if (withoutExtension === "index") return "home";
    if (/^(?:home|research|publications|talks|software|teaching|cv|blog|playground)$/.test(withoutExtension)) {
      return withoutExtension;
    }

    // Also recognize future articles with the site's "Blog" navigation active.
    const active = document.querySelector(".site-nav .nav-link.active");
    if (active && active.textContent.trim().toLowerCase() === "blog") return "post";
    return "home";
  }

  function element(tag, className, attrs = {}, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function init() {
    if (document.querySelector(".betti-widget")) return;

    const context = contexts[contextForLocation()];
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let motionPreferred = readSetting(storage.motion) !== "off";
    let minimized = readSetting(storage.minimized) === "true";
    let open = false;
    let hovering = false;
    let focused = false;
    let resting = false;
    let transient = null;
    let blinkTimer = null;
    let blinkEndTimer = null;
    let sleepTimer = null;
    let transientTimer = null;
    let gazeFrame = null;
    let lastActivity = performance.now();
    let lastCuriosity = -1;
    let clickHistory = [];
    let latestPointer = null;
    const sleepDelay = 45000;

    const root = element("div", "betti-widget");
    root.dataset.state = "idle";
    root.dataset.minimized = String(minimized);
    root.dataset.blinking = "false";
    root.dataset.motion = "reduced";
    root.dataset.paused = String(document.hidden);
    root.style.setProperty("--betti-look-x", "0px");
    root.style.setProperty("--betti-look-y", "0px");

    const panel = element("section", "betti-panel", {
      id: "betti-panel",
      "aria-labelledby": "betti-panel-title",
      role: "region",
      hidden: ""
    });
    const panelHeader = element("div", "betti-panel-header");
    const panelHeading = element("div", "betti-panel-heading");
    panelHeading.append(
      element("h2", "", { id: "betti-panel-title" }, "Betti"),
      element("p", "betti-panel-subtitle", {}, context.subtitle)
    );
    const closeButton = element("button", "betti-close", {
      type: "button",
      "aria-label": "Close Betti's panel",
      title: "Close"
    }, "×");
    panelHeader.append(panelHeading, closeButton);

    const body = element("div", "betti-panel-body");
    const message = element("p", "betti-message", {
      "aria-live": "polite",
      "aria-atomic": "true"
    }, context.message);
    const actions = element("div", "betti-actions");
    context.links.forEach((key) => {
      const [label, target] = destinations[key];
      actions.append(element("a", "betti-link", { href: new URL(target, siteRoot).href }, label));
    });

    const curiosityButton = element("button", "betti-curiosity", {
      type: "button"
    }, "✦ A curious fact");
    const controls = element("div", "betti-controls");
    const motionButton = element("button", "betti-motion", { type: "button" });
    const minimizeButton = element("button", "betti-minimize", {
      type: "button",
      title: "Keep Betti in a small, compact button"
    }, "Minimize");
    controls.append(motionButton, minimizeButton);
    const curator = buildCurator();
    body.append(message, curator.toggle, curator.region, actions, curiosityButton, controls);
    panel.append(panelHeader, body);

    const trigger = element("button", "betti-trigger", {
      type: "button",
      "aria-controls": "betti-panel",
      "aria-expanded": "false",
      "aria-label": "Open Betti, the website companion",
      title: "Meet Betti"
    });

    const avatar = element("span", "betti-avatar", { "aria-hidden": "true" });
    const art = element("img", "betti-art", {
      alt: "",
      draggable: "false",
      decoding: "async"
    });
    art.addEventListener("error", () => root.classList.add("betti-art-failed"), { once: true });
    art.src = artURL;

    const eyeLeft = element("span", "betti-eye betti-eye-left");
    const eyeRight = element("span", "betti-eye betti-eye-right");
    eyeLeft.append(element("span", "betti-pupil"));
    eyeRight.append(element("span", "betti-pupil"));
    avatar.append(
      art,
      eyeLeft,
      eyeRight,
      element("span", "betti-prop", {}, context.prop),
      element("span", "betti-fallback", {}, "🦉")
    );
    const label = element("span", "betti-label", { "aria-hidden": "true" }, "Betti");
    trigger.append(avatar, label);

    root.append(panel, trigger);
    document.body.append(root);

    function motionEnabled() {
      return motionPreferred && !motionQuery.matches;
    }

    function focusWithoutScroll(node) {
      try {
        node.focus({ preventScroll: true });
      } catch (_) {
        node.focus();
      }
    }

    function clearTimer(handle) {
      if (handle !== null) window.clearTimeout(handle);
      return null;
    }

    function clearBlink() {
      blinkTimer = clearTimer(blinkTimer);
      blinkEndTimer = clearTimer(blinkEndTimer);
      root.dataset.blinking = "false";
    }

    function resetGaze() {
      if (gazeFrame !== null) window.cancelAnimationFrame(gazeFrame);
      gazeFrame = null;
      latestPointer = null;
      root.style.setProperty("--betti-look-x", "0px");
      root.style.setProperty("--betti-look-y", "0px");
    }

    function syncState() {
      const next = minimized ? "idle"
        : resting && !open ? "sleeping"
        : transient || (open ? "talking" : hovering || focused ? "curious" : "idle");
      root.dataset.state = next;
      if (next === "sleeping") {
        clearBlink();
        resetGaze();
      }
    }

    function setTransient(state, duration) {
      transientTimer = clearTimer(transientTimer);
      transient = state;
      syncState();
      transientTimer = window.setTimeout(() => {
        transientTimer = null;
        transient = null;
        syncState();
      }, duration);
    }

    function clearTransient() {
      transientTimer = clearTimer(transientTimer);
      transient = null;
    }

    function scheduleBlink() {
      clearBlink();
      if (document.hidden || minimized || resting || !motionEnabled()) return;
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        if (document.hidden || minimized || resting || !motionEnabled()) return;
        root.dataset.blinking = "true";
        blinkEndTimer = window.setTimeout(() => {
          blinkEndTimer = null;
          root.dataset.blinking = "false";
          scheduleBlink();
        }, 150);
      }, 3600 + Math.random() * 4900);
    }

    function scheduleSleep() {
      sleepTimer = clearTimer(sleepTimer);
      if (document.hidden || minimized || open || resting) return;
      const remaining = sleepDelay - (performance.now() - lastActivity);
      sleepTimer = window.setTimeout(() => {
        sleepTimer = null;
        if (document.hidden || minimized || open) return;
        if (performance.now() - lastActivity >= sleepDelay - 10) {
          resting = true;
          clearTransient();
          syncState();
        } else {
          scheduleSleep();
        }
      }, Math.max(20, remaining));
    }

    function noteActivity() {
      if (document.hidden) return;
      lastActivity = performance.now();
      if (resting) {
        resting = false;
        syncState();
        scheduleBlink();
      }
      // Do not recreate the timer on every pointermove event. Its callback
      // checks lastActivity and schedules the remaining interval if necessary.
      if (sleepTimer === null) scheduleSleep();
    }

    function syncMotion() {
      const enabled = motionEnabled();
      root.dataset.motion = enabled ? "on" : "reduced";
      motionButton.textContent = motionQuery.matches
        ? "Reduced motion (system)"
        : enabled ? "Animation: on" : "Animation: off";
      motionButton.setAttribute("aria-pressed", String(enabled));
      motionButton.setAttribute("aria-label", "Toggle Betti animation");
      motionButton.disabled = motionQuery.matches;
      if (motionQuery.matches) {
        motionButton.setAttribute("title", "Your device requests reduced motion");
      } else {
        motionButton.removeAttribute("title");
      }
      if (!enabled) {
        clearBlink();
        resetGaze();
        if (transient === "flying") {
          clearTransient();
          syncState();
        }
      } else {
        scheduleBlink();
      }
    }

    function syncTrigger() {
      root.dataset.minimized = String(minimized);
      trigger.setAttribute("aria-expanded", String(open));
      trigger.setAttribute("aria-label", minimized
        ? "Restore Betti, the website companion"
        : open ? "Close Betti's panel" : "Open Betti, the website companion");
      trigger.title = minimized ? "Restore Betti" : open ? "Close Betti" : "Meet Betti";
    }

    function showCuriosity() {
      // Pick a different fact every time, even with an unusual random seed.
      const offset = 1 + Math.floor(Math.random() * (curiosities.length - 1));
      lastCuriosity = lastCuriosity < 0
        ? Math.floor(Math.random() * curiosities.length)
        : (lastCuriosity + offset) % curiosities.length;
      message.textContent = curiosities[lastCuriosity];
      setTransient("happy", 1800);
    }

    function openPanel({ randomFact = false, moveFocus = true } = {}) {
      if (minimized) {
        minimized = false;
        saveSetting(storage.minimized, "false");
      }
      if (open) return;
      open = true;
      resting = false;
      clearTransient();
      panel.hidden = false;
      message.textContent = context.message;
      curator.refresh();
      if (randomFact && Math.random() < 0.08) showCuriosity();
      syncTrigger();
      syncState();
      scheduleBlink();
      scheduleSleep();
      if (moveFocus) focusWithoutScroll(closeButton);
    }

    function closePanel({ restoreFocus = true } = {}) {
      if (!open) return;
      open = false;
      panel.hidden = true;
      clearTransient();
      syncTrigger();
      syncState();
      noteActivity();
      if (restoreFocus) focusWithoutScroll(trigger);
    }

    function minimize() {
      minimized = true;
      saveSetting(storage.minimized, "true");
      closePanel({ restoreFocus: false });
      resting = false;
      clearBlink();
      clearTransient();
      sleepTimer = clearTimer(sleepTimer);
      resetGaze();
      syncTrigger();
      syncState();
      focusWithoutScroll(trigger);
    }

    function reactToClick() {
      const now = performance.now();
      clickHistory = clickHistory.filter((time) => now - time < 3000);
      clickHistory.push(now);
      if (clickHistory.length < 4) return false;
      clickHistory = [];
      if (!open) openPanel();
      message.textContent = easterEggs[Math.floor(Math.random() * easterEggs.length)];
      setTransient("happy", 2300);
      return true;
    }

    trigger.addEventListener("click", () => {
      noteActivity();
      if (reactToClick()) return;
      if (open) closePanel();
      else openPanel({ randomFact: true });
    });
    closeButton.addEventListener("click", () => closePanel());
    minimizeButton.addEventListener("click", minimize);
    motionButton.addEventListener("click", () => {
      motionPreferred = !motionPreferred;
      saveSetting(storage.motion, motionPreferred ? "on" : "off");
      syncMotion();
    });
    curiosityButton.addEventListener("click", showCuriosity);

    trigger.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovering = true;
      noteActivity();
      syncState();
    });
    trigger.addEventListener("pointerleave", () => {
      hovering = false;
      syncState();
    });
    trigger.addEventListener("focus", () => {
      focused = true;
      noteActivity();
      syncState();
    });
    trigger.addEventListener("blur", () => {
      focused = false;
      syncState();
    });

    function updateGaze() {
      gazeFrame = null;
      if (document.hidden || minimized || resting || !motionEnabled() || !latestPointer) return;
      const box = avatar.getBoundingClientRect();
      const dx = latestPointer.x - (box.left + box.width / 2);
      const dy = latestPointer.y - (box.top + box.height / 2);
      const divisor = Math.max(65, Math.hypot(dx, dy));
      root.style.setProperty("--betti-look-x", (2.5 * dx / divisor).toFixed(2) + "px");
      root.style.setProperty("--betti-look-y", (2.5 * dy / divisor).toFixed(2) + "px");
    }

    window.addEventListener("pointermove", (event) => {
      noteActivity();
      if (event.pointerType === "touch" || document.hidden || minimized || resting || !motionEnabled()) return;
      latestPointer = { x: event.clientX, y: event.clientY };
      if (gazeFrame === null) gazeFrame = window.requestAnimationFrame(updateGaze);
    }, { passive: true });
    document.addEventListener("pointerout", (event) => {
      if (!event.relatedTarget) resetGaze();
    }, { passive: true });
    window.addEventListener("pointerdown", (event) => {
      noteActivity();
      if (open && !root.contains(event.target)) closePanel({ restoreFocus: false });
    }, { passive: true });
    window.addEventListener("scroll", noteActivity, { passive: true });
    document.addEventListener("keydown", (event) => {
      noteActivity();
      if (event.key === "Escape" && open && !event.defaultPrevented) {
        event.preventDefault();
        closePanel();
      }
    });
    document.addEventListener("visibilitychange", () => {
      root.dataset.paused = String(document.hidden);
      if (document.hidden) {
        clearBlink();
        clearTransient();
        sleepTimer = clearTimer(sleepTimer);
        resetGaze();
        syncState();
      } else {
        noteActivity();
        scheduleBlink();
        scheduleSleep();
      }
    });
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", syncMotion);
    else if (motionQuery.addListener) motionQuery.addListener(syncMotion);

    syncTrigger();
    syncMotion();
    scheduleSleep();

    // One brief arrival animation per browser tab; never open a dialog automatically.
    let firstArrival = true;
    try {
      firstArrival = sessionStorage.getItem("betti.mascot.v1.arrived") !== "true";
      if (firstArrival) sessionStorage.setItem("betti.mascot.v1.arrived", "true");
    } catch (_) { /* private contexts may prevent storage */ }
    if (firstArrival && !minimized && motionEnabled() && !document.hidden) {
      setTransient("flying", 720);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
