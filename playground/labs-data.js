/* Site-root-relative paths. Five experiments are rendered by labs.html;
 * the Fourier Zoo and Maze Physics Lab are independent exhibits. */
(function (root, factory) {
  const catalog = factory();
  if (typeof module === "object" && module.exports) module.exports = catalog;
  else root.LAB_CATALOG = catalog;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";
  return Object.freeze([
    { id: "fourier", title: "Fourier Zoo", description: "Build, animate and morph contours with Fourier descriptors.", path: "playground/fourier-zoo.html", postIds: ["von-neumann-elephant-part-2", "von-neumann-elephant-part-1"], topics: ["Topology & Geometry", "Pure Mathematics", "Scientific Computing"], symbol: "∑" },
    { id: "ising", title: "Ising Lab", description: "Observe magnetic domains and fluctuations in a finite two-dimensional spin lattice.", path: "playground/labs.html#ising", postIds: [], topics: ["Mathematical Physics", "Statistical Physics", "Scientific Computing"], symbol: "σ" },
    { id: "topology", title: "Topology Lab", description: "Follow components and loops in a Vietoris–Rips complex as the distance threshold grows.", path: "playground/labs.html#topology", postIds: ["topological_light_curves", "topological_stellar_spectra", "topological-representation-of-exoplanet-transits", "why-cant-i-take-my-underwear-off-topologically"], topics: ["Topology & Geometry", "Pure Mathematics", "Scientific Computing"], symbol: "β" },
    { id: "chaos", title: "Chaos Lab", description: "Explore the logistic map and its transition from fixed points to periodic or chaotic dynamics.", path: "playground/labs.html#chaos", postIds: ["topological_light_curves"], topics: ["Dynamical Systems", "Mathematical Physics", "Scientific Computing"], symbol: "λ" },
    { id: "mhd", title: "MHD Lab", description: "Study the phase, propagation and energy of a linear ideal-MHD Alfvén wave.", path: "playground/labs.html#mhd", postIds: [], topics: ["Fluid Dynamics & MHD", "Mathematical Physics", "Scientific Computing"], symbol: "B" },
    { id: "exoplanet", title: "Exoplanet Lab", description: "Generate a uniform-star transit light curve and inspect its delay-coordinate embedding.", path: "playground/labs.html#exoplanet", postIds: ["topological-representation-of-exoplanet-transits", "topological_light_curves"], topics: ["Astrophysics", "Topology & Geometry", "Scientific Computing"], symbol: "⊕" },
    { id: "maze", title: "Maze Physics Lab", description: "Solve a steady pressure-driven network, edit a maze and compare geometric shortest paths, hydraulic resistance and flow.", path: "playground/maze-physics.html", postIds: ["can-a-fluid-solve-a-maze"], topics: ["Fluid Dynamics & MHD", "Mathematical Physics", "Scientific Computing", "Scientific Curiosities"], symbol: "∇" }
  ]);
});
