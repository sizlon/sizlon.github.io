---
title: "If retrieval misses, RAG can't answer — in Korean, start with the tokenizer"
description: "Nori on 183,240 Korean tender titles: a corpus dictionary took P@10 to 0.986 (loose judging)."
date: "2026-09-06"
service: search
eyebrow: "Blog"
metaTitle: "Nori user dictionary for Korean search, measured on 183K titles"
---

Most "our RAG gives wrong answers" reports are not a generation problem. The document that held the answer never made it into the retrieved set. And in Korean, the reason a document fails to surface usually starts at the tokenizer. Tokenization is the first step that turns both documents and queries into tokens; if the two sides disagree there, nothing you stack on top — BM25 or vectors — will bring the document back.

That is easy to assert and rarely measured, so I measured it.

## What was measured

- Documents: 183,240 Korean public-tender notice titles from KONEPS (the national procurement system), de-duplicated by notice number from bid-opening data. 111k service contracts, 71k construction. Median title length is 27 characters.
- Engine: a single-node Elasticsearch 9.5.2 with the Nori Korean analyzer. Queries use the `match` default (OR, BM25) — the configuration most teams ship first.
- Comparison: Nori with default settings versus Nori with a user dictionary extracted from this corpus.

The dictionary was not built by looking at queries or answers. I ran every title through the default analyzer, took every word that occurs 30 or more times, and kept the ones that either split into two or more pieces or lost characters. That produced 2,147 entries automatically; 19 more got hand-written segmentation.

## Finding 1 — the same word segments differently depending on context

Of 2,273 words occurring 30+ times, 382 (16.8%) segment in two or more different ways depending on their neighbours. Across those words' 86,021 occurrences, 7,322 (8.5%) are in a minority segmentation. When the query analyses to the majority form, those 8.5% of documents silently drop out. No error, no log line.

| Word | Occurrences | Segmentations (count) |
|---|---|---|
| 소액수의 (small-sum negotiated) | 2,460 | 소액+수 (1,988) · 액수 (352) · 소액+수의 (120) |
| 연간단가 (annual unit price) | 1,329 | 연간+단가 (1,012) · 연간+다+이 (317) |
| 수의견적 (negotiated quote) | 893 | 수+견적 (581) · 수+의견 (312) |
| 지방하천 (local river) | 517 | 지방+천 (279) · 지방+하천 (238) |
| 소상공인 (small business owner) | 130 | 상공+이 (61) · 소+상공+이 (52) · 소+상+공인 (17) |
| 전자견적 (electronic quote) | 173 | 자견 (101) · 전+자견 (70) · 전자+견적 (2) |

Nori picks the most probable segmentation path over the whole sentence, so changing the words around a term changes how the term itself is cut. The effect is worst for words missing from its dictionary.

## Finding 2 — characters simply disappear

Pieces tagged as prefix, suffix or particle are dropped from the token stream. When that tag is wrong, part of the word vanishes.

| Input | Default tokens | Effect |
|---|---|---|
| 맨홀 (manhole) | 홀 | "맨" discarded as a prefix — you are now searching for "hole" |
| 재공고 (re-announcement) | 공고 | "재" dropped; 3,295 re-announcements rank like any announcement |
| 단가계약 (unit-price contract) | 다+이+계약 | 단가 becomes 다+이 |
| 전자견적 (electronic quote) | 자견 | |
| 하수관로 (sewer pipeline) | 하수+관 | "로" dropped |
| 과업지시서 (statement of work) | 과업+지시 | "서" dropped |
| 정보화전략계획 (ISP) | 정보+전략+계획 | "화" dropped |

## The counter-example — wrong but consistent still works

단가계약 segments into 다+이+계약, yet with default settings all ten top results were correct. Documents and queries are wrong in the same way, so they still meet. A wrong segmentation by itself does not kill retrieval. Two conditions do:

1. The word segments differently by context (Finding 1). Document analysed as A, query as B — they never meet.
2. What survives the drop collides with a common token (Finding 2). When 재공고 becomes 공고, the right answers are buried among thousands of wrong ones.

## The fix, in three lines

1. Extract the dictionary from the corpus. Do not brainstorm terms; analyse the real documents and harvest, statistically, the words that split or lose characters. Here that yielded 2,147 entries with no human input.
2. Hand-segment the words that lose characters. Terms like 맨홀 or 재선충병 that only occur inside longer words slip past the statistics. 19 entries needed a person. Eighty percent automatic, twenty percent by hand — that is the measured ratio.
3. Separate the index and search analyzers. Index with both the whole word and its parts (decompound `mixed`); search with dictionary tokens only (`none`). If the query 상수도관 expands to 상수도관+상수도+관, every document containing 관 (pipe) muddies the top of the list.

Changing the decompound mode alone did nothing. Without a dictionary there is no whole word to decompound.

## Results

50 queries: 15 built from Finding 2 words, 20 from Finding 1 words, and 15 controls that the default configuration already handled well. Relevance was judged automatically by substring, not by a person: a title is relevant if every word of the query appears in it (the loose criterion; every number below uses it).

