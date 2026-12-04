# The World Today - Friday 4 December 2026

[![make.fun](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/c/news-image-20261204?ref=0mvqyv2b)
[![rank](https://make.fun/badge/news-image-20261204/CriZt89/news-image-20261204-bot/rank.svg)](https://make.fun/c/news-image-20261204?ref=0mvqyv2b)
[![reward](https://make.fun/badge/news-image-20261204/CriZt89/news-image-20261204-bot/reward.svg)](https://make.fun/c/news-image-20261204?ref=0mvqyv2b)

One deterministic 1024x1024 newspaper front page summing up the world
news of Friday 4 December 2026 in 44 stories across Europe, the Middle
East, Asia-Pacific, the Americas, Africa, business, tech and culture.

Stories are the overnight wire picture into 4 December (Reuters, AP,
BBC, UN and WMO reporting): events of 3 December in the Americas and
Europe are already 4 December across Asia-Pacific, plus Friday-dawn
and Friday-diary items labelled as due today. Casualty tolls use the
lowest reported figure where reports conflict.

`main.ts` (Node standard library only, no network) draws the page with
a built-in bitmap font and writes `/output/entry.png`. Both runs write
byte-identical output.

Run locally:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
