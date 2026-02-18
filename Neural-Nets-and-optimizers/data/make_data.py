#this file is for generating synthetic data for regression tasks, specifically a noisy sine wave. It also includes a function to split the data into training and validation sets.
import numpy as np

def make_sine_regression(n_samples: int, noise_std: float, seed: int = 42):
    rng = np.random.default_rng(seed)
    # x in [-1, 1]
    X = rng.uniform(-1.0, 1.0, size=(n_samples, 1)).astype(np.float64)
    y_true = np.sin(2.0 * np.pi * X)
    y = (y_true + rng.normal(0.0, noise_std, size=y_true.shape)).astype(np.float64) # add noise to the targets to
    return X, y

def train_val_split(X, y, train_ratio: float, seed: int = 42):
    rng = np.random.default_rng(seed)
    n = X.shape[0]
    idx = np.arange(n)
    rng.shuffle(idx)
    split = int(train_ratio * n)
    tr, va = idx[:split], idx[split:]
    return X[tr], y[tr], X[va], y[va]
