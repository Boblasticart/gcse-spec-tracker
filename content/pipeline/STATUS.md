# Pipeline status

Last run finished: 2026-12-02 08:17 UTC. This file is written by the pipeline after every run.

## notes

**2282 of 5168 done** (44%). This run: 126 saved, 174 failed the checks.

| Spec | Done | Of |
| --- | ---: | ---: |
| maths_aqa_f (finished) | 88 | 88 |
| maths_aqa_h (finished) | 97 | 97 |
| maths_eduqas_f | 87 | 88 |
| maths_eduqas_h | 98 | 99 |
| maths_ocr_h (finished) | 45 | 45 |
| englang_aqa (finished) | 32 | 32 |
| englang_eduqas (finished) | 31 | 31 |
| englang_edx (finished) | 33 | 33 |
| englang_ocr (finished) | 33 | 33 |
| englit_aqa (finished) | 205 | 205 |
| englit_eduqas (finished) | 154 | 154 |
| englit_ocr (finished) | 147 | 147 |
| bio_edx (finished) | 127 | 127 |
| bio_ocra (finished) | 93 | 93 |
| bio_ocrb | 81 | 85 |
| chem_edx (finished) | 117 | 117 |
| chem_ocra | 93 | 96 |
| chem_ocrb (finished) | 71 | 71 |
| phy_edx (finished) | 133 | 133 |
| phy_ocra (finished) | 107 | 107 |
| phy_ocrb (finished) | 69 | 69 |
| hist_aqa | 150 | 151 |
| hist_eduqas | 104 | 112 |
| hist_edx | 81 | 233 |
| hist_ocra | 6 | 136 |

Not started yet: 27 specs. Waiting for another try: 169 items.

**Stuck (failed 6 runs, needs a person to look): 7**

- maths_eduqas_f.4.0: 6 exam questions or tips (expected at least 8)
- maths_eduqas_h.0.6: gemini/gemini-3.6-flash failed: The AI did not return JSON. (34471 characters, ending "= 3x ⇒ x = 2</text></svg>" } ] }")
- bio_ocrb.0.7: note is only 7561 bytes (expected at least 14000)
- bio_ocrb.2.7: 1 worked examples (expected at least 2)
- bio_ocrb.2.10: bio_ocrb.2.10 figure 1: overlap: "Photosynthesis" overlaps "Respiration"
- bio_ocrb.4.4: 5 exam questions or tips (expected at least 8)
- chem_ocra.5.5: summary is 0 characters (expected at least 200)

## AI providers

| Provider | Requests today |
| --- | ---: |
| gemini | 321 |
| groq | 97 |
| openrouter | 45 |

| Model | Passed | Failed | |
| --- | ---: | ---: | --- |
| gemini/gemini-3.5-flash-lite | 244 | 685 |  |
| gemini/gemini-flash-lite-latest | 46 | 171 |  |
| groq/openai/gpt-oss-20b | 38 | 16 |  |
| groq/openai/gpt-oss-120b | 26 | 10 |  |
| openrouter/nvidia/nemotron-3-ultra-550b-a55b:free | 16 | 40 |  |
| groq/qwen/qwen3.8-27b | 11 | 6 |  |
| gemini/gemini-3-flash-preview | 9 | 11 |  |
| gemini/gemini-3.8-flash | 5 | 1 |  |
| openrouter/particle-ai/particle-1:free | 2 | 13 | skipped for now |
| openrouter/baidu/ernie-5.5-flash-preview:free | 1 | 1 |  |
| gemini/gemini-3.7-flash | 0 | 1 |  |
| openrouter/nvidia/nemotron-3.5-super-vl:free | 0 | 1 |  |
| gemini/gemini-3.5-flash | 0 | 1 |  |
| gemini/gemini-3.6-flash | 0 | 1 |  |
| gemini/gemini-3.1-flash-lite | 0 | 13 | skipped for now |
| gemini/gemini-3.1-flash-lite-preview | 0 | 13 | skipped for now |
