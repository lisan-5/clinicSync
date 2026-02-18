#set the random seed for reproducibility. The set_seed function takes an integer seed as input and sets the random seed for NumPy, ensuring that the same random numbers are generated across different runs of the program when the same seed is used. This is important for debugging and comparing results across different runs.
import numpy as np

def set_seed(seed: int) -> None:
    np.random.seed(seed)