| Configuration | P@10 | R@50 | MRR |
|---|---|---|---|
| Nori defaults | 0.906 | 0.852 | 0.977 |
| Dictionary + index `mixed` / search `none` | 0.986 | 0.979 | 1.000 |

The controls moved too, from 0.947 to 1.000. Queries like 폐기물처리용역 (waste-disposal services), 포장공사 (paving) and 청소용역 (cleaning) — the ones everyone assumed were fine — were returning only 64–86% relevant results in the top 50. This is the kind of failure that never shows up in a search log.

Largest movers:

| Query | Relevant docs | P@10 | R@50 |
|---|---|---|---|
| 맨홀 정비 (manhole repair) | 107 | 0.5 → 1.0 | 0.34 → 1.00 |
| 전자견적 | 194 | 0.3 → 1.0 | 0.14 → 1.00 |
| 재공고 | 3,295 | 0.6 → 1.0 | 0.60 → 1.00 |
| 소액수의 | 2,700 | 0.7 → 1.0 | 0.58 → 1.00 |
| 폐기물처리용역 (control) | 6,919 | 0.5 → 1.0 | 0.64 → 1.00 |

With defaults, "맨홀 정비" becomes the query 홀+정비 and things like "manhole pump station remote monitoring network repair" float to the top while actual manhole repair contracts sink. With the dictionary, the top five are "defective manhole repair", "sewer manhole repair", "Manan-gu manhole repair". For 재공고, three of the default top five were ordinary announcements; after the dictionary, all five are re-announcements.

Not every query improved. 보안관제 (security monitoring) fell from R@50 1.00 to 0.86, and 소규모 수도시설 (small water facilities) ended at 0.66 because the composition of the top 50 shifted among 245 relevant titles. A dictionary is not a cure-all — which is why freezing a golden set and re-measuring comes before the dictionary, not after.

## Limits

- Titles only. A corpus that indexes bodies and attachments has more tokens per document, and the effect may dilute.
- Relevance is automatic. It misses paraphrases a human would accept and counts accidental substring hits as relevant. Both configurations were judged by the same rule, so the difference is trustworthy; the absolute numbers should be read down.
- The golden set is centred on the words the diagnostics flagged. A random 100-query set would move less. The 15 controls are the floor.
- Synonyms were measured separately, on top of this dictionary. See the footnote below.

### Footnote — synonyms (2026-09-07)

Same container, same judging rule. Twenty spelling-and-acronym pairs (누리집↔홈페이지 for "website", 스쿨존↔어린이보호구역 for "school zone", EV↔전기차, 워크샵↔워크숍) went into a `synonym_graph` filter on the search analyzer only, and a document counted as relevant if it contained any spelling. On the 24 queries that contain such a pair, R@50 went from 0.59 to 0.96 and P@10 from 0.75 to 0.92; on 10 control queries without a pair, not one of the top 50 changed. The gain comes when the query uses the minority spelling — 스쿨존 appears in 0 titles and 어린이보호구역 in 305, so "스쿨존 정비" went from 0 to 0.96.

Two conditions. First, placement: behind the index analyzer (decompound mixed) the rule words analyze into overlapping tokens and Elasticsearch rejects the filter; with `lenient` it drops the rules silently instead. Behind the search analyzer (decompound none) it works. Second, the dictionary comes before the synonyms. A spelling that splits into several tokens (`웹사이트`, `무인비행장치`) becomes a phrase query whose rare-token score pushes the original-spelling documents out — "홈페이지 개편" fell from P@10 1.0 to 0.2 and recovered to 1.0 only after eight such spellings were added to the user dictionary. `무정전전원장치↔UPS` is rejected outright without a dictionary entry, because the tokenizer drops the first character.

Pairs that are merely close in meaning (유지보수↔유지관리, 리모델링↔개보수) gained nothing at R@50 on this corpus and only lowered precision for the original spelling; leave them out unless there is a reason. What remains: a title that writes both spellings, "학습관리시스템(LMS)", scores twice, and the pair that gave the experiment its name, RFP↔제안요청서, occurs in 8 and 7 titles.

## Summary

The first place Korean search goes wrong is the tokenizer, and that failure leaves no trace in logs. The order of repair: collect failing queries and freeze a golden set, extract a dictionary from the corpus, have a person fix the lossy entries, separate the index and search analyzers, then re-measure on the same golden set. On this corpus that order took P@10 from 0.906 to 0.986 (loose judging).

The [Korean search tuning](/services/search/) service on the Korean site is this procedure applied to your corpus and your failing queries in two weeks — English is fine, email works.

## Files

The corpus (183,240 titles), the Dockerfile, the five scripts, the 2,155-rule dictionary, the 50 queries, the results and the exact index settings are in one place: [sizlon/nori-user-dictionary-eval](https://github.com/sizlon/nori-user-dictionary-eval) on GitHub. With Docker and Elasticsearch it reproduces the numbers above in about ten minutes; the README has the run steps and expected output. The synonym experiment (26 rules, 42 queries, results) is in the same repository. It is a measurement snapshot, so the repository is archived (read-only).
