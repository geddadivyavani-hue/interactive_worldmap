const svg = d3.select("#worldMap");
const tooltip = d3.select("#tooltip");
const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const resetZoomButton = document.getElementById("resetZoom");

const populationData = {
  China: { population: 1411750000, density: 147 },
  India: { population: 1428627663, density: 481 },
  "United States of America": { population: 339996563, density: 37 },
  Indonesia: { population: 277534122, density: 153 },
  Pakistan: { population: 240485658, density: 312 },
  Nigeria: { population: 223804632, density: 246 },
  Brazil: { population: 216422446, density: 26 },
  Bangladesh: { population: 172954319, density: 1329 },
  Russia: { population: 144444359, density: 9 },
  Mexico: { population: 128455567, density: 66 },
  Japan: { population: 123294513, density: 338 },
  Ethiopia: { population: 126527060, density: 115 },
  Philippines: { population: 117337368, density: 391 },
  Egypt: { population: 112716598, density: 113 },
  Vietnam: { population: 98858950, density: 319 },
  "Democratic Republic of the Congo": { population: 102262808, density: 45 },
  Turkey: { population: 85816199, density: 111 },
  Iran: { population: 89172767, density: 55 },
  Germany: { population: 83294633, density: 238 },
  Thailand: { population: 71801279, density: 140 },
  "United Kingdom": { population: 67736802, density: 280 },
  France: { population: 64756584, density: 119 },
  Italy: { population: 58870762, density: 200 },
  "South Africa": { population: 60414495, density: 50 },
  Tanzania: { population: 67438106, density: 76 },
  Myanmar: { population: 54577997, density: 84 },
  Kenya: { population: 55100586, density: 97 },
  Colombia: { population: 52085168, density: 47 },
  Spain: { population: 47519628, density: 95 },
  Argentina: { population: 45773884, density: 17 },
  Algeria: { population: 45606480, density: 19 },
  Sudan: { population: 48109006, density: 27 },
  Ukraine: { population: 36744634, density: 63 },
  Canada: { population: 38781291, density: 4 },
  Morocco: { population: 37840044, density: 85 },
  Poland: { population: 41026067, density: 134 },
  Australia: { population: 26439111, density: 3 },
  Netherlands: { population: 17618299, density: 522 },
  Belgium: { population: 11686140, density: 386 },
  Sweden: { population: 10612086, density: 26 },
  Switzerland: { population: 8796669, density: 219 },
  Singapore: { population: 6014723, density: 8377 },
  "Saudi Arabia": { population: 36947025, density: 17 },
  "South Korea": { population: 51784059, density: 531 },
  "North Korea": { population: 26160821, density: 217 },
  Peru: { population: 34352719, density: 27 },
  Chile: { population: 19629590, density: 26 },
  Malaysia: { population: 34308525, density: 104 },
  Iraq: { population: 45504560, density: 105 },
  Afghanistan: { population: 42239854, density: 65 }
};

const aliases = {
  "United States": "United States of America",
  USA: "United States of America",
  "Dem. Rep. Congo": "Democratic Republic of the Congo",
  "Democratic Republic of Congo": "Democratic Republic of the Congo",
  Congo: "Democratic Republic of the Congo",
  "Russian Federation": "Russia",
  "Korea, South": "South Korea",
  "Korea, North": "North Korea",
  "Republic of Korea": "South Korea",
  "Dem. Rep. Korea": "North Korea",
  "United Kingdom of Great Britain and Northern Ireland": "United Kingdom",
  Türkiye: "Turkey"
};

const densityColors = [
  { limit: 25, color: "#d9f0e3" },
  { limit: 100, color: "#9bd8ba" },
  { limit: 250, color: "#4fb388" },
  { limit: 500, color: "#1f7f69" },
  { limit: Infinity, color: "#0f3d3e" }
];

const projection = d3.geoNaturalEarth1();
const path = d3.geoPath(projection);
const mapLayer = svg.append("g");
const zoom = d3.zoom().scaleExtent([1, 8]).on("zoom", (event) => {
  mapLayer.attr("transform", event.transform);
});

