#this file defines the MLPRegressor class, which is a multi-layer perceptron for regression tasks. It consists of a sequence of Linear layers followed by ReLU activations, with optional Dropout layers in between. The class includes methods for the forward pass, backward pass, and L2 regularization handling.
import numpy as np
from models.layers import Linear, ReLU, Dropout

class MLPRegressor:
    def __init__(self, input_dim: int, hidden_sizes: tuple, output_dim: int, dropout_p: float = 0.0):
        sizes = (input_dim,) + tuple(hidden_sizes) + (output_dim,)

        self.layers = []
        for i in range(len(sizes) - 2):
            self.layers.append(Linear(sizes[i], sizes[i+1]))
            self.layers.append(ReLU())
            if dropout_p and dropout_p > 0.0:
                self.layers.append(Dropout(dropout_p))
        self.layers.append(Linear(sizes[-2], sizes[-1]))  # final linear output

    def forward(self, x: np.ndarray, training: bool = True) -> np.ndarray:
        out = x
        for layer in self.layers:
            # Dropout needs training flag
            if isinstance(layer, Dropout):
                out = layer.forward(out, training=training)
            else:
                out = layer.forward(out)
        return out

    def backward(self, grad_out: np.ndarray) -> None:
        grad = grad_out
        for layer in reversed(self.layers):
            grad = layer.backward(grad)

    def get_last_linear(self):
        return self.layers[-1]

    def params_and_grads(self, exclude_last: bool = False):
        last_linear = self.get_last_linear() if exclude_last else None
        for layer in self.layers:
            if exclude_last and (layer is last_linear):
                continue
            if hasattr(layer, "params_and_grads"):
                for p, g in layer.params_and_grads():
                    yield p, g

# L2 regularization methods - compute penalty and apply to gradients
    def l2_penalty(self, l2_lambda: float, exclude_last: bool = False) -> float:
        from models.layers import Linear
        total = 0.0
        last_linear = self.get_last_linear() if exclude_last else None
        for layer in self.layers:
            if exclude_last and (layer is last_linear):
                continue
            if isinstance(layer, Linear):
                total += float(np.sum(layer.W * layer.W))
        return l2_lambda * total

# This method applies L2 regularization to the gradients of the parameters. It iterates through the layers of the MLP, and for each Linear layer (except optionally the last one), it adds the L2 penalty term to the gradients of the weights. The L2 penalty is calculated as l2_lambda * W, where W is the weight matrix of the Linear layer. This encourages the model to keep the weights small, which can help prevent overfitting.
    def apply_l2_to_grads(self, l2_lambda: float, exclude_last: bool = False) -> None:
        from models.layers import Linear
        last_linear = self.get_last_linear() if exclude_last else None
        for layer in self.layers:
            if exclude_last and (layer is last_linear):
                continue
            if isinstance(layer, Linear):
                layer.apply_l2(l2_lambda)
