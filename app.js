const state = {
  papers: [],
  episodes: [],
  summary: null,
};

const elements = {
  heroStats: document.getElementById("hero-stats"),
  findings: document.getElementById("findings"),
  search: document.getElementById("search"),
  domainFilter: document.getElementById("domain-filter"),
  relevanceFilter: document.getElementById("relevance-filter"),
  paperGrid: document.getElementById("paper-grid"),
  episodeHotspots: document.getElementById("episode-hotspots"),
  domainDensity: document.getElementById("domain-density"),
};

const load = async (name) => {
  const response = await fetch(`./data/${name}`);
  return response.json();
};

const formatRelevance = (value) =>
  ({
    direct_wire_focus: "DIRECT",
    contextual_or_comparative: "CONTEXT",
    uncertain: "UNCERTAIN",
  }[value] || value || "UNKNOWN");

function initRevealAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function animatePaperGrid() {
  const items = [...document.querySelectorAll(".paper-card")];
  items.forEach((item, index) => {
    item.classList.add("stagger-item");
    item.style.animationDelay = `${Math.min(index * 26, 320)}ms`;
  });

  requestAnimationFrame(() => {
    items.forEach((item) => item.classList.add("is-visible"));
  });
}

function renderHero() {
  const s = state.summary;
  elements.heroStats.innerHTML = [
    `Canonical ${s.canonicalPapers}`,
    `Core ${s.coreCorpus}`,
    `Links ${s.coreLinks}`,
    `Hotspots ${s.episodeHotspots.length}`,
  ]
    .map((item) => `<span>${item}</span>`)
    .join("");

  const findings = [
    ["核心语料", s.coreCorpus],
    ["已链接论文", s.linkedCorePapers],
    ["排除噪声", s.excludedItems],
    ["热点剧集", s.episodeHotspots[0].id],
  ];
  elements.findings.innerHTML = findings
    .map(
      ([label, value]) =>
        `<div class="finding"><span>${label}</span><strong>${value}</strong></div>`
    )
    .join("");
}

function fillFilters() {
  const domains = [...new Set(state.papers.map((paper) => paper.domain))].sort();
  elements.domainFilter.innerHTML =
    `<option value="">全部领域</option>` +
    domains.map((domain) => `<option value="${domain}">${domain}</option>`).join("");
}

function renderDensity() {
  elements.domainDensity.innerHTML = Object.entries(state.summary.domainCounts)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([domain, count]) =>
        `<a class="stack__item stack__link" href="./domain.html?name=${encodeURIComponent(domain)}"><span>${domain}</span><strong>${count}</strong></a>`
    )
    .join("");

  elements.episodeHotspots.innerHTML = state.summary.episodeHotspots
    .map(
      (item) =>
        `<div class="stack__item"><span>${item.id} ${item.title}</span><strong>${item.count}</strong></div>`
    )
    .join("");
}

function createPaperCard(paper) {
  const template = document.getElementById("paper-card-template").content.cloneNode(true);
  template.querySelector(".paper-card__id").textContent = paper.id;
  template.querySelector(".paper-card__relevance").textContent = formatRelevance(paper.relevance);
  template.querySelector("h3").innerHTML = `<a href="./paper.html?id=${paper.id}">${paper.title}</a>`;
  template.querySelector(".paper-card__meta").textContent = `${paper.year || "Unknown"} / ${
    paper.authors.join(", ") || "Unknown author"
  }`;
  template.querySelector(".paper-card__domain").innerHTML = `<a href="./domain.html?name=${encodeURIComponent(
    paper.domain
  )}">${paper.domain}</a> · ${paper.subtopics.join(" / ") || "No subtopics"}`;
  template.querySelector(".paper-card__episodes").innerHTML = paper.relatedEpisodes
    .map((episode) => `<span><a href="./episode.html?id=${episode.id}">${episode.id}</a></span>`)
    .join("");
  return template;
}

function renderPapers() {
  const q = elements.search.value.trim().toLowerCase();
  const domain = elements.domainFilter.value;
  const relevance = elements.relevanceFilter.value;
  const filtered = state.papers.filter((paper) => {
    const haystack = `${paper.title} ${paper.domain} ${paper.authors.join(" ")} ${paper.subtopics.join(
      " "
    )} ${paper.relatedEpisodes.map((item) => item.id).join(" ")}`.toLowerCase();
    if (q && !haystack.includes(q)) return false;
    if (domain && paper.domain !== domain) return false;
    if (relevance && paper.relevance !== relevance) return false;
    return true;
  });
  elements.paperGrid.replaceChildren(...filtered.map(createPaperCard));
  animatePaperGrid();
}

async function main() {
  const [papers, episodes, summary] = await Promise.all([
    load("papers.json"),
    load("episodes.json"),
    load("summary.json"),
  ]);
  state.papers = papers;
  state.episodes = episodes;
  state.summary = summary;
  renderHero();
  fillFilters();
  renderDensity();
  initRevealAnimations();
  renderPapers();

  elements.search.addEventListener("input", renderPapers);
  elements.domainFilter.addEventListener("change", renderPapers);
  elements.relevanceFilter.addEventListener("change", renderPapers);
}

main();