svg.call(zoom);

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function getCountryName(feature) {
  return feature.properties.name || feature.properties.NAME || feature.properties.admin || "Unknown";
}

function getData(name) {
  return populationData[name] || populationData[aliases[name]];
}

function getDensityColor(country) {
  if (!country) {
    return "#d8dee7";
  }

  return densityColors.find((item) => country.density <= item.limit).color;
}

function updateStats() {
  const entries = Object.entries(populationData);
  const largest = entries.reduce((top, current) =>
    current[1].population > top[1].population ? current : top
  );
  const densest = entries.reduce((top, current) =>
    current[1].density > top[1].density ? current : top
  );

  document.getElementById("trackedCount").textContent = entries.length;
  document.getElementById("largestCountry").textContent = largest[0];
  document.getElementById("largestPopulation").textContent = `${formatNumber(largest[1].population)} people`;
  document.getElementById("denseCountry").textContent = densest[0];
  document.getElementById("denseValue").textContent = `${formatNumber(densest[1].density)} people / km²`;
}

function showTooltip(event, feature) {
  const name = getCountryName(feature);
  const country = getData(name);
  const content = country
    ? `<strong>${name}</strong><span>Population: ${formatNumber(country.population)}</span><span>Density: ${formatNumber(country.density)} people / km²</span>`
    : `<strong>${name}</strong><span>No sample census data available</span>`;

  tooltip.html(content).classed("visible", true);
  moveTooltip(event);
}

function moveTooltip(event) {
  const frame = document.querySelector(".map-frame");
  const bounds = frame.getBoundingClientRect();
  const tooltipNode = tooltip.node();
  const tooltipWidth = tooltipNode.offsetWidth;
  const tooltipHeight = tooltipNode.offsetHeight;
  let left = event.clientX - bounds.left + 16;
  let top = event.clientY - bounds.top + 16;

  if (left + tooltipWidth > bounds.width) {
    left = event.clientX - bounds.left - tooltipWidth - 16;
  }

  if (top + tooltipHeight > bounds.height) {
    top = event.clientY - bounds.top - tooltipHeight - 16;
  }

  tooltip.style("left", `${Math.max(10, left)}px`).style("top", `${Math.max(10, top)}px`);
}

function hideTooltip() {
  tooltip.classed("visible", false);
}

function resizeMap(countries) {
  const node = svg.node();
  const width = node.clientWidth;
  const height = node.clientHeight;

  svg.attr("viewBox", `0 0 ${width} ${height}`);
  projection.fitSize([width, height], { type: "FeatureCollection", features: countries });
  mapLayer.selectAll("path").attr("d", path);
}

async function loadMap() {
  updateStats();

  try {
    const world = await d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
    const countries = topojson.feature(world, world.objects.countries).features;

    resizeMap(countries);

    mapLayer
      .selectAll("path")
      .data(countries)
      .join("path")
      .attr("class", "country")
      .attr("tabindex", 0)
      .attr("fill", (feature) => getDensityColor(getData(getCountryName(feature))))
      .attr("d", path)
      .on("mouseenter focus", showTooltip)
      .on("mousemove", moveTooltip)
      .on("mouseleave blur", hideTooltip);

    window.addEventListener("resize", () => resizeMap(countries));
  } catch (error) {
    document.querySelector(".map-frame").innerHTML =
      '<div class="tooltip visible" style="display:block;left:20px;top:20px;">Map data could not be loaded. Check your internet connection and reload.</div>';
  }
}

zoomInButton.addEventListener("click", () => {
  svg.transition().duration(220).call(zoom.scaleBy, 1.35);
});

zoomOutButton.addEventListener("click", () => {
  svg.transition().duration(220).call(zoom.scaleBy, 0.75);
});

resetZoomButton.addEventListener("click", () => {
  svg.transition().duration(220).call(zoom.transform, d3.zoomIdentity);
});

loadMap();
