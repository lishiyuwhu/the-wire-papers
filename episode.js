const query = new URLSearchParams(window.location.search);
const id = query.get("id");

const load = async (name) => {
  const response = await fetch(`./data/${name}`);
  return response.json();
};

const setText = (selector, value) => {
  document.querySelector(selector).textContent = value;
};

function createPaperCard(paper) {
  const article = document.createElement("a");
  article.href = `./paper.html?id=${paper.id}`;
  article.className = "paper-card";
  article.innerHTML = `
    <div class="paper-card__top">
      <span class="paper-card__id">${paper.id}</span>
      <span class="paper-card__relevance">${paper.relevance}</span>
    </div>
    <h3>${paper.title}</h3>
    <p class="paper-card__meta">${paper.year || "Unknown"} / ${paper.authors.join(", ") || "Unknown author"}</p>
    <p class="paper-card__domain"><a href="./domain.html?name=${encodeURIComponent(paper.domain)}">${paper.domain}</a></p>
  `;
  return article;
}

async function main() {
  const [papers, episodes] = await Promise.all([load("papers.json"), load("episodes.json")]);
  const episode = episodes.find((item) => item.id === id);
  if (!episode) {
    setText("#episode-title", "Episode Not Found");
    return;
  }

  document.title = `${episode.id} ${episode.title} | Episode Detail`;
  setText("#episode-title", `${episode.id} ${episode.title}`);
  setText("#episode-meta", `Season ${episode.season} / Episode ${episode.episode}`);
  document.getElementById("episode-statline").innerHTML = [
    `Themes ${episode.themes.length}`,
    `Institutions ${episode.institutions.length}`,
    `Characters ${episode.characters.length}`,
  ]
    .map((item) => `<span>${item}</span>`)
    .join("");

  document.getElementById("episode-record").innerHTML = [
    ["Themes", episode.themes.join(" / ")],
    ["Institutions", episode.institutions.join(" / ")],
    ["Characters", episode.characters.slice(0, 6).join(" / ")],
    ["Synopsis", episode.synopsis],
  ]
    .map(
      ([label, value]) =>
        `<div class="detail-card"><span>${label}</span><strong>${value}</strong></div>`
    )
    .join("");

  const linkedPapers = papers.filter((paper) =>
    paper.relatedEpisodes.some((item) => item.id === episode.id)
  );
  const container = document.getElementById("linked-papers");
  linkedPapers.forEach((paper) => container.appendChild(createPaperCard(paper)));
}

main();
