# Neural Nets and Optimizers (NumPy)

implementing a multi-layer perceptron (MLP) in NumPy and comparing several optimizers on a sine-regression task.

## Contents

- `main.py` — training entrypoint. Runs one or more optimizers and saves learning curves and logs.
- `config.py` — experiment configuration (model sizes, training hyperparams, regularization, output paths).
- `data/` — synthetic data generator (`make_sine_regression`) and train/val split.
- `models/` — `layers.py` (Linear, ReLU) and `mlp.py` (MLPRegressor implementation).
- `optimizers/` — simple optimizer implementations: `gd`, `momentum`, `rmsprop`, `adam`, and `newton_last` (Newton step for final linear layer).
- `utils/` — helpers: `losses.py`, `plot.py`, `seed.py`, `metrics.py`.
- `outputs/` — generated plots and logs (created by `main.py`).

## Quick start

1. Install requirements (NumPy and Matplotlib):

   ```bash
   pip install numpy matplotlib
   ```

2. Run the training script (default runs all optimizers):

   ```bash
   python main.py
   ```

3. Results are saved to `outputs/figures/` and `outputs/logs/`.

## What this project does

- Generates a synthetic sine regression dataset: inputs `x` uniformly sampled from `[-1,1]`, targets `y = sin(2πx) + noise`.
- Trains an MLP with two hidden layers (default 64 units each) and a scalar output using several optimizers.
- Compares optimization behavior (training/validation loss) and saves plots/logs.

## Key implementation notes

- Model: feedforward MLP built from `Linear` and `ReLU` layers. Backpropagation is implemented manually: forward caches inputs, backward computes per-layer gradients stored in layer fields.
- Optimizers: simple, stateful or stateless NumPy implementations; each `step()` accepts a list of `(param, grad)` pairs and updates in-place.
- Newton-last: performs a Newton step only on the final linear layer using the minibatch Hessian (with damping). This can be unstable early — adjust `newton_damping` in `config.py` or scale the step.
