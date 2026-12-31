/* Evidence and publication dates for the reproducibility panels.
 * Resource paths are repository-relative; section fragments refer to the
 * unchanged article. A month-only date intentionally does not imply a day.
 * These resources document existing examples, not independent replication.
 */
window.BLOG_RESOURCES = {
  "can-a-fluid-solve-a-maze": {
    date: "2026-12-31",
    note: "All examples use dimensionless steady pressure-driven flow on a four-neighbor weighted network. Presets are synthetic; the browser iterative solver and an independent SciPy sparse direct solver are checked against analytical resistance laws. No full Navier–Stokes or transient dye simulation is claimed.",
    environment: "Python 3.11+, NumPy, SciPy, and Matplotlib (tested versions pinned in requirements.txt); current browser with vanilla JavaScript for the lab.",
    files: [
      {path: "python_codes/maze_physics/experiments.py", label: "Independent reference solver and figure generation", type: "Python"},
      {path: "python_codes/maze_physics/presets.json", label: "Exact maze geometries and conductivities", type: "JSON"},
      {path: "python_codes/maze_physics/seeded-maze.json", label: "Seed-9 uniform maze geometry", type: "JSON"},
      {path: "python_codes/maze_physics/requirements.txt", label: "Tested dependency versions", type: "Text"},
      {path: "blog_assets/maze_physics/results.json", label: "Full numerical results and validation sweeps", type: "JSON"},
      {path: "playground/maze-core.js", label: "Browser network solver and path algorithms", type: "JavaScript"}
    ],
    sections: [
      {fragment: "section-8-computational-experiments", label: "Numerical benchmark cases"},
      {fragment: "section-9-maze-physics-lab", label: "Interactive Maze Physics Lab"},
      {fragment: "section-10-reproducibility", label: "Reproduction instructions"}
    ],
    commands: ["python -m pip install -r python_codes/maze_physics/requirements.txt", "python python_codes/maze_physics/experiments.py"]
  },
  "von-neumann-elephant-part-2": {
    date: "2026-12",
    note: "The Fourier contours are constructed examples rather than observations. The browser implementation and Python scripts provide complementary ways to explore the same ideas.",
    environment: "Python 3, NumPy and Matplotlib.",
    files: [
      {path: "python_codes/von_neumann_elephant/elephant.py", label: "Elephant construction", type: "Python"},
      {path: "python_codes/von_neumann_elephant/fourier_animals.py", label: "Fourier animal contours", type: "Python"},
      {path: "blog_assets/von_neumann_elephant/animals.js", label: "Interactive implementation", type: "JavaScript"}
    ],
    commands: ["python -m pip install numpy matplotlib", "python python_codes/von_neumann_elephant/fourier_animals.py"]
  },
  "von-neumann-elephant-part-1": {
    date: "2026-12",
    note: "The example concerns synthetic regression data. The Python and browser programs explore polynomial fitting; differences in their implementations need not yield identical numerical outputs.",
    environment: "Python 3 and NumPy.",
    files: [
      {path: "python_codes/von_neumann_elephant/overfitting.py", label: "Polynomial regression example", type: "Python"},
      {path: "blog_assets/von_neumann_elephant/overfitting.js", label: "Interactive implementation", type: "JavaScript"}
    ],
    commands: ["python -m pip install numpy", "python python_codes/von_neumann_elephant/overfitting.py"]
  },
  "cnn_1d_vs_2d_time_series": {
    date: "2026-11-21",
    note: "The comparison uses synthetic time series. The package contains the experiment code and environment information; the JSON file records the results used on the website. Results may vary with hardware and numerical-library versions.",
    environment: "Use the versions specified in requirements.txt.",
    files: [
      {path: "files/cnn_time_series/cnn_1d_vs_2d_blog_package.zip", label: "Complete experiment package", type: "ZIP"},
      {path: "python_codes/cnn_time_series/experiments.py", label: "Experiment and training code", type: "Python"},
      {path: "python_codes/cnn_time_series/requirements.txt", label: "Environment requirements", type: "Text"},
      {path: "blog_assets/cnn_time_series/results.json", label: "Recorded results", type: "JSON"}
    ],
    sections: [{fragment: "reproducing-and-extending-the-comparison", label: "Original reproduction instructions"}]
  },
  "finite_field": {
    date: "2026-09-16",
    note: "This mathematical essay is proof-based. Its computational check uses the Python standard library and does not require an external dataset. The notebook preserves the article’s formula and adds small verification checks.",
    environment: "Python 3 (standard library only; open the notebook using a Jupyter-compatible environment).",
    files: [{path: "notebooks/finite-field-counts.ipynb", label: "Irreducible polynomial counts notebook", type: "Notebook"}],
    sections: [{fragment: "section-9-a-small-computational-check", label: "Computational check in the article"}]
  },
  "why-cant-i-take-my-underwear-off-topologically": {
    date: "2026-09-04",
    note: "This is a mathematical and conceptual essay, not a numerical experiment. The arguments, diagrams and references in the article are the material for checking the reasoning.",
    sections: [{fragment: "section-references-and-further-reading", label: "References and further reading"}]
  },
  "topological-representation-of-exoplanet-transits": {
    date: "2026-08-28",
    note: "The example uses a simulated, noisy transit light curve, not measured telescope data. The Python source documents the modeling and topological analysis.",
    environment: "Python 3, NumPy, Matplotlib, scikit-learn, batman-package, ripser and persim.",
    files: [
      {path: "python_codes/topological_exoplanet_transit.py", label: "Synthetic transit analysis", type: "Python"},
      {path: "blog_assets/topological-exoplanet-transit/topological_exoplanet_transit.png", label: "Published example figure", type: "PNG"}
    ],
    sections: [
      {fragment: "section-6-1-dependencies", label: "Original dependency instructions"},
      {fragment: "section-5-interactive-transit-to-topology-laboratory", label: "Interactive transit laboratory"}
    ],
    commands: ["python -m pip install numpy matplotlib scikit-learn batman-package ripser persim", "python python_codes/topological_exoplanet_transit.py"]
  },
  "topological_stellar_spectra": {
    date: "2026-08-20",
    note: "The supplied experiment constructs synthetic stellar spectra. The standalone Python script writes its generated figures to the repository's assets directory; the published figures are linked separately.",
    environment: "Python 3, NumPy, SciPy and Matplotlib.",
    files: [
      {path: "python_codes/topological_stellar_spectra.py", label: "Synthetic spectra and persistence", type: "Python"},
      {path: "blog_assets/stellar-spectra-topology/stellar-spectrum-topology-overview.png", label: "Overview figure", type: "PNG"},
      {path: "blog_assets/stellar-spectra-topology/stellar-spectrum-sublevel-filtration.png", label: "Sublevel filtration figure", type: "PNG"},
      {path: "blog_assets/stellar-spectra-topology/stellar-spectrum-broadening-comparison.png", label: "Broadening comparison figure", type: "PNG"}
    ],
    sections: [{fragment: "experiment", label: "Experimental design"}, {fragment: "results", label: "Results"}],
    commands: ["python -m pip install numpy scipy matplotlib", "python python_codes/topological_stellar_spectra.py"]
  },
  "topological_light_curves": {
    date: "2026-04-17",
    note: "The standalone script illustrates delay embeddings and recurrence using synthetic light curves. It creates example plots rather than implementing the article's entire persistent-homology workflow.",
    environment: "Python 3, NumPy, Matplotlib and smplotlib.",
    files: [{path: "python_codes/topological_light_curves.py", label: "Synthetic light-curve plots", type: "Python"}],
    sections: [{fragment: "section-10-minimal-python-code", label: "Minimal Python code in the article"}],
    commands: ["python -m pip install numpy matplotlib smplotlib", "python python_codes/topological_light_curves.py"]
  },
  "welcome": {
    date: "2026-01-15",
    note: "This introductory note does not report a computational experiment or dataset."
  }
};
