
import numpy as np

class GradientDescentMomentum:
    """
    v <- beta*v + (1-beta)*grad
    param <- param - lr * v
    """
    def __init__(self, lr: float, beta: float = 0.9):
        self.lr = lr
        self.beta = beta
        self.v = {}  # maps id(param) -> velocity ndarray

    def step(self, params_and_grads):
        for p, g in params_and_grads:
            if g is None:
                continue
            key = id(p)
            if key not in self.v:
                self.v[key] = np.zeros_like(p)
            self.v[key] = self.beta * self.v[key] + (1.0 - self.beta) * g 
            p -= self.lr * self.v[key]
