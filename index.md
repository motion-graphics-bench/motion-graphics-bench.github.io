---
layout: fisherman-project-simplified
proj-name: motion-graphics-bench
title: "MotionGraphicsBench: Evaluating Motion Graphics Generation with Programmatic Verification"
description: A benchmark for adding requested motion to existing vector graphics.
cover-video: /assets/video/benchmark-contact-sheet.mp4
cover-poster: /assets/img/benchmark-contact-sheet.webp
abstract: >-
    Large language models can generate motion graphics from static images and natural language requests, but it remains difficult to evaluate how well models can follow requests that combine spatial, appearance, and temporal requirements. We introduce MotionGraphicsBench, an expert-curated benchmark of 100 instances for animating an input static SVG with a motion edit prompt. By supplying all required visual elements, our editing task reflects a designer-like workflow and isolates motion generation from graphic generation. Derived from real-world Lottie motion designs, our benchmark contains diverse combinations of spatio-temporal animation behaviors. Each benchmark instance pairs its model input with a deterministic, human-readable verification program that accepts different valid implementations and reports which prompt requirements pass or fail, rather than comparing against a reference animation or using a VLM judge. We construct these programs with a multi-agent pipeline using human-labeled animations and synthesized test cases. On a balanced test set of 180 animations, our programs achieve 93.3% raw agreement with human judgments, outperforming frontier VLM judges by 4.4%–12.8% while achieving at least 90% recall for both human approvals and rejections. Across 52 configurations from 36 LLMs and 12 providers, pass@1 ranges from 5.0% to 78.0%, with only six models exceeding 60%. Across 19 models at their highest reasoning effort, additional attempts improve every model, but pass@32 still ranges from 38.0% to 96.0%. Our analysis of verification programs reveals that generated animations often fail to match reference poses, follow requested motion trajectories, or coordinate related events. Further, we fine-tune Qwen3.8-27B with group relative policy optimization (GRPO) using our verification programs as rewards, improving pass@1 from 30.31% to 52.19% on held-out instances.
pass_at_1_caption: >-
    Pass@1 for 54 configurations from 38 LLMs and 12 providers.
pass_at_k_caption: >-
    Pass@k from 1 through 32 attempts for 21 models, using each model's highest reasoning-effort setting.
bibtex: |
    @article{ma2026motiongraphicsbench,
      title   = {MotionGraphicsBench: Evaluating Motion Graphics Generation with Programmatic Verification},
      author  = {Ma, Jiaju and Jindal, Ashvini Kumar and Wang, Chuhua and Bhakthavatsalam, Sumithra},
      journal = {arXiv preprint arXiv:2611.10592},
      year    = {2026},
      url     = {https://arxiv.org/abs/2611.10592}
    }
proj-icons:
    - name: blog
      fa: fas fa-book-open
      link: https://huggingface.co/blog/figma-ai/motion-graphics-bench
      full-text: Read the blog
      short-text: Blog
    - name: code-and-dataset
      fa: fas fa-box-archive
      link: https://huggingface.co/datasets/figma-ai/motion-graphics-bench
      full-text: View data and code
      short-text: Code and dataset
    - name: paper
      fa: fas fa-newspaper
      link: https://arxiv.org/abs/2611.10592
      full-text: Read the paper
      short-text: Full paper
---

{% capture proj-title %}{{ site.data.work[page.proj-name].title }}{% endcapture %}
{% capture proj-sub %}{% include fisherman-project-authors.html proj-name=page.proj-name %}{% endcapture %}
{% capture proj-sub-2 %}{% include fisherman-project-institutions.html proj-name=page.proj-name %}{% endcapture %}

{% include fisherman-landing.html
    title=proj-title
    subtitle=proj-sub
    subtitle-2=proj-sub-2
%}

{% include benchmark-cover.html
    cover-video=page.cover-video
    cover-poster=page.cover-poster
    cover-alt="All 100 MotionGraphicsBench source animations"
    col-width=7
    outer-class="mb-5"
%}

{% include fisherman-icon-banner.html icons=page.proj-icons %}

{% include fisherman-title-text.html title="Overview" text=page.abstract top-margin=5 %}

{% include fisherman-title-text.html title="Benchmark Results" top-margin=5 %}
{% capture pass-at-1-caption %}<strong>Pass@1 results.</strong> {{ page.pass_at_1_caption }}{% endcapture %}
{% include benchmark-results.html
    metric="pass1"
    title="Pass@1"
    figure="/assets/img/fig_model_pass_at_1.svg"
    caption=pass-at-1-caption
    bottom=5
%}
{% capture pass-at-k-caption %}<strong>Pass@k results.</strong> {{ page.pass_at_k_caption }}{% endcapture %}
{% include benchmark-results.html
    metric="passk"
    title="Pass@k"
    figure="/assets/img/fig_model_pass_at_k.svg"
    caption=pass-at-k-caption
    bottom=4
%}

<script type="application/json" id="benchmark-results-data">{{ site.data.benchmark_results | jsonify }}</script>
<script defer src="https://cdn.jsdelivr.net/npm/plotly.js-basic-dist-min@4.3.0/plotly-basic.min.js"
    integrity="sha384-ncKrHxOn9GbAENW4VJcjBEPDQ/4/CnJ2oqf/Yy+p0NPuIHXrk2otX6wSPNvn7u0n" crossorigin="anonymous"></script>
<script defer src="{{ '/assets/js/benchmark-results.js' | relative_url }}"></script>

{% include fisherman-title-text.html title="100 Benchmark Instances" top-margin=5 %}
{% include benchmark-grid.html %}

<!-- Bibtex -->
{% include fisherman-title-text.html title="Bibtex" top-margin=0 %}
{% include fisherman-bibtex.html bibtex=page.bibtex top-margin=0 %}

<div class="mt-5" style="height:10px"></div>
