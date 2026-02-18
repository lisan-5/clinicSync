#this file is the main entry point for training and evaluating different optimization algorithms on a synthetic regression task. It generates a noisy sine wave dataset, splits it into training and validation sets, and trains an MLPRegressor using various optimizers (Gradient Descent, Momentum, RMSProp, Adam, and Newton's method for the last layer). The training process includes logging losses to CSV files and plotting learning curves for each optimizer, as well as a comparison plot if all optimizers are run.
import os
import csv
import numpy as np

from config import Config
from utils.seed import set_seed
from data.make_data import make_sine_regression, train_val_split
from models.mlp import MLPRegressor
from optimizers.momentum import GradientDescentMomentum
from optimizers.rmsprop import RMSProp
from optimizers.adam import Adam
from optimizers.newton_last import NewtonLastLayer
from utils.losses import mse_loss
from utils.plot import plot_learning_curves, plot_compare

#creates mini-batches of data for training. It takes the input data X and labels y, along with the batch size, random seed, and epoch number to ensure reproducibility. The function shuffles the data indices and yields batches of the specified size for each epoch, allowing for stochastic optimization during training.
def iterate_minibatches(X, y, batch_size: int, seed: int, epoch: int):
    rng = np.random.default_rng(seed + epoch)
    n = X.shape[0]
    idx = np.arange(n)
    rng.shuffle(idx)
    for start in range(0, n, batch_size):
        batch_idx = idx[start:start + batch_size]
        yield X[batch_idx], y[batch_idx]


def ensure_dirs(paths):
    for p in paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)

def train_one(cfg: Config, optimizer_name: str):
    dropout_p = cfg.dropout_p if cfg.use_dropout else 0.0
    model = MLPRegressor(cfg.input_dim, cfg.hidden_sizes, cfg.output_dim, dropout_p=dropout_p)

    if optimizer_name == "momentum":
        opt = GradientDescentMomentum(cfg.lr, beta=cfg.momentum_beta)
        fig_path, log_path = cfg.fig_path_mom, cfg.log_path_mom
        title = f"GD + Momentum (beta={cfg.momentum_beta})"
    elif optimizer_name == "rmsprop":
        opt = RMSProp(cfg.lr, beta=cfg.rmsprop_beta, eps=cfg.rmsprop_eps)
        fig_path, log_path = cfg.fig_path_rms, cfg.log_path_rms
        title = f"RMSProp (beta={cfg.rmsprop_beta})"
    elif optimizer_name == "adam":
        opt = Adam(cfg.lr, beta1=cfg.adam_beta1, beta2=cfg.adam_beta2, eps=cfg.adam_eps)
        fig_path, log_path = cfg.fig_path_adam, cfg.log_path_adam
        title = f"Adam (b1={cfg.adam_beta1}, b2={cfg.adam_beta2})"
    elif optimizer_name == "newton":
        opt_hidden = GradientDescentMomentum(cfg.lr, beta=cfg.momentum_beta)
        opt_last = NewtonLastLayer(damping=cfg.newton_damping)
        fig_path, log_path = cfg.fig_path_newton, cfg.log_path_newton
        title = f"Newton (last layer) + Momentum(hidden) (damp={cfg.newton_damping})"
    else:
        raise ValueError("optimizer_name must be 'momentum', 'rmsprop', 'adam', or 'newton'")

    train_losses, val_losses = [], []

    with open(log_path, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["epoch", "train_mse_plus_l2", "val_mse_plus_l2"])

        for epoch in range(cfg.epochs):
            batch_losses = []

            for xb, yb in iterate_minibatches(cfg.X_train, cfg.y_train, cfg.batch_size, cfg.seed, epoch):
                # training=True enables dropout
                y_pred = model.forward(xb, training=True)

                mse, dL_dy = mse_loss(y_pred, yb)
                l2 = model.l2_penalty(cfg.l2_lambda) if cfg.use_l2 else 0.0
                loss = mse + l2
                batch_losses.append(loss)

                model.backward(dL_dy)

                if cfg.use_l2:
                    if optimizer_name == "newton":
                        model.apply_l2_to_grads(cfg.l2_lambda, exclude_last=True)
                    else:
                        model.apply_l2_to_grads(cfg.l2_lambda, exclude_last=False)

                if optimizer_name == "newton":
                    opt_hidden.step(model.params_and_grads(exclude_last=True))
                    last_linear = model.get_last_linear()
                    opt_last.step(
                        last_linear,
                        y_pred=y_pred,
                        y_true=yb,
                        l2_lambda=(cfg.l2_lambda if cfg.use_l2 else 0.0),
                    )
                else:
                    opt.step(model.params_and_grads())

            train_loss = float(np.mean(batch_losses))

            # validation uses training=False (no dropout)
            val_pred = model.forward(cfg.X_val, training=False)
            val_mse, _ = mse_loss(val_pred, cfg.y_val)
            val_l2 = model.l2_penalty(cfg.l2_lambda) if cfg.use_l2 else 0.0
            val_loss = float(val_mse + val_l2)

            train_losses.append(train_loss)
            val_losses.append(val_loss)
            writer.writerow([epoch, train_loss, val_loss])

            if (epoch + 1) % cfg.print_every == 0 or epoch == 0:
                print(f"[{optimizer_name.upper()}] Epoch {epoch+1:4d}/{cfg.epochs} | "
                      f"train (MSE+L2)={train_loss:.6f} | val (MSE+L2)={val_loss:.6f}")

    suffix = []
    if cfg.use_l2: suffix.append("L2")
    if cfg.use_dropout: suffix.append(f"dropout(p={cfg.dropout_p})")
    reg_tag = (" + " + ", ".join(suffix)) if suffix else ""

    plot_learning_curves(train_losses, val_losses, fig_path, title=title + reg_tag)
    print(f"Saved plot: {fig_path}")
    print(f"Saved log : {log_path}")

    return {"train": train_losses, "val": val_losses}

def main():
    cfg = Config()
    ensure_dirs([
        cfg.fig_path_gd, cfg.fig_path_mom, cfg.fig_path_rms, cfg.fig_path_adam, cfg.fig_path_newton, cfg.fig_path_compare,
        cfg.log_path_gd, cfg.log_path_mom, cfg.log_path_rms, cfg.log_path_adam, cfg.log_path_newton
    ])

    set_seed(cfg.seed)

    X, y = make_sine_regression(cfg.n_samples, cfg.noise_std, seed=cfg.seed)
    X_train, y_train, X_val, y_val = train_val_split(X, y, cfg.train_ratio, seed=cfg.seed)
    cfg.X_train, cfg.y_train, cfg.X_val, cfg.y_val = X_train, y_train, X_val, y_val

    curves = {}

    if cfg.run_mode in ("momentum", "all"):
        curves["Momentum"] = train_one(cfg, "momentum")
    if cfg.run_mode in ("rmsprop", "all"):
        curves["RMSProp"] = train_one(cfg, "rmsprop")
    if cfg.run_mode in ("adam", "all"):
        curves["Adam"] = train_one(cfg, "adam")
    if cfg.run_mode in ("newton", "all"):
        curves["Newton"] = train_one(cfg, "newton")

    if cfg.run_mode == "all":
        plot_compare(curves, cfg.fig_path_compare, title="Optimizers Comparison (Train/Val: MSE + L2, Dropout)")
        print(f"Saved comparison plot: {cfg.fig_path_compare}")

if __name__ == "__main__":
    main()
