
import numpy as np

class RMSProp:
    """
    s <- beta*s + (1-beta)*g^2
    param <- param - lr * g / (sqrt(s) + eps)
    """
    def __init__(self, lr: float, beta: float = 0.9, eps: float = 1e-8):
        self.lr = lr
        self.beta = beta
        self.eps = eps
        self.s = {}  # id(param) -> running avg of squared grads

    def step(self, params_and_grads):
        for p, g in params_and_grads:
            if g is None:
                continue
            key = id(p)
            if key not in self.s:
                self.s[key] = np.zeros_like(p)
            self.s[key] = self.beta * self.s[key] + (1.0 - self.beta) * (g * g)
            p -= self.lr * g / (np.sqrt(self.s[key]) + self.eps)
