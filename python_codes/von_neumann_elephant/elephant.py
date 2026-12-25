import numpy as np
import matplotlib.pyplot as plt

t = np.linspace(0, 2*np.pi, 1000)
x = -60*np.cos(t) + 30*np.sin(t) - 8*np.sin(2*t) + 10*np.sin(3*t)
y = 50*np.sin(t) + 18*np.sin(2*t) - 12*np.cos(3*t) + 14*np.cos(5*t)

fig, ax = plt.subplots()
ax.plot(x, y)
ax.scatter([20], [28], c="black", s=15)  # decorative eye
ax.set_aspect("equal")
ax.set_title("The von Neumann elephant")
plt.show()
