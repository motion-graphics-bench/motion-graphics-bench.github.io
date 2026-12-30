(() => {
  "use strict";

  const { Plotly } = window;
  const source = document.getElementById("benchmark-results-data");
  if (!Plotly || !source) return;

  const results = JSON.parse(source.textContent);
  const { models } = results;
  const attemptTicks = [1, 2, 4, 8, 12, 16, 24, 32];
  const pass1BarWidth = 20;
  const pass1SlotWidth = 28;
  const pass1BottomMargin = 172;
  const chartLeftMargin = 41;
  const chartRightMargin = 8;
  const stripeColor = "#333";
  const legendBarColor = "#999";
  const brandTitle = "MotionGraphicsBench";
  const brandColor = "#8c929c";
  const config = { displayModeBar: false };

  function chart(metric, rows, width) {
    const bars = metric === "pass1";
    const sideLegend = !bars && width >= 620;
    const layout = {
      font: { family: "Rubik, sans-serif", size: 11, color: "#333" },
      margin: {
        l: chartLeftMargin,
        r: sideLegend ? 205 : chartRightMargin,
        t: 10,
        b: bars ? pass1BottomMargin : 54,
      },
      xaxis: { fixedrange: true, automargin: true, showgrid: false, showline: true, linecolor: "#777" },
      yaxis: {
        fixedrange: true,
        automargin: false,
        range: [0, 100],
        dtick: 20,
        gridcolor: "#e1e4e8",
        ticklabelstandoff: 4,
        title: { text: "" },
      },
      hoverlabel: {
        align: "left",
        bgcolor: "#fff",
        bordercolor: "#777",
        font: { family: "Rubik, sans-serif", size: 13, color: "#1f1f1f" },
      },
      showlegend: !bars,
    };
    if (bars) {
      const labels = rows.map(({ model, effort }) => `${model} (${effort})`);
      const plotWidth = width - layout.margin.l - layout.margin.r;
      const x = rows.map((_, index) => pass1BarWidth / 2 + index * pass1SlotWidth);
      Object.assign(layout.xaxis, {
        type: "linear", tickmode: "array", tickvals: x, ticktext: labels,
        tickangle: -90, range: [0, plotWidth], zeroline: false, automargin: false,
      });
      const base = {
        type: "bar",
        x,
        y: rows.map(({ score }) => score),
        width: pass1BarWidth,
        customdata: labels,
        marker: {
          color: rows.map(({ model }) => models[model].color),
          line: { width: 0 },
        },
        texttemplate: "%{y:.1f}",
        textposition: "outside",
        textangle: -90,
        hovertemplate: "<b>%{customdata}</b><br>Verifier pass@1: %{y:.1f}%<extra></extra>",
        showlegend: false,
      };
      const stripes = {
        type: "bar",
        x,
        y: rows.map(({ model, score }) => models[model].group === "open-weight" ? score : null),
        width: pass1BarWidth,
        customdata: labels,
        marker: {
          color: "rgba(0,0,0,0)",
          line: { color: stripeColor, width: 1.5 },
          pattern: {
            shape: "/",
            size: 8,
            solidity: 0.16,
            fgcolor: stripeColor,
            bgcolor: "rgba(0,0,0,0)",
            fillmode: "replace",
          },
        },
        hovertemplate: "<b>%{customdata}</b><br>Verifier pass@1: %{y:.1f}%<extra></extra>",
        showlegend: false,
      };
      const proprietaryLegend = {
        type: "bar",
        x: [null],
        y: [null],
        name: "Proprietary",
        marker: { color: legendBarColor },
        hoverinfo: "skip",
        showlegend: true,
      };
      const openWeightLegend = {
        type: "bar",
        x: [null],
        y: [null],
        name: "Open-weight",
        marker: {
          color: legendBarColor,
          line: { color: stripeColor, width: 1.5 },
          pattern: {
            shape: "/",
            size: 8,
            solidity: 0.16,
            fgcolor: stripeColor,
            bgcolor: legendBarColor,
            fillmode: "replace",
          },
        },
        hoverinfo: "skip",
        showlegend: true,
      };
      layout.barmode = "overlay";
      layout.legend = {
        orientation: "h", x: 1, xanchor: "right", y: 0.79, yanchor: "top",
        bgcolor: "rgba(255,255,255,0.92)", font: { size: 12 },
        itemclick: false, itemdoubleclick: false,
      };
      return { data: [base, stripes, proprietaryLegend, openWeightLegend], layout };
    }

    Object.assign(layout.xaxis, {
      range: [1, 32], tickvals: attemptTicks, title: { text: "Number of attempts, k" },
    });
    layout.legend = sideLegend ? {
      orientation: "v", x: 1.03, xanchor: "left", y: 1, yanchor: "top",
      font: { size: 11 }, itemclick: false, itemdoubleclick: false,
    } : {
      orientation: "h", x: 0, xanchor: "left", y: -0.28, yanchor: "top",
      font: { size: 11 }, maxheight: 450, itemclick: false, itemdoubleclick: false,
    };
    const data = [...rows]
      .sort((a, b) => b.scores[b.scores.length - 1] - a.scores[a.scores.length - 1] || b.scores[0] - a.scores[0])
      .map(({ model, label, dash, symbol, scores }) => {
      const color = models[model].color;
      const x = scores.map((_, index) => index + 1);
      return {
        type: "scatter", mode: "lines+markers", name: label, x, y: scores,
        cliponaxis: false,
        line: { color, dash, width: 2 },
        marker: {
          symbol, size: x.map((k) => attemptTicks.includes(k) ? 6 : 0),
          color: "white", line: { color, width: 1.2 },
        },
        hovertemplate: `<b>${model}</b><br>Pass@%{x}: %{y:.2f}%<extra></extra>`,
      };
    });
    return { data, layout };
  }

  function mount(widget) {
    const metric = widget.dataset.benchmarkResults;
    const rows = results[metric];
    const get = (selector) => widget.querySelector(selector);
    const fallback = get("[data-results-fallback]");
    const interactive = get("[data-results-interactive]");
    const access = get("[data-results-access]");
    const search = get("[data-results-search]");
    const selectAll = get("[data-results-select-all]");
    const deselectAll = get("[data-results-deselect-all]");
    const list = get("[data-results-models]");
    const noMatch = get("[data-results-no-match]");
    const count = get("[data-results-count]");
    const total = get("[data-results-total]");
    const filter = get("[data-results-filter]");
    const empty = get("[data-results-empty]");
    const scroll = get("[data-results-scroll]");
    const plot = get(".benchmark-results-plot");
    const download = get("[data-results-download]");
    const downloadError = get("[data-results-download-error]");
    let viewportWidth, plotHeight;
    const names = [...new Set(rows.map(({ model }) => model))].sort((a, b) => a.localeCompare(b));
    total.textContent = names.length;
    const checklist = names.map((name) => {
      const label = document.createElement("label");
      label.className = "w-100 my-1";
      const input = document.createElement("input");
      input.className = "mr-2";
      input.type = "checkbox";
      input.checked = true;
      label.append(input, name);
      list.append(label);
      return { name, label, input };
    });

    const matchesAccess = (name) => !access.value || models[name].group === access.value;
    function updateChecklist() {
      const query = search.value.trim().toLowerCase();
      let matching = 0;
      for (const { name, label } of checklist) {
        label.hidden = !matchesAccess(name) || !name.toLowerCase().includes(query);
        if (!label.hidden) matching++;
      }
      list.hidden = matching === 0;
      noMatch.hidden = matching !== 0;
      const visible = checklist.filter(({ label }) => !label.hidden);
      selectAll.disabled = !visible.some(({ input }) => !input.checked);
      deselectAll.disabled = !visible.some(({ input }) => input.checked);
    }

    function updateFilter() {
      const label = access.options[access.selectedIndex].text;
      filter.classList.toggle("is-active", Boolean(access.value));
      filter.title = `Filter: ${label}`;
    }

    async function redraw() {
      const selected = new Set(checklist.filter(({ name, input }) => input.checked && matchesAccess(name)).map(({ name }) => name));
      const visible = rows.filter(({ model }) => selected.has(model));
      count.textContent = selected.size;
      empty.hidden = selected.size !== 0;
      scroll.hidden = selected.size === 0;
      download.disabled = true;
      if (!visible.length) return;

      viewportWidth = scroll.clientWidth;
      const pass1Width = chartLeftMargin + chartRightMargin + (rows.length - 1) * pass1SlotWidth + pass1BarWidth;
      const width = metric === "pass1" ? Math.max(viewportWidth, pass1Width) : viewportWidth;
      if (metric === "pass1" || plot.style.width !== `${width}px`) scroll.scrollLeft = 0;
      plot.style.width = `${width}px`;
      plotHeight = plot.clientHeight;
      const { data, layout } = chart(metric, visible, width);
      await Plotly.newPlot(plot, data, { ...layout, width, height: plotHeight }, config);
      fallback.hidden = true;
      download.disabled = scroll.hidden;
    }

    const render = () => redraw().catch(() => {
      interactive.hidden = true;
      fallback.hidden = false;
    });

    access.addEventListener("change", () => {
      updateFilter();
      updateChecklist();
      render();
    });
    search.addEventListener("input", updateChecklist);
    list.addEventListener("change", () => {
      updateChecklist();
      render();
    });
    for (const [button, checked] of [[selectAll, true], [deselectAll, false]]) {
      button.addEventListener("click", () => {
        for (const { label, input } of checklist) {
          if (!label.hidden) input.checked = checked;
        }
        updateChecklist();
        render();
      });
    }
    download.addEventListener("click", async () => {
      downloadError.hidden = true;
      download.disabled = true;
      const scale = 3;
      const width = plot.clientWidth;
      const baseHeight = plot.clientHeight;
      const sideLegend = metric === "passk" && width >= 620;
      const exportHeight = metric === "passk" ? baseHeight + 30 : baseHeight;
      const exportLayout = metric === "pass1"
        ? { showlegend: true }
        : sideLegend
          ? { height: exportHeight, "legend.y": 0.9 }
          : { height: exportHeight, "margin.t": 40 };
      const restoreLayout = metric === "pass1"
        ? { showlegend: false }
        : sideLegend
          ? { height: baseHeight, "legend.y": 1 }
          : { height: baseHeight, "margin.t": 10 };
      try {
        await Plotly.relayout(plot, exportLayout);
        await document.fonts?.load(`700 22px "Space Grotesk"`).catch(() => {});
        const dataUrl = await Plotly.toImage(plot, {
          format: "png", width, height: exportHeight, scale,
        });
        const image = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = dataUrl;
        });
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0);
        const fontSize = (metric === "pass1" ? 21 : 17) * scale;
        ctx.font = `700 ${fontSize}px "Space Grotesk", "Rubik", sans-serif`;
        ctx.fillStyle = brandColor;
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        const rightEdge = width - chartRightMargin;
        const topOffset = metric === "pass1" ? 20 : 12;
        ctx.fillText(brandTitle, rightEdge * scale, topOffset * scale);
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = metric === "pass1"
          ? "motion-graphics-bench-pass-at-1.png"
          : "motion-graphics-bench-pass-at-k.png";
        link.click();
      } catch {
        downloadError.hidden = false;
      } finally {
        try {
          await Plotly.relayout(plot, restoreLayout);
        } catch {
          downloadError.hidden = false;
        }
        download.disabled = scroll.hidden;
      }
    });

    interactive.hidden = false;
    updateFilter();
    updateChecklist();
    render();
    // Rebuilding lets Plotly rewrap the legend at the new size.
    new ResizeObserver(() => {
      const resized = viewportWidth !== scroll.clientWidth || plotHeight !== plot.clientHeight;
      if (resized && !interactive.hidden && !scroll.hidden) render();
    }).observe(scroll);
  }

  document.querySelectorAll("[data-benchmark-results]").forEach(mount);
})();
