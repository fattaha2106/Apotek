(() => {
  "use strict";

  const query = new URLSearchParams(window.location.search).get("q") || "";
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return;
  const searchTerms = normalizedQuery.split(/\s+/);

  const status = document.getElementById("search-status");
  if (!status) return;

  let resultCount = 0;
  document.querySelectorAll("main > section").forEach((section) => {
    const category = normalize(section.querySelector("h2")?.textContent || "");
    const cards = Array.from(section.querySelectorAll("article"));
    let categoryMatches = 0;

    cards.forEach((card) => {
      const productName = normalize(card.querySelector("h3")?.textContent || "");
      const description = normalize(card.querySelector(".product-detail-panel-description")?.textContent || "");
      const searchableText = `${productName} ${category} ${description}`;
      const matches = searchTerms.every((term) => searchableText.includes(term));
      const cell = card.closest("td");
      if (cell) cell.hidden = !matches;
      if (matches) {
        categoryMatches += 1;
        resultCount += 1;
      }
    });

    if (cards.length > 0) section.hidden = categoryMatches === 0;
  });

  status.hidden = false;
  status.append(document.createTextNode(
    resultCount
      ? `${resultCount} produk ditemukan untuk "${query.trim()}". `
      : `Tidak ada produk ditemukan untuk "${query.trim()}". `
  ));

  const clearLink = document.createElement("a");
  clearLink.href = "produk.html";
  clearLink.textContent = "Tampilkan semua produk";
  status.append(clearLink);

  function normalize(value) {
    return value
      .toLocaleLowerCase("id-ID")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }
})();
