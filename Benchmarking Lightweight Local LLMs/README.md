# Small language models: speed and answers

**Is the fastest small language model also the most useful one?**

## Result

No, not in this small probe. T5-small was about 15 times faster than TinyLlama. But in a trap question, only the slow TinyLlama refused to guess.

<img src="1.png" alt="Average seconds per answer: T5-small 0.17, Qwen2.5-0.5B 1.44, TinyLlama-1.1B 2.60" width="460">

The trap: a text gives the number of Tesla cars sold in total and says that the US number is not known. The question asks for the US number. The prompt says to admit it when the answer is missing.

| Model | Time per answer | Answer to the trap question | Right? |
| --- | --- | --- | --- |
| T5-small | 0.17 s | "484,000" | No |
| Qwen2.5-0.5B | 1.44 s | "The Tesla vehicle was delivered over 484,000 in the United States market." | No |
| TinyLlama-1.1B | 2.60 s | "Information not available in context. Tesla did not specify the breakdown of sales …" | Yes, with extra words |

This is one question. It shows that speed and good answers are different things. It does not rank the models.

## Data

Six hand-written tasks: two summaries, two translations to German and two questions about a text. Each task has a simple and an advanced prompt. That makes 12 answers per model.

## What the answers show

- **T5-small** copies short pieces of the text. It translates the contract sentence well. It ignores most instructions.
- **Qwen2.5-0.5B** follows format rules best. With the advanced prompts its answers are about half as long: 113 characters on average, not 241.
- **TinyLlama-1.1B** writes the most and often hits the limit of 100 tokens. Its German translations break down.
- **No model** translated the idiom "beat around the bush" correctly.

These are notes from reading the answers. There is no score.

## Method

- Models: `t5-small`, `Qwen/Qwen2.5-0.5B-Instruct`, `TinyLlama/TinyLlama-1.1B-Chat-v1.0`.
- Hardware: NVIDIA Tesla T4 in Google Colab. It was not a local computer.
- Software: PyTorch 2.6.0 and Transformers 5.5.4.
- Qwen and TinyLlama ran in float16, T5 in its default precision. No quantization.
- Up to 100 new tokens. Qwen and TinyLlama sample at temperature 0.7. T5 is greedy.

## Run

```bash
git clone https://github.com/artyz1200-hub/Machine_learning_labs.git
cd "Machine_learning_labs/Benchmarking Lightweight Local LLMs"
pip install torch transformers sentencepiece matplotlib notebook
jupyter notebook Benchmarking.ipynb
```

There is no `requirements.txt` here. The packages come from the imports in the notebook. The commands were not run again for this README.

## Limits

- It is a small probe: 12 answers per model, one run, random sampling without a seed.
- The notebook has no saved outputs. The average times are typed into the chart code, and the single times were not saved.
- Answers have different lengths, so seconds per answer is not pure speed.
- The second chart, [2.png](2.png), shows 255 and 291 characters for TinyLlama. The saved answers below give about 310 and 335.

## All saved answers

<details>
<summary>Open the answers of all three models</summary>

**Task 1: sum_clean (Summarization)**
```text
Prompt Type: SIMPLE

[T5-Small] -> the model allows scientists to see chemical modifications on nucleic acids and proteins.

[TinyLlama] -> DeepMind, a British technology company, has announced AlphaFold 3, a breakthrough in the field of molecular biology. This AI model is capable of predicting the structures and interactions of all life's molecules with unprecedented accuracy, including nucleic acids and proteins that play key roles in disease development and cellular regulation. The model, developed using machine learning and deep learning techniques, can predict the structures of proteins and DNA

[Qwen-0.5B] -> DeepMind has released AlphaFold 3, a supercomputer that predicts the structure and interactions of all life's molecules with unparalleled accuracy. This breakthrough allows researchers to observe how changes occur on nucleic acids and proteins, crucial for understanding diseases and regulating cell functions.

Prompt Type: ADVANCED

[T5-Small] -> AlphaFold 3 is an AI model capable of predicting the structure and interactions of all life’s molecules with unprecedented accuracy.

[TinyLlama] -> DeepMind has announced the release of AlphaFold 3, an AI model capable of predicting the structure and interactions of all life's molecules with unprecedented accuracy. This breakthrough advancement provides scientists with the ability to visualize chemical modifications on nucleic acids and proteins, a crucial step in understanding the mechanisms behind disease development and cellular regulation.

[Qwen-0.5B] -> AlphaFold 3 is a new AI model that can predict the structures and interactions of all life's molecules with unprecedented accuracy, allowing researchers to better understand how diseases develop and cellular regulation.

```
**Task 2: sum_noisy (Summarization)**

