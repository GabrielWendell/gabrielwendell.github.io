"""Reproduce the Maze Physics article's finite-volume/network experiments.

Independent reference implementation using SciPy sparse *direct* linear
solves (the interactive lab uses a JavaScript iterative solver). All geometry
and conductivity fixtures are included; no data download or random sampling.
Run from any directory: python /path/to/experiments.py
Outputs: blog_assets/maze_physics/{results.json,presets.png,branch-flux.png,resolution.png,seeded-maze.png,cover.png}.
"""
from __future__ import annotations
import copy
import heapq
import json
from collections import deque
from pathlib import Path
import numpy as np
import scipy
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import spsolve
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
from matplotlib.colors import Normalize
from matplotlib.patches import Rectangle

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / "blog_assets" / "maze_physics"
FIXTURES = HERE / "presets.json"


def reference_solve(maze, pin=1.0, pout=0.0, viscosity=1.0):
    """Cell centers, equal square-cell geometry, impermeable missing faces."""
    w, h = maze["width"], maze["height"]
    active, k = maze["open"], np.asarray(maze["permeability"], float)
    s, t = maze["source"], maze["sink"]
    n = w*h
    adj = [[] for _ in range(n)]
    edges = []
    assert active[s] and active[t] and s != t and viscosity > 0
    for i in range(n):
        if not active[i]:
            continue
        for j in ([i+1] if i % w < w-1 else []) + ([i+w] if i//w < h-1 else []):
            if active[j]:
                g = (2*k[i]*k[j]/(k[i]+k[j]))/viscosity
                adj[i].append((j, g))
                adj[j].append((i, g))
                edges.append((i, j, g))
    pressure = np.full(n, np.nan)
    pressure[s], pressure[t] = pin, pout
    seen = set()
    for start in range(n):
        if not active[start] or start in seen:
            continue
        comp, pending = {start}, [start]
        while pending:
            i = pending.pop()
            for j, _ in adj[i]:
                if j not in comp:
                    pending.append(j)
                    comp.add(j)
        seen.update(comp)
        boundary = comp & {s, t}
        if not boundary:  # physically undetermined additive constant
            continue
        if len(boundary) == 1:
            pressure[list(comp)] = pressure[next(iter(boundary))]
            continue
        ids = sorted(comp-boundary)
        row = {i: k for k, i in enumerate(ids)}
        if not ids:
            continue
        A = lil_matrix((len(ids), len(ids)))
        b = np.zeros(len(ids))
        for i in ids:
            r = row[i]
            for j, g in adj[i]:
                A[r,r] += g
                if j in row:
                    A[r,row[j]] -= g
                else:
                    b[r] += g*pressure[j]
        pressure[ids] = spsolve(A.tocsr(), b)
    flux = []
    balance = np.zeros(n)
    energy = 0.0
    for i,j,g in edges:
        q = g*(pressure[i]-pressure[j]) if np.isfinite(pressure[i]) and np.isfinite(pressure[j]) else 0.0
        flux.append((i,j,float(q)))
        balance[i] += q
        balance[j] -= q
        energy += q*q/g
    def path(weighted=False):
        dist = {s: 0.0}
        prev = {}
        heap = [(0.0,s)]
        while heap:
            d,i = heapq.heappop(heap)
            if d != dist[i]:
                continue
            if i == t:
                out = [t]
                while out[-1] != s:
                    out.append(prev[out[-1]])
                return out[::-1], d
            for j,g in adj[i]:
                candidate = d+(1/g if weighted else 1)
                if candidate < dist.get(j, float("inf")):
                    dist[j]=candidate
                    prev[j]=i
                    heapq.heappush(heap,(candidate,j))
        return [], None
    shortest, steps = path()
    minres, resistance = path(True)
    # A local route that follows the largest outgoing positive edge current;
    # ties use index order. This is a heuristic, not an optimizer.
    greedy = [s] if shortest else []
    while greedy and greedy[-1] != t:
        i = greedy[-1]
        options = [(float(g*(pressure[i]-pressure[j])),j) for j,g in adj[i]
                   if pressure[i]-pressure[j] > 1e-12]
        if not options:
            greedy = []
            break
        greedy.append(max(options,key=lambda q:(q[0],-q[1]))[1])
        if len(greedy) > n:
            raise AssertionError("Strictly decreasing pressure cannot cycle")
    inner = [i for i in range(n) if active[i] and i not in {s,t}]
    G = float(balance[s]/(pin-pout))
    data = {
        "connected": bool(shortest), "shortest_steps": steps,
        "minimum_resistance": resistance, "minimum_resistance_steps": len(minres)-1 if minres else None,
        "greedy_flow_steps": len(greedy)-1 if greedy else None,
        "source_flux": float(balance[s]), "sink_flux": float(-balance[t]),
        "effective_conductance": G, "dissipation": float(energy),
        "max_node_balance_error": float(np.max(np.abs(balance[inner]))) if inner else 0.,
        "energy_balance_error": float(abs(energy-(pin-pout)*balance[s])),
        "shortest_path": shortest, "minimum_resistance_path": minres, "greedy_flow_path": greedy,
        "pressure": [float(v) if np.isfinite(v) else None for v in pressure],
        "edge_fluxes": [{"a":i, "b":j, "q":q} for i,j,q in flux],
    }
    return data


def branch_currents(m, r):
    s,w=m["source"],m["width"]
    def outgoing(j):
        for edge in r["edge_fluxes"]:
            if edge["a"]==s and edge["b"]==j: return edge["q"]
            if edge["b"]==s and edge["a"]==j: return -edge["q"]
        return 0.
    # The two hand-designed fixtures have common branch endpoints (1,6)
    # and (17,6): direct branch starts east, detour starts north.
    return {"direct":outgoing(s+1), "detour":outgoing(s-w)}


BG, FG, MUTED, GRID = "#0b1628", "#e7eef9", "#a4b7d0", "#28445f"
CYAN, GOLD, PURPLE = "#61d9f0", "#fbd37a", "#bca3f8"
plt.rcParams.update({"figure.facecolor":BG, "axes.facecolor":BG,
                     "savefig.facecolor":BG, "axes.edgecolor":GRID,
                     "axes.labelcolor":FG, "xtick.color":MUTED,"ytick.color":MUTED,
                     "text.color":FG,"font.family":"DejaVu Sans","font.size":10,
                     "axes.spines.top":False,"axes.spines.right":False,
                     "legend.facecolor":BG,"legend.edgecolor":GRID,"legend.labelcolor":FG})


def map_panel(ax,m,r,title):
    w,h=m["width"],m["height"]
    p=np.array([np.nan if a is None else a for a in r["pressure"]]).reshape(h,w)
    cm=plt.colormaps["viridis"].copy();cm.set_bad("#101d30")
    im=ax.imshow(p,cmap=cm,vmin=0,vmax=1,interpolation="none")
    # Explicitly mark floating open cells rather than equating to walls.
    for i,active in enumerate(m["open"]):
        if active and r["pressure"][i] is None:
            ax.add_patch(Rectangle((i%w-.5,i//w-.5),1,1,facecolor="#53627a",edgecolor="#8292a8",hatch="//",lw=.3))
    qmax=max((abs(e["q"]) for e in r["edge_fluxes"]),default=0)
    lines=[];widths=[]
    for e in r["edge_fluxes"]:
        if abs(e["q"])>1e-10:
            a,b=e["a"],e["b"]
            lines.append([(a%w,a//w),(b%w,b//w)])
            widths.append(.5+3*abs(e["q"])/qmax)
    if lines: ax.add_collection(LineCollection(lines,linewidths=widths,colors="#f4f9ff",alpha=.83))
    for i,label,color in [(m["source"],"S",GOLD),(m["sink"],"T",CYAN)]:
        ax.scatter(i%w,i//w,c=color,s=92,edgecolors=BG,lw=1.4,zorder=5)
        ax.text(i%w,i//w,label,ha="center",va="center",color=BG,weight="bold",fontsize=8,zorder=6)
    ax.set_title(f'{title}  |  G = {r["effective_conductance"]:.5f}',fontsize=11,loc="left",pad=10)
    ax.set_xticks([]);ax.set_yticks([]); ax.set_aspect("equal")
    return im


def main():
    OUT.mkdir(exist_ok=True, parents=True)
    fixtures=json.loads(FIXTURES.read_text())
    # Four fixture names and geometry match the browser implementation.
    results={name:reference_solve(m) for name,m in fixtures.items()}
    for name in ("branching","wide-detour"):
        m,r=fixtures[name],results[name]
        r["branch_currents"]=branch_currents(m,r)
        r["detour_fraction"]=r["branch_currents"]["detour"]/r["source_flux"]
        r["dead_end_pressure"]=r["pressure"][10*m["width"]+9]
    assert np.isclose(results["branching"]["effective_conductance"],5/48)
    assert np.isclose(results["wide-detour"]["effective_conductance"],1/16+8/31)
    assert results["branching"]["shortest_steps"]==16
    assert results["wide-detour"]["minimum_resistance_steps"]==24
    assert results["disconnected"]["source_flux"]==0
    for name,r in results.items():
        assert r["max_node_balance_error"]<1e-10,name
        assert r["energy_balance_error"]<1e-10,name
    f,axs=plt.subplots(2,2,figsize=(11,6.8),layout="constrained")
    for ax,name,title in zip(axs.flat,["straight","branching","wide-detour","disconnected"],
                             ["Straight corridor","Uniform parallel paths","Conductive detour","Disconnected"]):
        im=map_panel(ax,fixtures[name],results[name],title)
    f.colorbar(im,ax=axs.ravel().tolist(),label="Dimensionless pressure p",shrink=.78,pad=.02)
    f.suptitle("Pressure fields and conducting edges",fontsize=17,fontweight="bold")
    f.supxlabel("White edges widen with |flow| within each case · S: source, T: sink · Hatched: floating component",fontsize=9,color=MUTED)
    f.savefig(OUT/"presets.png",dpi=180)
    plt.close(f)

    sweep=[]
    ks=np.unique(np.r_[np.geomspace(.125,16,65),1.,23/15,8.])
    for k in ks:
        m=copy.deepcopy(fixtures["branching"])
        w=m["width"]
        for y in range(2,7):
            for x in range(1,18):
                if (y==2 or x in (1,17)) and y<6:
                    m["permeability"][y*w+x]=float(k)
        r=reference_solve(m)
        q=branch_currents(m,r)
        assert np.isclose(q["direct"],1/16,atol=1e-11)
        assert np.isclose(q["detour"],1/(1+23/k),atol=1e-11)
        sweep.append({"k":float(k),**q,"detour_fraction":q["detour"]/r["source_flux"],"effective_conductance":r["effective_conductance"]})
    f,ax=plt.subplots(figsize=(9,4.9),layout="constrained")
    x=[s["k"] for s in sweep]
    ax.plot(x,[s["direct"] for s in sweep],color=CYAN,lw=2.5,label="Direct path · 16 edges")
    ax.plot(x,[s["detour"] for s in sweep],color=GOLD,lw=2.5,label="Detour · 24 edges")
    ax.axvline(23/15,ls="--",color=PURPLE,lw=1.7,label="Equal branch flow: k = 23/15")
    ax.scatter([1,8],[1/(1+23),1/(1+23/8)],color=GOLD,s=45,zorder=5)
    ax.set(xscale="log",xlabel="Detour permeability k (direct path and endpoints k=1)",ylabel="Branch flow Q (Δp=1, μ=1)")
    ax.grid(alpha=.42,color=GRID);ax.legend(loc="upper left")
    ax.set_title("A longer path can carry more flow",loc="left",fontsize=15,weight="bold",pad=12)
    f.savefig(OUT/"branch-flux.png",dpi=180);plt.close(f)

    series=[]
    for length in [4,8,16,32,64,128]:
        m={"width":length+1,"height":1,"open":[True]*(length+1),"permeability":[1.]*(length+1),"source":0,"sink":length}
        r=reference_solve(m)
        assert np.isclose(r["effective_conductance"],1/length,atol=1e-12)
        series.append({"edges":length,"G":r["effective_conductance"],"exact":1/length,"abs_error":abs(r["effective_conductance"]-1/length)})
    scale=[]
    for mu in [.5,1,2,4]:
        for dp in [.5,1,2,4]:
            r=reference_solve(fixtures["branching"],pin=dp,pout=0,viscosity=mu)
            expected=(5/48)*dp/mu
            assert np.isclose(r["source_flux"],expected,atol=1e-10)
            scale.append({"pressure_drop":dp,"viscosity":mu,"Q":r["source_flux"],"expected":expected})
    f,(a,b)=plt.subplots(1,2,figsize=(10.7,4.4),layout="constrained")
    ll=np.array([s["edges"] for s in series])
    a.loglog(ll,1/ll,color=GOLD,label="Exact 1/L",lw=2)
    a.scatter(ll,[s["G"] for s in series],s=52,facecolor=BG,edgecolor=CYAN,label="Direct solve",zorder=3)
    a.set(xlabel="Unit-resistance edges L",ylabel="Effective conductance G",title="Series-resistance check")
    ratio=np.array([s["pressure_drop"]/s["viscosity"] for s in scale])
    x=np.linspace(0,max(ratio),100)
    b.plot(x,(5/48)*x,color=GOLD,label="Exact (5/48) Δp/μ",lw=2)
    b.scatter(ratio,[s["Q"] for s in scale],s=52,facecolor=BG,edgecolor=CYAN,label="Direct solve",zorder=3)
    b.set(xlabel="Pressure drop / viscosity Δp/μ",ylabel="Source flow Q",title="Linearity and viscosity check")
    for ax in (a,b):
        ax.grid(alpha=.4,color=GRID);ax.legend()
    f.suptitle("Two exact network-scaling tests",fontsize=16,fontweight="bold")
    f.savefig(OUT/"resolution.png",dpi=180);plt.close(f)

    # A uniformly permeable loopy maze where the locally greedy flow route
    # is longer than the exact shortest (and minimum-resistance) route.
    seeded=json.loads((HERE/"seeded-maze.json").read_text())
    m=seeded["maze"]
    loopy=reference_solve(m)
    assert loopy["shortest_steps"] == loopy["minimum_resistance_steps"] == 34
    assert loopy["greedy_flow_steps"] == 38
    assert loopy["max_node_balance_error"] < 1e-10
    f,axes=plt.subplots(1,2,figsize=(11,4.3),layout="constrained")
    for ax,key,title,col in zip(axes,["shortest_path","greedy_flow_path"],
        ["Breadth-first & minimum resistance: 34 edges","Greedy outgoing flow: 38 edges"],[CYAN,GOLD]):
        im=map_panel(ax,m,loopy,title)
        route=loopy[key]
        # Offset the slightly translucent highlight from the white current
        # strokes only by layering; both remain visible on the pressure field.
        ax.plot([i%m["width"] for i in route],[i//m["width"] for i in route],
                color=BG,lw=5,alpha=.75,zorder=3)
        ax.plot([i%m["width"] for i in route],[i//m["width"] for i in route],
                color=col,lw=2.7,ls="--",zorder=4)
    f.colorbar(im,ax=axes.ravel().tolist(),label="Dimensionless pressure p",shrink=.82)
    f.suptitle("Seeded maze (seed 9) · uniform permeability",fontsize=15,fontweight="bold")
    f.savefig(OUT/"seeded-maze.png",dpi=180);plt.close(f)

    # Catalog cover: a visual scientific result, not illustrative stock art.
    f,ax=plt.subplots(figsize=(6,3.1),layout="constrained")
    map_panel(ax,fixtures["wide-detour"],results["wide-detour"],"Maze Physics · conductive detour")
    f.savefig(OUT/"cover.png",dpi=160);plt.close(f)
    payload={"method":"SciPy sparse direct solution of harmonic-conductance graph Laplacian",
             "units":"dimensionless; equal square-cell geometry","numpy":np.__version__,"scipy":scipy.__version__,
             "matplotlib":matplotlib.__version__,"presets":results,"seeded_maze":{"seed":seeded["seed"],"result":loopy},"permeability_sweep":sweep,"series_scaling":series,"pressure_viscosity_scaling":scale}
    (OUT/"results.json").write_text(json.dumps(payload,indent=2,allow_nan=False)+"\n")
    for name,r in results.items():
        print(name, {k:r.get(k) for k in ("source_flux","shortest_steps","minimum_resistance_steps","greedy_flow_steps","max_node_balance_error","energy_balance_error","branch_currents","detour_fraction","dead_end_pressure")})
    print("max series absolute error",max(s["abs_error"] for s in series))
    print("max scaling absolute error",max(abs(s["Q"]-s["expected"]) for s in scale))


if __name__ == "__main__":
    main()
