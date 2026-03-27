const query = new URLSearchParams(window.location.search);
const name = query.get("name");

const load = async (file) => {
  const response = await fetch(`./data/${file}`);
  return response.json();
};

const setText = (selector, value) => {
  document.querySelector(selector).textContent = value;
};

function encodeName(value) {
  return encodeURIComponent(value);
}

function createPaperCard(paper) {
  const article = document.createElement("article");
  article.className = "paper-card";
  article.innerHTML = `
    <div class="paper-card__top">
      <span class="paper-card__id">${paper.id}</span>
      <span class="paper-card__relevance">${paper.relevance}</span>
    </div>
    <h3><a href="./paper.html?id=${paper.id}">${paper.title}</a></h3>
    <p class="paper-card__meta">${paper.year || "Unknown"} / ${paper.authors.join(", ") || "Unknown author"}</p>
    <p class="paper-card__domain"><a href="./domain.html?name=${encodeName(paper.domain)}">${paper.domain}</a></p>
    <div class="paper-card__episodes">
      ${paper.relatedEpisodes.slice(0, 6).map((episode) => `<span><a href="./episode.html?id=${episode.id}">${episode.id}</a></span>`).join("")}
    </div>
  `;
  return article;
}

async function main() {
  const papers = await load("papers.json");
  const domainPapers = papers.filter((paper) => paper.domain === name);

  if (!name || domainPapers.length === 0) {
    setText("#domain-title", "Domain Not Found");
    return;
  }

  document.title = `${name} | Domain Detail`;
  setText("#domain-title", name);
  setText("#domain-meta", `该页面汇总这个领域在核心语料中的论文、相关性和剧集覆盖。`);

  const linkedCount = domainPapers.reduce((acc, paper) => acc + paper.relatedEpisodes.length, 0);
  const relevanceSet = [...new Set(domainPapers.map((paper) => paper.relevance))];
  document.getElementById("domain-statline").innerHTML = [
    `Papers ${domainPapers.length}`,
    `Episode Links ${linkedCount}`,
    `Relevance Types ${relevanceSet.length}`,
  ]
    .map((item) => `<span>${item}</span>`)
    .join("");

  document.getElementById("domain-record").innerHTML = [
    ["Paper Count", domainPapers.length],
    ["Avg Links per Paper", (linkedCount / domainPapers.length).toFixed(2)],
    ["Relevance Types", relevanceSet.join(" / ")],
    [
      "Dominant Episodes",
      [...new Set(domainPapers.flatMap((paper) => paper.relatedEpisodes.map((item) => item.id)))].slice(0, 8).join(" / "),
    ],
  ]
    .map(([label, value]) => `<div class="detail-card"><span>${label}</span><strong>${value}</strong></div>`)
    .join("");

  const container = document.getElementById("domain-papers");
  domainPapers.forEach((paper) => container.appendChild(createPaperCard(paper)));
}

main();
