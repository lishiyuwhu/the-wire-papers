const query = new URLSearchParams(window.location.search);
const id = query.get("id");

const load = async (name) => {
  const response = await fetch(`./data/${name}`);
  return response.json();
};

const setText = (selector, value) => {
  document.querySelector(selector).textContent = value;
};

function stackItem(label, value) {
  const div = document.createElement("div");
  div.className = "stack__item";
  div.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
  return div;
}

function renderPaper(paper) {
  document.title = `${paper.title} | Paper Detail`;
  setText("#paper-title", paper.title);
  setText("#paper-meta", `${paper.year || "Unknown"} / ${paper.authors.join(", ") || "Unknown author"}`);

  document.getElementById("paper-statline").innerHTML = [
    `Domain ${paper.domain}`,
    `Relevance ${paper.relevance}`,
    `Links ${paper.relatedEpisodes.length}`,
  ]
    .map((item) => `<span>${item}</span>`)
    .join("");

  document.getElementById("paper-record").innerHTML = [
    ["Paper ID", paper.id],
    ["Domain", `<a href="./domain.html?name=${encodeURIComponent(paper.domain)}">${paper.domain}</a>`],
    ["Subtopics", paper.subtopics.join(" / ") || "None"],
    ["Relevance", paper.relevance],
  ]
    .map(
      ([label, value]) =>
        `<div class="detail-card"><span>${label}</span><strong>${value}</strong></div>`
    )
    .join("");

  const episodeLinks = document.getElementById("episode-links");
  paper.relatedEpisodes.forEach((episode) => {
    const a = document.createElement("a");
    a.href = `./episode.html?id=${episode.id}`;
    a.className = "stack__item stack__link";
    a.innerHTML = `<span>${episode.id} ${episode.title}</span><strong>${episode.type} · ${episode.confidence}</strong>`;
    episodeLinks.appendChild(a);
  });

  const evidence = document.getElementById("paper-evidence");
  const clues = [
    ["Core reading", paper.relevance],
    ["Primary domain", paper.domain],
    ["Episode count", paper.relatedEpisodes.length],
  ];
  clues.forEach(([label, value]) => evidence.appendChild(stackItem(label, value)));
}

async function main() {
  const papers = await load("papers.json");
  const paper = papers.find((item) => item.id === id);
  if (!paper) {
    setText("#paper-title", "Paper Not Found");
    return;
  }
  renderPaper(paper);
}

main();
