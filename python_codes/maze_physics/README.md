# Maze Physics — independent reference calculation

The interactive browser exhibit solves the weighted graph Laplacian with an iterative solver.
This Python companion independently constructs the finite-volume network and uses SciPy's sparse direct solver, with the exact same four geometry/permeability presets stored in presets.json and the uniform-permeability seed-9 maze stored in seeded-maze.json.

From the repository root (Python 3.11+; the published environment versions are pinned):
```bash
python -m pip install -r python_codes/maze_physics/requirements.txt
python python_codes/maze_physics/experiments.py
```

Produces pressure/flux maps, the permeability sweep, a seeded greedy-route counterexample, two exact scaling checks, the cover, and results.json in blog_assets/maze_physics/. No external dataset, solver backend, or randomness is needed. The tests use the dimensionless grid network; this is not grid convergence of a full continuum Stokes problem. The direct and iterative implementations are compared in the JavaScript regression suite.
