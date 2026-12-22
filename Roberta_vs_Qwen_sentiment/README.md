# RoBERTa vs Qwen: sentiment

**Which reads reviews better: a small trained head, or a language model that only gets a prompt?**

## Result

The prompted model did. Both models read the same 1,000 IMDB test reviews.

| Model | Setup | Accuracy | Mistakes |
| --- | --- | --- | --- |
| Qwen2.5-1.5B-Instruct | Zero-shot prompt, no training | **87.9%** | 121 |
| RoBERTa-base | Frozen, only the head trained on 5,000 reviews | **80.4%** | 196 |

<img src="image.png" alt="Bar chart of accuracy and F1 for both models, and the confusion matrix of RoBERTa: 438, 77, 119, 366" width="720">

The bars start at 0.70, not at 0, so the gap looks larger than it is. It is 7.5 percentage points.

**This is not an equal test:**

- RoBERTa was not fully fine-tuned. Only a new head was trained, for one epoch. Its test loss was 0.668, and random guessing gives 0.693.
- Qwen read only the first 512 characters of each review. RoBERTa read up to 512 tokens, which is much more text.

So the result compares these two setups. It does not show that one kind of model is better.

## Where they go wrong

| | Negative called positive | Positive called negative |
| --- | --- | --- |
| RoBERTa | 77 of 515 | 119 of 485 |
| Qwen | 19 of 515 | 102 of 485 |

Both models miss positive reviews more often than negative ones. For Qwen the difference is large.

<img src="image-1.png" alt="Confusion matrix of Qwen: 496, 19, 102, 383" width="300">

## Data

IMDB movie reviews (`stanfordnlp/imdb`): 5,000 for training and 1,000 for the test, picked with seed 17. The training part has 2,477 negative and 2,523 positive reviews.

## Method

- **RoBERTa:** 124.6 million parameters. All of them are frozen except the classification head.
- **Qwen:** 1.54 billion parameters in float16. The prompt asks for exactly one word, "positive" or "negative". The answer is greedy, with up to 3 new tokens.
- Qwen followed the format in 999 of 1,000 answers. It said "neutral" once, and the code counted that as negative.
- Qwen needed 40.1 seconds for 1,000 reviews on a GPU, with batches of 8.

## Run

```bash
git clone https://github.com/artyz1200-hub/Machine_learning_labs.git
cd Machine_learning_labs/Roberta_vs_Qwen_sentiment
pip install -r requirements.txt notebook
jupyter notebook llm-sentiment-benchmarking.ipynb
```

The saved run used a GPU in Google Colab. The paths were checked, but the commands were not run again for this README.

## Limits

- The two setups are not equal, as described above.
- It is one run on 1,000 reviews.
- Answers for single reviews were not saved, so there are no examples where the models disagree.
- The current notebook has no saved outputs. The numbers come from the version in commit `ea5084b`.

[All projects](../README.md)
