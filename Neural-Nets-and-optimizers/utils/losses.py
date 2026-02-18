#this file defines the mean squared error loss function, which computes the average squared difference between the predicted values and the true values. It also calculates the gradient of the loss with respect to the predictions, which is used for backpropagation during training.
import numpy as np

def mse_loss(y_pred: np.ndarray, y_true: np.ndarray):
    """
    Returns: (loss_scalar, dL/dy_pred)
    """
    # mean over batch
    diff = y_pred - y_true
    loss = float(np.mean(diff * diff))
    # derivative: (2/N) * (y_pred - y_true)
    grad = (2.0 / y_true.shape[0]) * diff
    return loss, grad
