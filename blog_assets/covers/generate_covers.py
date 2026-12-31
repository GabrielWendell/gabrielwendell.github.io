"""Build original, illustrative scientific covers for the blog index.

Run from any directory: python blog_assets/covers/generate_covers.py
Requires NumPy and Matplotlib. Existing article figures are used directly
for the scientific posts that already have suitable standalone graphics.
"""
from pathlib import Path
import ast
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle
from matplotlib.colors import LinearSegmentedColormap

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
INK = "#0a1428"
CYAN = "#66d6ff"
VIOLET = "#b6a0ff"
MUTED = "#385578"
rng = np.random.default_rng(14)

def canvas():
    fig, ax = plt.subplots(figsize=(9, 5.1), dpi=140)
    fig.patch.set_facecolor(INK)
    ax.set_facecolor(INK)
    ax.axis("off")
    return fig, ax

def save(fig, name):
    fig.subplots_adjust(left=0, right=1, bottom=0, top=1)
    fig.savefig(HERE / (name + ".png"), facecolor=INK, dpi=140)
    plt.close(fig)

def grid(ax, xlim, ylim):
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    for x in np.linspace(*xlim, 13):
        ax.axvline(x, color=MUTED, alpha=.21, lw=.55)
    for y in np.linspace(*ylim, 9):
        ax.axhline(y, color=MUTED, alpha=.21, lw=.55)

def closed_curve(z):
    return np.r_[z, z[0]]

def Fourier_shape(pts, cutoff):
    p = np.asarray(pts, float)
    nxt = np.roll(p, -1, axis=0)
    length = np.linalg.norm(nxt-p, axis=1)
    cumul = np.r_[0, np.cumsum(length)]
    s = np.linspace(0, cumul[-1], 512, endpoint=False)
    i = np.searchsorted(cumul[1:], s, side="right")
    q = p[i] + ((s-cumul[i])/length[i])[:,None]*(nxt-p)[i]
    z = q[:,0] + 1j*q[:,1]
    k = np.fft.fftfreq(len(z), d=1/len(z))
    return np.fft.ifft(np.where(abs(k)<=cutoff, np.fft.fft(z), 0))

def stroke(ax, x, y, color):
    for width, alpha in ((12,.035), (7,.085), (4,.13)):
        ax.plot(x,y, color=color, lw=width, alpha=alpha, solid_capstyle="round")
    ax.plot(x,y, color=color, lw=2.6, solid_capstyle="round")

def menagerie():
    # Pull the exact owl landmark data from the existing reproducible example.
    tree = ast.parse((ROOT / "python_codes/von_neumann_elephant/fourier_animals.py").read_text())
    landmarks = next(ast.literal_eval(n.value) for n in tree.body
                     if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name)
                     and t.id=="LANDMARKS" for t in n.targets))
    fig, ax=canvas()
    grid(ax,(-2.15,2.15),(-1.22,1.22))
    ax.set_aspect("equal")
    t=np.linspace(0,2*np.pi,800)
    x=-60*np.cos(t)+30*np.sin(t)-8*np.sin(2*t)+10*np.sin(3*t)
    y=50*np.sin(t)+18*np.sin(2*t)-12*np.cos(3*t)+14*np.cos(5*t)
    x=x/105-1.10; y=y/105+.02
    stroke(ax,x,y,CYAN)
    ax.add_patch(Circle((20/105-1.10,28/105+.02),.027,color=CYAN))
    owl=closed_curve(Fourier_shape(landmarks["owl"],16))/102+1.08
    approx=closed_curve(Fourier_shape(landmarks["owl"],3))/102+1.08
    ax.plot(approx.real,approx.imag,ls="--",lw=1.0,color=VIOLET,alpha=.45)
    stroke(ax,owl.real,owl.imag,VIOLET)
    for cx in (1.08-.195,1.08+.195):
        ax.add_patch(Circle((cx,.33),.075,edgecolor=VIOLET,facecolor="none",lw=1.25))
        ax.add_patch(Circle((cx,.33),.025,color=VIOLET))
    ax.plot([1.00,1.08,1.16],[.18,.07,.18],color=VIOLET,lw=1.2)
    ax.scatter(x[::42],y[::42], s=10, color="#def7ff", zorder=4)
    ax.scatter(owl.real[::27],owl.imag[::27],s=10,color="#ede5ff",zorder=4)
    save(fig,"fourier-menagerie")

