# Neural Nets and Optimizers — Comparison Report

## 1. Executive Summary

- **Task:** Implement an MLP from scratch (NumPy) with L2 and dropout, compare optimizers on a noisy sine regression task.
- **Optimizers evaluated:** `Momentum` (GD+Momentum), `RMSProp`, `Adam`, `Newton (last layer)`.
- **Headline:** Adam produced the best validation performance and the most stable convergence in this experiment. Newton applied only to the final layer was unstable under mini-batch Hessian estimates and performed worst here.

## 2. Experiment Overview

- Dataset: synthetic sine regression with inputs $x\sim\text{Uniform}([-1,1])$ and targets $y=\sin(2\pi x)+\epsilon$ where $\epsilon\sim\mathcal{N}(0,\sigma^2)$.
- Split: 80% train / 20% val (shuffled).
- Epochs: 400. Batch size: 32.
- Regularization: L2 (λ = 1e-3) and inverted dropout (p = 0.2) on hidden activations.
- Model: MLP with two hidden layers (64 units each), ReLU activations, scalar output.

## 3. Optimizers (brief)

- **Momentum (GD+Momentum):** classical momentum-accelerated gradient descent (velocity smoothing).
- **RMSProp:** per-parameter adaptive learning rates using an EMA of squared gradients.
- **Adam:** momentum + RMS-style normalization with bias correction (commonly robust default).
- **Newton (last layer):** minibatch-based Newton step applied to final linear layer (hidden layers updated via Momentum); includes damping for Hessian regularization.

## 4. Final Numeric Results (epoch 399)

| Optimizer | Train MSE + L2 | Val MSE + L2 |
|---|---:|---:|
| Adam | 0.15252430484530982 | 0.09859183942897748 |
| RMSProp | 0.21910694661593402 | 0.17494618808345513 |
| Momentum | 0.2267770041642939 | 0.21760839505259028 |
| Newton (last layer) | 0.287430673234602 | 0.29683170993845964 |

> Ranking by validation loss: **Adam → RMSProp → Momentum → Newton-last**

## 5. Qualitative Analysis

- **Adam:** Fast early descent, low final validation error, and relatively stable behavior — best overall in this configuration.
- **RMSProp:** Adaptive and competitive but shows larger variance/spikes in the learning curves; likely benefits from additional hyperparameter tuning.
- **Momentum:** Smoother updates but slower convergence; with the same fixed LR it reaches a higher loss than adaptive methods.
- **Newton (last layer):** Unstable and higher final loss. Primary causes:
  - Hessian estimated from mini-batches is noisy; solving the Newton system can produce aggressive/erratic updates.
  - Only the final layer is updated with second-order information while earlier layers change under momentum; the changing features reduce Newton’s effectiveness.
  - Damping and batch size are critical — stronger damping or larger curvature samples would likely be necessary.

## 6. Effect of L2 and Dropout

- **Dropout** increases gradient noise during training but helps generalization; it can amplify optimizer variance and favors optimizers that handle noisy gradients (Adam/RMSProp).
- **L2** penalizes large weights and improves generalization; it is included in both training and validation metrics so reported values reflect the regularized objective.

## 7. Limitations

- Results shown are from a single run/seed and one hyperparameter configuration. For robust conclusions:
  - Repeat experiments with multiple seeds (3–5) and report mean ± std.
  - Perform lightweight hyperparameter sweeps per optimizer (LR, betas, damping).
  - For Newton-style updates, test larger batch sizes or more damping; consider Gauss–Newton or K-FAC for more robust second-order behavior.

## 8. Recommendations & Next Steps

- Use **Adam** as the default optimizer for this task; tune LR and betas for even better performance.
- Run small grid searches (LR ± factor of 3, beta sweeps) and average over seeds to quantify variance.
- If pursuing second-order methods, implement and test Hessian-aggregation strategies, stronger damping, or second-order approximations that work with mini-batches (Gauss–Newton, K-FAC).
- Implement the stretch Muon optimizer and compare it to Adam on matched hyperparameter sweeps (I can implement and run this if you want).

## 9. Artifacts & Reproducibility

- Training orchestrator: `main.py`
- Configuration: `config.py`
- Model code: `models/mlp.py`, `models/layers.py`
- Data generator: `data/make_data.py`
- Optimizers: `optimizers/` (files: `momentum.py`, `rmsprop.py`, `adam.py`, `newton_last.py`)
- Logs: `outputs/logs/` (CSV per optimizer)
- Plots: `outputs/figures/` (PNG learning curves)

