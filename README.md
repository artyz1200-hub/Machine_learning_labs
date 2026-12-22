# Machine learning labs

Six small projects about teaching a machine to see, clean, search, read and answer.

[![The title 784 pixels above six pixel grids, one per project: a digit, a digit half hidden in noise, an empty grid, search results, two blocks of errors, and three speed bars](docs/img/cover.png)](https://artyz1200-hub.github.io/Machine_learning_labs/presentation/)

**[Open the presentation: 784 pixels](https://artyz1200-hub.github.io/Machine_learning_labs/presentation/)**. One 28 × 28 image tells the story of all six projects.

## Projects

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="Mnist-classifier-pytorch"><img src="docs/img/mnist.png" alt="A handwritten 7 made of yellow squares" width="100%"></a><br>
      <b><a href="Mnist-classifier-pytorch">MNIST classifier</a></b><br>
      A network with one hidden layer reads 97.52% of 10,000 test digits.
    </td>
    <td width="33%" valign="top">
      <a href="Mnist-denoising-autoencoder"><img src="docs/img/denoise.png" alt="A handwritten 0. The left half is the noisy input, the right half is the model output" width="100%"></a><br>
      <b><a href="Mnist-denoising-autoencoder">Denoising autoencoder</a></b><br>
      Training error fell from 0.064 to 0.021 in 8 epochs. The test error was not measured.
    </td>
    <td width="33%" valign="top">
      <a href="Fashion-mnist-cnn"><img src="docs/img/fashion.png" alt="An empty grid of pink outlines: no result yet" width="100%"></a><br>
      <b><a href="Fashion-mnist-cnn">Fashion-MNIST CNN</a></b><br>
      Not started. The folder has a list of packages and no code.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="%D0%A1BIR_image_search_engine"><img src="docs/img/cbir.png" alt="Five saved searches. Each row shows a query on the left and its five neighbours placed by distance" width="100%"></a><br>
      <b><a href="%D0%A1BIR_image_search_engine">Image search with DINOv2</a></b><br>
      99.41% of the top 5 results have the same class as the query.
    </td>
    <td width="33%" valign="top">
      <a href="Roberta_vs_Qwen_sentiment"><img src="docs/img/sentiment.png" alt="Two blocks of squares, one square per mistake: 196 for RoBERTa and 121 for Qwen" width="100%"></a><br>
      <b><a href="Roberta_vs_Qwen_sentiment">RoBERTa vs Qwen</a></b><br>
      A prompted Qwen made 121 mistakes in 1,000 reviews. A frozen RoBERTa with a trained head made 196.
    </td>
    <td width="33%" valign="top">
      <a href="Benchmarking%20Lightweight%20Local%20LLMs"><img src="docs/img/llm.png" alt="Three bars for seconds per answer: T5 0.17, Qwen 1.44, TinyLlama 2.60" width="100%"></a><br>
      <b><a href="Benchmarking%20Lightweight%20Local%20LLMs">Small language models</a></b><br>
      T5-small answers in 0.17 s, TinyLlama in 2.60 s. Only TinyLlama refused to guess in a trap question.
    </td>
  </tr>
</table>

## Results

The projects use different data. Do not compare the numbers between rows.

| Project | Task | Data | Method | Result | Measured on |
| --- | --- | --- | --- | --- | --- |
| [MNIST classifier](Mnist-classifier-pytorch) | Name the digit | MNIST | One hidden layer, 128 units | 97.52% accuracy | Test, 10,000 images |
| [Denoising autoencoder](Mnist-denoising-autoencoder) | Remove noise | MNIST with added noise | Fully connected autoencoder | 0.021 MSE | **Training data**, 60,000 images |
| [Fashion-MNIST CNN](Fashion-mnist-cnn) | not recorded | not recorded | not recorded | not recorded | Not started |
| [Image search](%D0%A1BIR_image_search_engine) | Find similar photos | STL-10 | Frozen DINOv2 and FAISS | 99.41% precision at 5 | 8,000 test queries, 5,000 training images as gallery |
| [RoBERTa vs Qwen](Roberta_vs_Qwen_sentiment) | Positive or negative review | IMDB | Trained head vs zero-shot prompt | 80.4% vs 87.9% accuracy | Test, the same 1,000 reviews |
| [Small language models](Benchmarking%20Lightweight%20Local%20LLMs) | Summarize, translate, answer | 6 hand-written tasks | T5-small, Qwen2.5-0.5B, TinyLlama-1.1B | 0.17, 1.44 and 2.60 s per answer | 12 answers per model, no quality score |

## Start here

- **You like pictures:** open the [denoising autoencoder](Mnist-denoising-autoencoder). The result is easy to see.
- **You work with text:** open [RoBERTa vs Qwen](Roberta_vs_Qwen_sentiment). Read the limits too, because the test is not equal.
- **You want small language models:** open the [speed probe](Benchmarking%20Lightweight%20Local%20LLMs). It has all the saved answers.

## How to run

Each project is one notebook. The saved runs used a GPU in Google Colab.

```bash
git clone https://github.com/artyz1200-hub/Machine_learning_labs.git
cd Machine_learning_labs/Mnist-classifier-pytorch
pip install -r requirements.txt
jupyter notebook simple_mnist_nn.ipynb
```

The README in each folder has its own commands. File names and paths were checked. The commands were not run again for this README.

## Limits

- Every result comes from one run.
- The saved outputs of three notebooks were cleared: image search, RoBERTa vs Qwen, and small language models. The numbers of the first two come from older versions in git.
- The times of the language models are typed into the chart code. The raw times were not saved.
- [docs/facts.json](docs/facts.json) lists every number with its file and cell.

## License and data

The code is under the [MIT License](LICENSE). The datasets and models keep their own licenses:

- **MNIST:** Yann LeCun and Corinna Cortes. CC BY-SA 3.0 according to Keras.
- **STL-10:** photos from ImageNet, with no clear license.
- **IMDB reviews:** Maas et al., 2011, with no clear license.
- **Models:** RoBERTa is MIT. DINOv2, Qwen2.5, TinyLlama and T5 are Apache 2.0.
