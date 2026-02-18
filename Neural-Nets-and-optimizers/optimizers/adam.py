# optimizers/adam.py
import numpy as np

class Adam:
    """
    m <- beta1*m + (1-beta1)*g
    v <- beta2*v + (1-beta2)*g^2
    m_hat = m / (1 - beta1^t)
    v_hat = v / (1 - beta2^t)
    param <- param - lr * m_hat / (sqrt(v_hat) + eps)
    """
    def __init__(self, lr: float, beta1: float = 0.9, beta2: float = 0.999, eps: float = 1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.eps = eps

        self.m = {}  # id(param) -> first moment
        self.v = {}  # id(param) -> second moment
        self.t = 0   # time step

    def step(self, params_and_grads):
        self.t += 1
        for p, g in params_and_grads:
            if g is None:
                continue

            key = id(p)
            if key not in self.m:
                self.m[key] = np.zeros_like(p)
                self.v[key] = np.zeros_like(p)

            self.m[key] = self.beta1 * self.m[key] + (1.0 - self.beta1) * g # update biased first moment estimate
            self.v[key] = self.beta2 * self.v[key] + (1.0 - self.beta2) * (g * g) # update biased second moment estimate

            m_hat = self.m[key] / (1.0 - (self.beta1 ** self.t)) # compute bias-corrected first moment estimate
            v_hat = self.v[key] / (1.0 - (self.beta2 ** self.t)) # compute bias-corrected second moment estimate

            p -= self.lr * m_hat / (np.sqrt(v_hat) + self.eps)
