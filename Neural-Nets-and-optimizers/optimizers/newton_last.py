import numpy as np

class NewtonLastLayer:
    def __init__(self, damping: float = 1e-3):
        self.damping = damping

    def step(self, last_linear_layer, y_pred: np.ndarray, y_true: np.ndarray, l2_lambda: float = 0.0):
        Hfeat = last_linear_layer.x_cache
        if Hfeat is None:
            raise RuntimeError("last_linear_layer.x_cache is None. Run forward() before Newton step.")

        N = y_true.shape[0]
        ones = np.ones((N, 1), dtype=Hfeat.dtype)
        Phi = np.concatenate([Hfeat, ones], axis=1)  # (N, hidden_dim+1)

        r = (y_pred - y_true)

        g = (2.0 / N) * (Phi.T @ r)                 # (hidden_dim+1, out_dim)
        H = (2.0 / N) * (Phi.T @ Phi)               # (hidden_dim+1, hidden_dim+1)

        # Ridge/L2 on weights only (not bias):
        # add 2*lambda to the Hessian block corresponding to weights
        if l2_lambda > 0.0:
            hidden_dim = last_linear_layer.W.shape[0]
            ridge = np.zeros_like(H)
            ridge[:hidden_dim, :hidden_dim] = 2.0 * l2_lambda * np.eye(hidden_dim, dtype=H.dtype)
            H = H + ridge

        H_damped = H + self.damping * np.eye(H.shape[0], dtype=H.dtype)

        delta = np.linalg.solve(H_damped, g)

        hidden_dim = last_linear_layer.W.shape[0]
        dW = delta[:hidden_dim, :]
        db = delta[hidden_dim:, :].T

        last_linear_layer.W -= dW
        last_linear_layer.b -= db.reshape(1, -1)