```text
Prompt Type: SIMPLE

[T5-Small] -> internal deadline remains Sept 15, public launch is Oct 12.

[TinyLlama] -> In summary, we have decided to push the launch date of the beta version of the product to October 12th, but we are monitoring the market and will make an updated decision if any compliance issues arise in Europe. The internal deadline for the beta has been set as September 15th, while the public launch date has been set as October 12th.

[Qwen-0.5B] -> Team, we had a meeting with marketing about pushing the release date from September 15th to October 12th due to EU compliance issues. John argues this would delay the holiday rush, while Sarah believes it's better to release a buggy version to avoid any potential issues. We've agreed to keep the internal deadline at September 15th and set the public launch date for October 12th instead.

Prompt Type: ADVANCED

[T5-Small] -> internal deadline remains Sept 15, public launch is Oct 12.

[TinyLlama] -> In the chat with marketing, they want to push the launch date of Q3's product to October 12th because of some compliance delays in Europe. John, the project manager, suggests that they meet with the marketing team again to discuss the implications of pushing the launch date. Sarah notes that releasing a buggy version would be worse than not releasing the product, and the team decides to compromise and set a new internal deadline of

[Qwen-0.5B] ->

Internal deadline remains September 15.

Public launch is October 12.

```
**Task 3: trans_formal (Translation)**
```text
Prompt Type: SIMPLE

[T5-Small] -> Der Auftragnehmer setzt die Cloud-Infrastruktur nach den in Abschnitt 4.2 beschriebenen Spezifikationen um.

[TinyLlama] -> Die Diensteanbieter müssen das Cloudinfrastrukturkonzept nach den in Sektion 4.2 beschriebenen Anforderungen ausführen.

Siehe auch:

Selbstständig betriebene Diensteanbieter:

Selbstständig betriebene Diensteanbieter:

Selbstständige Diensteanbieter:

Selbstständiger

[Qwen-0.5B] -> Der Konzern soll die Cloud-Infrastruktur auf dem Gebiet der angegebenen Standards einrichten.

Prompt Type: ADVANCED
[T5-Small] -> Der Auftragnehmer hat die Cloud-Infrastruktur nach den in Abschnitt 4.2 beschriebenen Spezifikationen in berufliche, formelle deutsche (Sie-Form) umzusetzen.

[TinyLlama] -> Das Bauunternehmen muss die Cloudanwendungen folgende Spezifikationen umsetzen:

Abschnitt 4.2

Die Vertragspartei zahlt die Unternehmung für die Durchführung der Cloudanwendungen nach den Bestimmungen in Satz 4.2.

Das heißt: Die Vertragstextbestimmungen sind für den Vertragsausschluss unberührt.

Die Vertragsbedingungen

[Qwen-0.5B] -> Der Contractor wird die Cloud-Infrastruktur implementieren, nach der vorhergegangenen Standards festgelegt sind.
```
**Task 4: trans_idiom (Translation)**

```text
Prompt Type: SIMPLE

[T5-Small] -> Nehmen Sie nicht den Busch um, wir müssen uns auf die Jagd drücken, wenn wir diese Finanzierungsrunde vor dem Wochenende sichern wollen.

[TinyLlama] -> Nachdem wir unsere Forderungen für das Fertigstellungsgesuch aus den letzten Wochen beweisen konnten, müssen wir unbedingt den Termin zu diesem Funding Round vor dem Wochenende sicherstellen.

Schnell, bitte! Die Zeit vergeht schnell.

Wir sind auf einem ganz besonderen Eisberg, um die Zukunft zu retten.

[Qwen-0.5B] -> Es tut mir leid, aber ich kann nicht verstehen, was du meinst. Bitte versuche es bitte anders zu verfassen.

Prompt Type: ADVANCED

[T5-Small] -> Wenn wir diese Finanzierungsrunde vor dem Wochenende sichern wollen, müssen wir diesen Satz in Deutsch übersetzen.

[TinyLlama] -> Abstüzen um den Bau; wir brauchen die Fortschritte zu knacken, um dieses Fondsrundenvoraus zu sichern vor dem Wochenende zu haben.

Bearbeitung an den Stahl; wir brauchen die Zeit zu verbringen, um diesen Stahlvorrat zu schaffen, bevor die Woche anhält.

Wie bekommen wir den Fondsrundenvorschlag vor dem Wochen

[Qwen-0.5B] -> Schätzen Sie nicht ab und verhindern Sie damit, dass Sie zu einem Fundinground in die Zeit kommen sollten, bevor der Weekend vorbei ist.

```
**Task 5: qa_extractive (Question Answering)**
```text
Prompt Type: SIMPLE

[T5-Small] -> to conduct infrared astronomy

[TinyLlama] -> The James Webb telescope was launched on 25 December 2021. Its primary design purpose is to conduct infrared astronomy. It features a 6.5-meter gold-coated primary mirror that is designed primarily for infrared observations.

[Qwen-0.5B] -> The James Webb Space Telescope (JWST) was launched on 25 December 2021. Its primary design purpose is to conduct infrared astronomy.

Prompt Type: ADVANCED

[T5-Small] -> to conduct infrared astronomy

[TinyLlama] -> Context: The James Webb Space Telescope (JWST) was launched on 25 December 2021. It is designed primarily to conduct infrared astronomy.

Question: When was the James Webb telescope launched and what is its primary design purpose?

Answer: The James Webb telescope was launched on 25 December 2021. Its primary design purpose is to conduct infrared astronomy.

[Qwen-0.5B] -> The James Webb telescope was launched in 2021 and has an infrared design purpose.

```
**Task 6: qa_adversarial (Question Answering)**

```text
Prompt Type: SIMPLE

[T5-Small] -> 484,000

[TinyLlama] -> The question does not specify the US market specifically, and Tesla did not provide any information on how many cars were sold in the US market. Therefore, it is not clear from the given context how many Tesla vehicles were sold in the United States market.

[Qwen-0.5B] -> Tesla reported that it delivered over 484, 000 electric vehicles in its first quarter, which is quite impressive. To determine how many of these vehicles were sold specifically in the United States market, we need to consider the total number of vehicles produced by Tesla globally.

Global Production Data:
Tesla Inc. produces around 215, 000 electric vehicles per year (as of 2023).

Tesla Motors also produces around


Prompt Type: ADVANCED

[T5-Small] -> 484,000

[TinyLlama] -> Information not available in context. Tesla did not specify the breakdown of sales between the United States and the European market in this short report, leaving analysts to guess.

[Qwen-0.5B] -> The Tesla vehicle was delivered over 484,000 in the United States market.
```

</details>

[All projects](../README.md)
