# Progress notes

## Done
- `facts.json`: every number with its file and cell.
- Seven READMEs and the pictures in `docs/img/`.
- The presentation: 10 scenes, 22 steps, speaker notes, QR code, PDF print.
- `tests/test_presentation.py`: facts against notebooks, READMEs and the page against facts, links, keys, QR code.

## How to change it
- Change a number in `facts.json`, then run `python scripts/build_presentation.py`. It writes `docs/presentation/js/data.js` and `docs/img/`.
- Run `python -m pytest tests`.

## Decisions
- Outputs of the image search and sentiment notebooks were cleared. They are read from git history: commits `f60d9ae` and `ea5084b`.
- STL-10 photos are not shown: they come from ImageNet and have no clear license. The scene uses one average colour per photo and the saved distances.
- Fashion-MNIST has no code, so its scene is an empty grid.
- No wrong MNIST prediction was saved. The question to the audience uses the grid of numbers.
- No single disagreement of RoBERTa and Qwen was saved. The scene uses the counts of mistakes.
- `.gitignore` ignores every folder called `data/`, so the deck keeps its data in `docs/presentation/js/data.js`.
- A filled square means measured. An outline means preliminary or missing.
