# Pipeline status

Last run finished: 2026-12-16 20:50 UTC. This file is written by the pipeline after every run.

## notes

**5088 of 5168 done** (98%). This run: 114 saved, 67 failed the checks.

| Spec | Done | Of |
| --- | ---: | ---: |
| maths_aqa_f (finished) | 88 | 88 |
| maths_aqa_h (finished) | 97 | 97 |
| maths_eduqas_f (finished) | 88 | 88 |
| maths_eduqas_h (finished) | 99 | 99 |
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
| bio_ocrb (finished) | 85 | 85 |
| chem_edx (finished) | 117 | 117 |
| chem_ocra (finished) | 96 | 96 |
| chem_ocrb (finished) | 71 | 71 |
| phy_edx (finished) | 133 | 133 |
| phy_ocra (finished) | 107 | 107 |
| phy_ocrb (finished) | 69 | 69 |
| hist_aqa (finished) | 151 | 151 |
| hist_eduqas (finished) | 112 | 112 |
| hist_edx (finished) | 233 | 233 |
| hist_ocra (finished) | 136 | 136 |
| hist_ocrb (finished) | 158 | 158 |
| geo_eduqasa (finished) | 67 | 67 |
| geo_eduqasb (finished) | 59 | 59 |
| geo_edxa | 80 | 81 |
| geo_edxb | 66 | 73 |
| geo_ocra | 53 | 56 |
| geo_ocrb | 76 | 78 |
| rs_aqaa (finished) | 162 | 162 |
| rs_aqab (finished) | 115 | 115 |
| rs_eduqas (finished) | 112 | 112 |
| rs_edxa (finished) | 288 | 288 |
| rs_edxb (finished) | 448 | 448 |
| rs_ocr (finished) | 173 | 173 |
| fr_aqa | 49 | 50 |
| fr_edx | 43 | 56 |
| es_aqa | 33 | 57 |
| es_edx | 31 | 60 |
| cs_aqa (finished) | 59 | 59 |
| cs_eduqas (finished) | 61 | 61 |
| cs_edx (finished) | 66 | 66 |
| pe_aqa (finished) | 48 | 48 |
| pe_eduqas (finished) | 37 | 37 |
| pe_edx (finished) | 57 | 57 |
| pe_ocr (finished) | 32 | 32 |
| bus_aqa (finished) | 50 | 50 |
| bus_eduqas (finished) | 37 | 37 |
| bus_ocr (finished) | 46 | 46 |

Not started yet: 0 specs. Waiting for another try: 67 items.

**Stuck (failed 6 runs, needs a person to look): 13**

- geo_edxa.14.4: geo_edxa.14.4 figure 1: overlap: "Main B-Road" overlaps "8 p/10m"
- geo_edxb.0.2: 1 worked examples (expected at least 2)
- geo_edxb.6.2: geo_edxb.6.2 figure 1: overlap: "Industry Sector" overlaps "Transport corridor"
- geo_edxb.6.5: groq/openai/gpt-oss-120b failed: The reply stopped early (length) after 24232 characters.
- geo_edxb.8.3: summary is 0 characters (expected at least 200)
- geo_edxb.10.1: 2 diagrams (expected at least 3)
- geo_edxb.13.2: groq/openai/gpt-oss-120b failed: The reply stopped early (length) after 23184 characters.
- geo_edxb.13.3: groq/openai/gpt-oss-120b failed: The AI did not return JSON. (21663 characters, ending "roven reserves</text></svg>" } ] }")
- geo_ocra.1.0: figure 3: figure is not a usable SVG
- geo_ocra.1.4: gemini/gemini-3.6-flash failed: The AI did not return JSON. (38380 characters, ending "en of Migrants</text></svg>" } ] }")
- geo_ocra.5.3: groq/openai/gpt-oss-120b failed: The reply stopped early (length) after 22784 characters.
- geo_ocrb.7.5: groq/openai/gpt-oss-120b failed: The AI did not return JSON. (22773 characters, ending "ow | Improving</text></svg>" } ] }")
- geo_ocrb.9.0: openrouter/nvidia/nemotron-3-ultra-550b-a55b:free failed: The reply stopped early (length) after 28556 characters.

## AI providers

| Provider | Requests today |
| --- | ---: |
| gemini | 495 |
| groq | 81 |
| openrouter | 45 |

| Model | Passed | Failed | |
| --- | ---: | ---: | --- |
| gemini/gemini-flash-lite-latest | 846 | 658 |  |
| groq/openai/gpt-oss-120b | 194 | 65 |  |
| gemini/gemini-3.6-flash | 111 | 44 |  |
| openrouter/nvidia/nemotron-3-ultra-550b-a55b:free | 58 | 47 |  |
| gemini/gemini-3.8-flash | 52 | 23 |  |
| openrouter/meta/muse-ember-1.1:free | 17 | 28 |  |
| gemini/gemini-3.5-flash | 8 | 4 |  |
| groq/qwen/qwen3.8-27b | 6 | 6 |  |
| gemini/gemini-flash-latest | 3 | 0 |  |
| gemini/gemini-3-flash-preview | 2 | 15 | skipped for now |
| gemini/gemini-3.7-flash | 2 | 0 |  |
| gemini/gemini-3.5-flash-lite | 1 | 10 | skipped for now |
| groq/openai/gpt-oss-20b | 1 | 9 | skipped for now |
| gemini/gemini-3.1-flash-lite | 0 | 13 | skipped for now |
| gemini/gemini-3.1-flash-lite-preview | 0 | 13 | skipped for now |