def overfitting():
    fig,ax=canvas(); grid(ax,(-1.08,1.08),(-1.3,1.25))
    x=np.linspace(-1,1,11); y=.63*np.sin(2.8*x)+rng.normal(0,.22,len(x))
    xx=np.linspace(-1.04,1.04,500)
    low=np.polynomial.Polynomial.fit(x,y,3)
    high=np.polynomial.Polynomial.fit(x,y,10)
    ax.plot(xx, .63*np.sin(2.8*xx),color="#64789d",ls="--",lw=1.35)
    stroke(ax,xx,low(xx),CYAN)
    ax.plot(xx,high(xx),color=VIOLET,alpha=.9,lw=1.8)
    ax.scatter(x,y,color="#ecf9ff",s=38,edgecolor=INK,lw=.6,zorder=5)
    save(fig,"overfitting")

def finite_fields():
    fig,ax=canvas()
    p=7
    a,b=np.meshgrid(np.arange(p),np.arange(p))
    cmap=LinearSegmentedColormap.from_list("field",["#133150","#4674a2","#83d8ee","#b6a0ff"],N=p)
    ax.imshow((a*b)%p,extent=(.25,p+.25,.25,p+.25),origin="lower",cmap=cmap,interpolation="nearest",alpha=.94)
    for i in range(p+1):
        v=i+.25
        ax.plot([v,v],[.25,p+.25],color=INK,lw=2)
        ax.plot([.25,p+.25],[v,v],color=INK,lw=2)
    for i in range(p):
        for j in range(p):
            ax.text(j+.75,i+.75,str(i*j%p),color=INK if (i*j%p)>=3 else "#d8eeff",ha="center",va="center",fontsize=13,fontweight="bold")
    for i in range(p):
        ax.text(i+.75,p+.48,str(i),color="#b5cfdf",ha="center",va="center",fontsize=10)
        ax.text(.08,i+.75,str(i),color="#b5cfdf",ha="right",va="center",fontsize=10)
    ax.text(-.30,3.75,r"$\mathbb{F}_7$",ha="right",va="center",fontsize=36,color=CYAN)
    ax.set_xlim(-3.05,9.8);ax.set_ylim(-.1,p+.6);ax.set_aspect("equal")
    save(fig,"finite-fields")

def topology_pants():
    fig,ax=canvas(); grid(ax,(-3.05,3.05),(-1.65,1.65)); ax.set_aspect("equal")
    outer=Circle((0,0),1.43,fc="#1b3955",ec=CYAN,lw=2.4)
    ax.add_patch(outer)
    for i,cx in enumerate((-.61,.61)):
        ax.add_patch(Circle((cx,-.17),.48,fc=INK,ec=VIOLET,lw=2.25))
        ax.add_patch(Circle((cx,-.17),.56,fill=False,ec=VIOLET,lw=1.0,ls="--",alpha=.56))
        ax.text(cx,-.19,r"$C_"+str(i+1)+"$",fontsize=15,ha="center",va="center",color=VIOLET)
        ax.plot([cx,cx*.6],[.31,1.33],c=CYAN,alpha=.62,ls="--",lw=1.3)
    ax.text(0,1.04,r"$C_0$",ha="center",fontsize=16,color=CYAN)
    save(fig,"topology-pants")

def field_notes():
    fig,ax=canvas();grid(ax,(-2.3,2.3),(-1.3,1.3));ax.set_aspect("equal")
    u=np.linspace(0,2*np.pi,56,endpoint=False)
    v=np.linspace(0,2*np.pi,19,endpoint=False)
    U,V=np.meshgrid(u,v)
    x=(1.14+.38*np.cos(V))*np.cos(U)
    y=(1.14+.38*np.cos(V))*np.sin(U)
    z=.38*np.sin(V)
    Y=.55*y+.84*z
    for i in range(len(v)):
        ax.plot(np.r_[x[i],x[i,0]],np.r_[Y[i],Y[i,0]],color=CYAN,alpha=.29,lw=.75)
    for j in range(0,len(u),3):
        ax.plot(np.r_[x[:,j],x[0,j]],np.r_[Y[:,j],Y[0,j]],color=VIOLET,alpha=.4,lw=.7)
    ax.scatter(x[::2,::3],Y[::2,::3],c=z[::2,::3],s=7,cmap="cool",alpha=.75)
    save(fig,"field-notes")

if __name__ == "__main__":
    for make in (menagerie,overfitting,finite_fields,topology_pants,field_notes):
        make()
