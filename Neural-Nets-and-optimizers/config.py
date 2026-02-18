#this file defines a Config dataclass that holds all the hyperparameters and settings for our neural network training. It includes parameters for data generation, model architecture, training process, regularization, dropout, and optimizer-specific settings. The Config class allows us to easily manage and modify these settings in a structured way throughout our codebase.
from dataclasses import dataclass

@dataclass
class Config:
    seed: int = 42 # random seed for reproducibility

    # data
    n_samples: int = 400
    noise_std: float = 0.10 # standard deviation of noise added to the sine wave data
    train_ratio: float = 0.80 

    # model
    input_dim: int = 1
    hidden_sizes: tuple = (64, 64) # two hidden layers with 64 units each
    output_dim: int = 1

    # training
    lr: float = 0.03
    epochs: int = 400
    batch_size: int = 32 # number of samples per mini-batch for training
    print_every: int = 80

    # regularization (L2)
    l2_lambda: float = 1e-3
    use_l2: bool = True

    # dropout
    use_dropout: bool = True
    dropout_p: float = 0.2   # every 1 of 5 activations will be zeroed out on average during training

    # momentum
    momentum_beta: float = 0.9

    # RMSProp
    rmsprop_beta: float = 0.9
    rmsprop_eps: float = 1e-8

    # Adam
    adam_beta1: float = 0.9
    adam_beta2: float = 0.999
    adam_eps: float = 1e-8

    # Newton (last layer)
    newton_damping: float = 1e-1

    # run control
    run_mode: str = "all"

    # outputs
    fig_path_gd: str = "outputs/figures/gd_learning_curve.png"
    fig_path_mom: str = "outputs/figures/momentum_learning_curve.png"
    fig_path_rms: str = "outputs/figures/rmsprop_learning_curve.png"
    fig_path_adam: str = "outputs/figures/adam_learning_curve.png"
    fig_path_newton: str = "outputs/figures/newton_learning_curve.png"
    fig_path_compare: str = "outputs/figures/optimizers_compare.png"

    log_path_gd: str = "outputs/logs/train_log_gd.csv"
    log_path_mom: str = "outputs/logs/train_log_momentum.csv"
    log_path_rms: str = "outputs/logs/train_log_rmsprop.csv"
    log_path_adam: str = "outputs/logs/train_log_adam.csv"
    log_path_newton: str = "outputs/logs/train_log_newton.csv"
