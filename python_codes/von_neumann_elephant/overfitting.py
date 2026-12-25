import numpy as np
from numpy.polynomial import Chebyshev

rng = np.random.default_rng(2026)
f = lambda x: np.sin(np.pi*x) + .25*np.cos(2*np.pi*x)

x = np.linspace(-1, 1, 14)
y = f(x) + rng.normal(0, .18, len(x))
x_eval = np.linspace(-.98, .98, 100)
y_eval = f(x_eval) + rng.normal(0, .18, len(x_eval))

for degree in range(14):
    model = Chebyshev.fit(x, y, degree, domain=[-1, 1])
    train_mse = np.mean((model(x) - y)**2)
    eval_mse = np.mean((model(x_eval) - y_eval)**2)
    print(degree, train_mse, eval_mse)
