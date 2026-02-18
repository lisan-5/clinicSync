#this file defines the core layers used in our neural network: Linear, ReLU, and Dropout. Each layer has a forward method for the forward pass and a backward method for backpropagation. The Linear layer also includes an apply_l2 method to incorporate L2 regularization into the gradients.
import numpy as np

class Linear:
    def __init__(self, in_features: int, out_features: int):
        self.W = (np.random.randn(in_features, out_features) * np.sqrt(2.0 / in_features)).astype(np.float64)
        self.b = np.zeros((1, out_features), dtype=np.float64)

        self.x_cache = None
        self.dW = None
        self.db = None

    def forward(self, x: np.ndarray) -> np.ndarray:
        self.x_cache = x
        return x @ self.W + self.b

    def backward(self, grad_out: np.ndarray) -> np.ndarray:
        x = self.x_cache
        self.dW = x.T @ grad_out
        self.db = np.sum(grad_out, axis=0, keepdims=True)
        return grad_out @ self.W.T

    def apply_l2(self, l2_lambda: float):
        if self.dW is None:
            return
        self.dW = self.dW + (2.0 * l2_lambda) * self.W

    def params_and_grads(self):
        return [(self.W, self.dW), (self.b, self.db)]

class ReLU:
    def __init__(self):
        self.mask = None

    def forward(self, x: np.ndarray) -> np.ndarray:
        self.mask = (x > 0)
        return x * self.mask

    def backward(self, grad_out: np.ndarray) -> np.ndarray:
        return grad_out * self.mask

class Dropout:
    """
    Inverted Dropout:
    - training: mask ~ Bernoulli(keep_prob), output = x * mask / keep_prob
    - eval: output = x
    """
    def __init__(self, p: float):
        if not (0.0 <= p < 1.0):
            raise ValueError("Dropout p must be in [0, 1).")
        self.p = float(p)
        self.keep_prob = 1.0 - self.p
        self.mask = None
        self.training = True

    def forward(self, x: np.ndarray, training: bool = True) -> np.ndarray:
        self.training = training
        if (not training) or self.p == 0.0:
            self.mask = None
            return x
        # mask: True where we keep
        self.mask = (np.random.rand(*x.shape) < self.keep_prob).astype(x.dtype)
        return (x * self.mask) / self.keep_prob

    def backward(self, grad_out: np.ndarray) -> np.ndarray:
        if (not self.training) or self.p == 0.0 or self.mask is None:
            return grad_out
        return (grad_out * self.mask) / self.keep_prob
