/* Curated semantic connections. These are editorial links, not a measured
 * similarity network, a citation graph, or statements of logical implication.
 * Blog and lab metadata are imported from their respective catalogs. */
(function (root, factory) {
  const data = factory();
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.ATLAS_DATA = data;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";
  return {
    topics: [
      {id:"topology-geometry",label:"Topology & Geometry",description:"Qualitative and quantitative structure of spaces, shapes, trajectories, and data."},
      {id:"astrophysics",label:"Astrophysics",description:"Signals, spectra, and images as probes of astronomical systems."},
      {id:"machine-learning",label:"Machine Learning",description:"Representations, generalization, model complexity, and data-driven prediction."},
      {id:"pure-mathematics",label:"Pure Mathematics",description:"Algebra, topology, analysis, and mathematically rigorous arguments."},
      {id:"mathematical-physics",label:"Mathematical Physics",description:"Mathematical models and analytical methods for physical systems."},
      {id:"statistical-physics",label:"Statistical Physics",description:"Collective behavior, fluctuations, criticality, and phase transitions."},
      {id:"dynamical-systems",label:"Dynamical Systems",description:"Evolution laws, stability, attractors, and bifurcations."},
      {id:"fluid-mhd",label:"Fluid Dynamics & MHD",description:"Continuum motion and the coupling of conducting fluids to magnetic fields."},
      {id:"scientific-computing",label:"Scientific Computing",description:"Numerical modeling, algorithms, reproducibility, and computational experiments."},
      {id:"curiosities",label:"Scientific Curiosities",description:"Playful questions that reveal deeper scientific and mathematical structures."},
      {id:"general",label:"General",description:"Orientation to the blog and its research notes."}
    ],
    topicEdges: [
      ["topology-geometry","pure-mathematics"],["topology-geometry","astrophysics"],
      ["topology-geometry","dynamical-systems"],["topology-geometry","machine-learning"],
      ["pure-mathematics","curiosities"],["pure-mathematics","mathematical-physics"],
      ["mathematical-physics","statistical-physics"],["mathematical-physics","fluid-mhd"],
      ["mathematical-physics","dynamical-systems"],["statistical-physics","dynamical-systems"],
      ["fluid-mhd","astrophysics"],["scientific-computing","topology-geometry"],
      ["scientific-computing","machine-learning"],["scientific-computing","astrophysics"],
      ["scientific-computing","statistical-physics"],["scientific-computing","dynamical-systems"],
      ["scientific-computing","fluid-mhd"],["general","scientific-computing"]
    ],
    concepts: [
      {id:"hele-shaw-flow",label:"Hele–Shaw flow",description:"Steady viscous flow in a thin gap reduces, under lubrication assumptions, to a scalar pressure-driven flux model.",topics:["Fluid Dynamics & MHD","Mathematical Physics"],postIds:["can-a-fluid-solve-a-maze"],labIds:["maze"],researchIds:["mhd"],related:["graph-laplacian","hydraulic-resistance"]},
      {id:"graph-laplacian",label:"Weighted graph Laplacian",description:"A matrix encoding edge conductances and local conservation; Dirichlet constraints give a grounded linear system for pressure.",topics:["Scientific Computing","Pure Mathematics"],postIds:["can-a-fluid-solve-a-maze"],labIds:["maze"],researchIds:[],related:["hele-shaw-flow","hydraulic-resistance"]},
      {id:"hydraulic-resistance",label:"Hydraulic resistance & paths",description:"Inverse conductance determines edge resistance. Geometric shortest paths, minimum series resistance and steady network flow are different quantities.",topics:["Fluid Dynamics & MHD","Scientific Computing","Scientific Curiosities"],postIds:["can-a-fluid-solve-a-maze"],labIds:["maze"],researchIds:[],related:["graph-laplacian"]},
      {id:"persistent-homology",label:"Persistent homology",description:"Tracks the birth and death of homological features as a filtration parameter varies.",topics:["Topology & Geometry","Scientific Computing"],postIds:["topological_light_curves","topological_stellar_spectra","topological-representation-of-exoplanet-transits"],labIds:["topology"],researchIds:["topoagn","mastermaze","topodos","galaxy","gw","asteroseismology","barkhausen"],related:["filtration","delay-embedding"]},
      {id:"filtration",label:"Filtration",description:"A nested family of spaces or complexes indexed by a parameter, enabling multiscale comparison.",topics:["Topology & Geometry","Pure Mathematics"],postIds:["topological_light_curves","topological_stellar_spectra","topological-representation-of-exoplanet-transits"],labIds:["topology"],researchIds:["topodos"],related:["persistent-homology"]},
      {id:"delay-embedding",label:"Delay-coordinate embedding",description:"Represents a scalar time series by vectors of delayed observations; the reconstructed geometry depends on sampling, lag, and embedding dimension.",topics:["Topology & Geometry","Dynamical Systems"],postIds:["topological_light_curves","topological-representation-of-exoplanet-transits"],labIds:["exoplanet","topology"],researchIds:["topoagn","nonlinear"],related:["persistent-homology","signal-representation"]},
      {id:"fourier-series",label:"Fourier series",description:"Represents a periodic function or parameterized curve through harmonic coefficients.",topics:["Pure Mathematics","Scientific Computing"],postIds:["von-neumann-elephant-part-2"],labIds:["fourier"],researchIds:[],related:["signal-representation","model-complexity"]},
      {id:"model-complexity",label:"Model complexity",description:"The flexibility of a hypothesis class; greater expressiveness does not guarantee out-of-sample predictive performance.",topics:["Machine Learning","Scientific Computing"],postIds:["von-neumann-elephant-part-1","von-neumann-elephant-part-2","cnn_1d_vs_2d_time_series"],labIds:[],researchIds:["galaxy","mhd"],related:["generalization","convolution"]},
      {id:"generalization",label:"Generalization & overfitting",description:"The distinction between fitting observed data and making reliable predictions on unseen examples.",topics:["Machine Learning"],postIds:["von-neumann-elephant-part-1","cnn_1d_vs_2d_time_series"],labIds:[],researchIds:[],related:["model-complexity"]},
      {id:"convolution",label:"Convolutional networks",description:"Neural networks built from local, shared convolutional operations; representation and architecture determine computational costs.",topics:["Machine Learning","Scientific Computing"],postIds:["cnn_1d_vs_2d_time_series"],labIds:[],researchIds:["mhd","galaxy"],related:["signal-representation"]},
      {id:"finite-fields",label:"Finite fields",description:"Fields with finitely many elements; their cardinalities are prime powers.",topics:["Pure Mathematics"],postIds:["finite_field"],labIds:[],researchIds:[],related:[]},
      {id:"homotopy",label:"Homotopy & fundamental groups",description:"Topological tools for continuous deformation and the classification of loops up to homotopy.",topics:["Pure Mathematics","Topology & Geometry","Scientific Curiosities"],postIds:["why-cant-i-take-my-underwear-off-topologically"],labIds:[],researchIds:[],related:["persistent-homology"]},
      {id:"exoplanet-transit",label:"Exoplanet transits",description:"Brightness changes caused by a planet crossing the visible stellar disk, modeled here as photometric light curves.",topics:["Astrophysics"],postIds:["topological-representation-of-exoplanet-transits"],labIds:["exoplanet"],researchIds:[],related:["signal-representation","delay-embedding"]},
      {id:"stellar-spectra",label:"Stellar spectra",description:"Flux as a function of wavelength or frequency, encoding absorption, emission, and other physical information.",topics:["Astrophysics"],postIds:["topological_stellar_spectra"],labIds:[],researchIds:["asteroseismology"],related:["filtration"]},
      {id:"signal-representation",label:"Signal representations",description:"Alternative descriptions of measurements, including sequences, spectra, point clouds, and images. The choice can preserve or discard information.",topics:["Scientific Computing","Machine Learning","Astrophysics"],postIds:["cnn_1d_vs_2d_time_series","topological_light_curves","topological_stellar_spectra","topological-representation-of-exoplanet-transits"],labIds:["exoplanet","fourier"],researchIds:["topoagn","gw","asteroseismology"],related:["delay-embedding","fourier-series","convolution"]},
      {id:"phase-transitions",label:"Phase transitions",description:"Changes in collective behavior as control parameters vary; finite-system observations are distinct from thermodynamic-limit singularities.",topics:["Statistical Physics","Mathematical Physics"],postIds:[],labIds:["ising"],researchIds:["phase","barkhausen"],related:["ising-model","criticality"]},
      {id:"ising-model",label:"Ising model",description:"A model of interacting binary spins, used to study ordering and fluctuations.",topics:["Statistical Physics"],postIds:[],labIds:["ising"],researchIds:["phase"],related:["phase-transitions"]},
      {id:"criticality",label:"Criticality",description:"Behavior near continuous phase transitions, often involving fluctuations across many length scales.",topics:["Statistical Physics","Mathematical Physics"],postIds:[],labIds:["ising"],researchIds:["phase","barkhausen"],related:["phase-transitions"]},
      {id:"bifurcations",label:"Bifurcations & chaos",description:"Qualitative changes of dynamical behavior and deterministic sensitivity to initial conditions.",topics:["Dynamical Systems","Mathematical Physics"],postIds:[],labIds:["chaos"],researchIds:["nonlinear"],related:["delay-embedding","logistic-map"]},
      {id:"logistic-map",label:"Logistic map",description:"The iteration x(n+1) = r x(n)(1 − x(n)), a simple discrete model with fixed points, cycles, and chaotic regimes.",topics:["Dynamical Systems"],postIds:[],labIds:["chaos"],researchIds:["nonlinear"],related:["bifurcations"]},
      {id:"mhd-waves",label:"Alfvén waves",description:"Transverse waves supported by magnetic tension in an ideally conducting fluid; the lab uses a linearized, uniform-background model.",topics:["Fluid Dynamics & MHD","Mathematical Physics"],postIds:[],labIds:["mhd"],researchIds:["mhd"],related:[]},
      {id:"spectral-gaps",label:"Spectral gaps",description:"Intervals without spectral states or values; their interpretation depends on the physical system and spectral representation.",topics:["Mathematical Physics","Topology & Geometry"],postIds:[],labIds:[],researchIds:["topodos"],related:["persistent-homology"]},
      {id:"trajectory-geometry",label:"Trajectory geometry",description:"Geometric descriptions of time-ordered observations, including motion paths and reconstructed state spaces.",topics:["Topology & Geometry","Dynamical Systems"],postIds:["topological_light_curves"],labIds:["chaos","exoplanet"],researchIds:["mastermaze","nonlinear"],related:["delay-embedding"]}
    ],
    research: [
      {id:"topoagn",label:"TopoAGN",description:"Thesis project: topological observables of active galactic nucleus variability.",path:"research.html#topic-agn",topics:["Astrophysics","Topology & Geometry"]},
      {id:"mastermaze",label:"MasterMaze",description:"Thesis project: geometry and topology of movement trajectories and spatial learning.",path:"research.html#topic-neuroscience",topics:["Dynamical Systems","Topology & Geometry"]},
      {id:"topodos",label:"TopoDOS",description:"Thesis project: persistent topology of quasiperiodic spectra and spectral gaps.",path:"research.html#topic-dos",topics:["Statistical Physics","Topology & Geometry","Mathematical Physics"]},
      {id:"galaxy",label:"Galaxy morphology",description:"Topological and interpretable representations of astronomical images.",path:"research.html#topic-galaxy-morphology",topics:["Astrophysics","Machine Learning","Topology & Geometry"]},
      {id:"gw",label:"Gravitational-wave detection",description:"Topological summaries of gravitational-wave signals under noise.",path:"research.html#topic-gw-low-snr",topics:["Astrophysics","Topology & Geometry"]},
      {id:"asteroseismology",label:"Asteroseismology",description:"Topological descriptions of stellar oscillation spectra and variability.",path:"research.html#topic-asteroseismology",topics:["Astrophysics","Topology & Geometry"]},
      {id:"nonlinear",label:"Nonlinear dynamics",description:"Attractors, transitions, delay embeddings and higher-order organization.",path:"research.html#topic-complex-systems",topics:["Dynamical Systems","Topology & Geometry"]},
      {id:"mhd",label:"Fluid & plasma dynamics",description:"Topology and scientific ML for shocks, vortices, reconnection, turbulence, and predictors.",path:"research.html#topic-mhd",topics:["Fluid Dynamics & MHD","Scientific Computing","Machine Learning"]},
      {id:"barkhausen",label:"Barkhausen noise",description:"Persistent topology of avalanche-like signals in disordered media.",path:"research.html#topic-barkhausen",topics:["Statistical Physics","Topology & Geometry"]},
      {id:"phase",label:"Phase transitions",description:"Topological and Morse-theoretic approaches to lattice models, critical behavior, and order parameters.",path:"research.html#topic-phase-transitions",topics:["Statistical Physics","Mathematical Physics"]}
    ]
  };
});
