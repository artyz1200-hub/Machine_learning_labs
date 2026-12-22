# Image search with DINOv2

**Can a model that never saw our labels find similar photos?**

## Result

Yes. On average, **99.41%** of the five nearest photos have the same class as the query. That is 235 wrong neighbours out of 40,000.

<img src="2.png" alt="Confusion matrix for 10 classes. Almost everything is on the diagonal. The largest mix-up is cars that find trucks, 2%" width="560">

Each row is the class of the query. Each column is the class of the photo that was found. Cars find trucks in 2% of cases, trucks find cars in 1%, and cats find dogs in 1%.

One saved mistake is a red vintage truck. Its second neighbour is a dark green vintage car. Both have round headlights and a chrome front, so the mix-up is easy to understand.

## Data

STL-10: photos of 10 classes, 96 × 96 pixels.

- Gallery to search in: 5,000 training images.
- Queries: 8,000 test images.

## Method

1. DINOv2-base (`facebook/dinov2-base`) turns each photo into 768 numbers. The model stays frozen. Nothing is trained here.
2. The numbers are normalized and put in a FAISS index.
3. FAISS compares the query with every photo in the gallery and returns the 5 nearest. The index is exact (`IndexFlatL2`).

Turning all 13,000 photos into numbers took about 3 minutes on a GPU in Google Colab.

## Run

```bash
git clone https://github.com/artyz1200-hub/Machine_learning_labs.git
cd Machine_learning_labs/СBIR_image_search_engine
pip install -r requirements.txt notebook
jupyter notebook dinov2_faiss_image_retrieval.ipynb
```

- The first letter of the folder name is a Cyrillic "С". Copy the command, do not type it.
- `faiss-gpu` has packages for Linux only. On Windows or macOS, install `faiss-cpu`. The notebook searches on the CPU anyway.
- The dataset is a 2.6 GB download.

The paths were checked, but the commands were not run again for this README.

## Limits

- A result is correct when the class matches. That is easier than real visual similarity.
- STL-10 photos come from ImageNet. DINOv2 was pretrained on 142 million images, and nobody checked if they overlap.
- It is one run on 10 classes.
- The current notebook has no saved outputs. The numbers come from the version in commit `f60d9ae`.
- The search examples are not shown here, because STL-10 has no clear license for its photos.

[All projects](../README.md)
