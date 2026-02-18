# this file contains utility functions for plotting learning curves and comparing different optimizers. The plot_learning_curves function generates a plot of training and validation losses over epochs, while the plot_compare function creates a comparison plot for multiple optimizers, showing their training and validation losses on the same graph. Both functions save the generated plots to specified file paths.
import os
import matplotlib.pyplot as plt

def plot_learning_curves(train_losses, val_losses, save_path: str, title: str = ""):
    os.makedirs(os.path.dirname(save_path), exist_ok=True)

    plt.figure()
    plt.plot(train_losses, label="train loss")
    plt.plot(val_losses, label="val loss")
    plt.xlabel("epoch")
    plt.ylabel("MSE")
    # Consistent vertical scale across optimizer plots
    plt.ylim(0, 2)
    if title:
        plt.title(title)
    plt.legend()
    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()

def plot_compare(curves: dict, save_path: str, title: str = "Optimizer Comparison"):
    """
    curves: { name: {"train": [...], "val": [...]} }
    """
    os.makedirs(os.path.dirname(save_path), exist_ok=True)

    plt.figure()
    for name, data in curves.items():
        # Plot only the training curve (ignore validation) as requested
        plt.plot(data["train"], label=f"{name}")
    plt.xlabel("epoch")
    plt.ylabel("MSE")
    # Consistent vertical scale across optimizer comparison plots
    plt.ylim(0, 2)
    plt.title(title)
    plt.legend()
    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()
