# MNIST denoising autoencoder

**Can a network remove noise from a digit?**

## Result

Yes, for most of the saved examples. The training error fell from 0.064 to **0.021** (MSE) in 8 epochs.

![Three rows of eight test digits: original, noisy input and model output. Most outputs are clear, the last 9 is blurred](ph/den_res.png)

Top row: original. Middle row: noisy input. Bottom row: model output. These eight digits are from the test split. The last one, a 9, comes back blurred. The plot stretches the brightness of each picture to the full range, so faint outputs look stronger here.

There is no number for test quality. The error was measured on training data only.

## Data

MNIST: 60,000 training and 10,000 test pictures, 28 × 28 pixels each. The code adds Gaussian noise with factor 0.5 and clips the result to the range from 0 to 1.

<img src="ph/1.png" alt="Six training digits, clean and with added noise" width="560">

## Method

A denoising autoencoder gets a damaged picture and learns to return the clean one. It needs no digit labels.

- The encoder squeezes 784 pixels to 256, then 128, then 64 numbers.
- The decoder goes back the same way to 784 pixels.
- The small middle part cannot hold all the noise, so the model has to keep the shape.
- Training: MSE loss, Adam with learning rate 0.001, batch size 128, new noise for every batch.

<img src="ph/train_loss.png" alt="Training loss for 8 epochs. It falls fast at first and then slowly" width="360">

## Run

```bash
git clone https://github.com/artyz1200-hub/Machine_learning_labs.git
cd Machine_learning_labs/Mnist-denoising-autoencoder
pip install -r requirements.txt
jupyter notebook mnist_denoising_autoencoder.ipynb
```

The notebook downloads MNIST and uses CUDA, Apple MPS or the CPU. The paths were checked, but the commands were not run again for this README.

## Limits

- The test error was not measured.
- Only one kind of noise at one level was tried.
- It is one run, with seed 17.

[All projects](../README.md)
