"use strict";

const graphUnits = (value, unit) => unit === "%" ? value + "%" : value + " " + unit;

function pieChart(visual, flags, language) {
  let angle = 0;
  const sectors = visual.rows.map(([, share, color], i) => {
    const start = angle;
    angle += share;
    const fill = !flags.size || flags.has(String(i)) ? color : "#dce5ea";
    return `${fill} ${start}% ${angle}%`;
  });
  return `<div class="pie-view">
    <div class="pie-chart" aria-hidden="true" style="--sectors:${sectors.join(",")}"></div>
    <div class="pie-key">${visual.rows.map(([name, share, color, unknown], i) =>
      markButton(`<i style="--slice:${color}" aria-hidden="true"></i><span>${name}</span><b>${unknown ? "?" : share}%</b>`, i, flags, "pie-mark")).join("")}
    </div>
  </div>
  <p class="graph-key">${language === "id" ? "Satu lingkaran penuh = 100%" : "One whole circle = 100%"}</p>`;
}

function dotPlot(visual, flags, language) {
  const maxCount = Math.max(...visual.rows.map(([, count]) => count));
  const accessibility = (value, count) => language === "id" ? `Nilai ${value}: ${count} titik` : `Value ${value}: ${count} dots`;
  return `<div class="dot-layout" style="--columns:${visual.rows.length}">
    ${visual.rows.map(([value, count], i) => `
      <div class="dot-column ${flags.has(String(i)) ? "marked-row" : ""}">
        <div class="dot-stack" role="img" aria-label="${accessibility(value, count)}" style="--stack-height:${maxCount * 20 + 9}px">
          ${'<i aria-hidden="true"></i>'.repeat(count)}
        </div>
        ${markButton(value, i, flags)}
      </div>`).join("")}
  </div>
  <p class="graph-key">${language === "id" ? `1 titik = 1 ${visual.dotUnit}` : `1 dot = 1 ${visual.dotUnit}`}</p>`;
}

function lineGraph(visual, flags) {
  const points = visual.rows.map(([label, value], i) => [(i + 0.5) / visual.rows.length, 1 - value / visual.max, label, value]);
  const ticks = Array.from({length: visual.max / visual.step + 1}, (_, i) => visual.max - i * visual.step);
  const segments = points.slice(1).map(([x, y], i) => {
    const [startX, startY] = points[i];
    const dx = x - startX;
    // The plot is twice as wide as it is tall.
    const dy = (y - startY) / 2;
    const length = Math.hypot(dx, dy);
    return `<i class="line-segment" style="--left:${100 * startX}%;--top:${100 * startY}%;--length:${100 * length}%;--angle:${Math.atan2(dy, dx)}rad"></i>`;
  });
  const selectedGuides = points.map(([, y], i) => flags.has(String(i))
    ? `<i class="line-guide" style="--top:${100 * y}%"></i>` : "");
  return `<div class="line-layout">
    <div class="line-axis" aria-hidden="true">${ticks.map(number => `<span>${number}${visual.scaleUnit ?? ""}</span>`).join("")}</div>
    <div class="line-area" style="--columns:${points.length}">
      <div class="line-plot" style="--intervals:${ticks.length - 1}">
        <div aria-hidden="true">${selectedGuides.join("")}${segments.join("")}</div>
        ${points.map(([x, y, label, value], i) => `<button class="line-point mark" type="button" data-mark="${i}" data-mark-location="plot" aria-pressed="${flags.has(String(i))}" aria-label="${label}, ${graphUnits(value, visual.unit)}" style="--left:${x * 100}%;--top:${y * 100}%"></button>`).join("")}
      </div>
      <div class="line-labels">${points.map(([, , label], i) => markButton(label, i, flags)).join("")}</div>
    </div>
  </div>`;
}
