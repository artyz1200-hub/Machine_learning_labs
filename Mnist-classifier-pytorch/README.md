# MNIST classifier

**Can a very small network read handwritten digits?**

## Result

Yes. It names **97.52%** of the 10,000 test digits correctly. That leaves 248 mistakes.

<img src="ph/image_1.png" alt="Eight test digits with the model answer above each one. All eight answers are correct" width="640">

These are the first eight test images. The notebook did not save any of the mistakes.

## Data

MNIST: grayscale pictures of handwritten digits, 28 × 28 pixels each. The model trains on the training split and is measured on the full test split.

<img src="ph/image.png" alt="Eight digits from the training data with their labels" width="420">

## Method

- The 28 × 28 picture becomes a list of 784 numbers.
- Pixel values are normalized with mean 0.1307 and standard deviation 0.3081.
- One hidden layer has 128 units with ReLU. The output layer has 10 units, one per digit.
- Training: cross-entropy loss, Adam with learning rate 0.001, batch size 64, 3 epochs.

| Epoch | Loss of the last batch |
| --- | --- |
| 1 | 0.1754 |
| 2 | 0.0134 |
| 3 | 0.0444 |

This is the loss of one batch, not the average of the epoch. That is why it can go up.

## Run

```bash
git clone https://github.com/artyz1200-hub/Machine_learning_labs.git
cd Machine_learning_labs/Mnist-classifier-pytorch
pip install -r requirements.txt
jupyter notebook simple_mnist_nn.ipynb
```

The notebook downloads MNIST. It uses a GPU if there is one. The paths were checked, but the commands were not run again for this README.

## Limits

- It is one run without a fixed random seed. A new run will give a slightly different number.
- There is no validation split.
- The cell numbers jump from 5 to 9 before training. The model may have trained longer than 3 epochs.
- MNIST is an easy dataset. The result says little about real photos.

[All projects](../README.md)
