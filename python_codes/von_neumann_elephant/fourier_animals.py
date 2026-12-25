import numpy as np
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

LANDMARKS = {
    'owl': [(0, 56), (20, 59), (39, 75), (41, 48), (52, 33), (56, 17), (75, 4), (91, -26), (76, -19), (80, -38), (60, -27), (65, -48), (42, -39), (30, -62), (13, -68), (6, -61), (0, -72), (-6, -61), (-13, -68), (-30, -62), (-42, -39), (-65, -48), (-60, -27), (-80, -38), (-76, -19), (-91, -26), (-75, 4), (-56, 17), (-52, 33), (-41, 48), (-39, 75), (-20, 59)],
    'fox': [(-26, 10), (-51, 25), (-72, 55), (-91, 60), (-105, 48), (-104, 25), (-91, 5), (-69, -5), (-49, -10), (-29, -14), (-29, -39), (-13, -40), (-9, -16), (24, -13), (37, -13), (41, -40), (55, -40), (54, -6), (69, 5), (76, 21), (96, 25), (105, 35), (87, 42), (75, 52), (64, 76), (53, 54), (38, 69), (37, 42), (23, 25), (1, 18)],
    'whale': [(-88, 10), (-84, 30), (-66, 47), (-40, 54), (-10, 50), (20, 40), (45, 26), (67, 14), (75, 32), (101, 49), (95, 25), (81, 8), (99, -9), (107, -25), (88, -25), (69, -14), (54, -3), (29, -13), (6, -24), (2, -47), (-12, -57), (-18, -46), (-18, -27), (-42, -30), (-66, -25), (-85, -12), (-91, 0)],
}

N, K = 256, 16

def resample(points, n=N):
    p = np.asarray(points, dtype=float)
    q = np.roll(p, -1, axis=0)
    length = np.linalg.norm(q-p, axis=1)
    s = np.r_[0, np.cumsum(length)]
    u = np.linspace(0, s[-1], n, endpoint=False)
    i = np.searchsorted(s[1:], u, side="right")
    a = (u-s[i])/length[i]
    return p[i] + a[:, None]*(q-p)[i]

def fourier_contour(points, k=K):
    q = resample(points)
    z = q[:, 0] + 1j*q[:, 1]
    C = np.fft.fft(z)/N
    freq = np.fft.fftfreq(N, d=1/N)
    kept = np.where(np.abs(freq) <= k, C, 0)
    z_hat = N*np.fft.ifft(kept)
    rms = np.sqrt(np.mean(np.abs(z-z_hat)**2))
    return z_hat.real, z_hat.imag, rms

def smoothstep(u):
    u = np.clip(u, 0, 1)
    return u*u*(3 - 2*u)

def weight(name, x, y):
    if name == "owl":
        return (28*smoothstep((np.abs(x)-45)/45)
                  *smoothstep((45-y)/30))
    if name == "fox":
        return 22*smoothstep((-x-35)/65)
    return 18*smoothstep((x-45)/55)

fig, axes = plt.subplots(1, 3, figsize=(12, 4))
animals = []
for ax, (name, pts) in zip(axes, LANDMARKS.items()):
    x, y, rms = fourier_contour(pts)
    line, = ax.plot([], [], lw=2)
    ax.set(xlim=(-127, 127), ylim=(-100, 100),
           title=f"{name.title()} · RMS={rms:.2f}")
    ax.set_aspect("equal")
    ax.axis("off")
    animals.append((name, x, y, line))

def update(frame):
    tau = frame/30
    phase = np.sin(2.6*tau)
    for name, x, y, line in animals:
        yd = y + phase*weight(name, x, y)
        line.set_data(np.r_[x, x[0]], np.r_[yd, yd[0]])
    return [a[-1] for a in animals]

ani = FuncAnimation(fig, update, frames=range(0, 145),
                    interval=1000/30, blit=True)
plt.tight_layout()
plt.show()

