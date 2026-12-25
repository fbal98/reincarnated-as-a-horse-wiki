// Everything on these pages reads without this file. It adds the button switch and the lookup.
const root = document.documentElement;

// Which buttons to show. The first line of each page already set it from the last visit.
const device = document.querySelector(".device");
if (device) {
  device.hidden = false;
  for (const option of device.querySelectorAll("input")) {
    option.checked = option.value === root.dataset.device;
    option.addEventListener("change", () => {
      root.dataset.device = option.value;
      try {
        localStorage.setItem("device", option.value);
      } catch {
        // Private windows may refuse. The choice then lasts for this page.
      }
    });
  }
}

const field = document.getElementById("q");
if (field) {
  const words = (text) =>
    text
      .toLowerCase()
      .replace(/[’']/g, "")
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
  const rows = [...document.querySelectorAll(".rows li")].map((row) => ({
    row,
    words: words(`${row.dataset.find} ${row.querySelector("a").textContent}`),
  }));
  const found = document.getElementById("found");
  const nothing = document.getElementById("nothing");
  const count = new Intl.PluralRules("en");

  const look = () => {
    const asked = words(field.value);
    let hits = 0;
    for (const { row, words } of rows) {
      const hit = asked.every((part) => words.some((word) => word.startsWith(part)));
      row.hidden = !hit;
      hits += hit;
    }
    for (const list of document.querySelectorAll(".rows")) {
      list.hidden = !list.querySelector("li:not([hidden])");
      const heading = list.previousElementSibling;
      if (heading?.tagName === "H3") heading.hidden = list.hidden;
    }
    for (const section of document.querySelectorAll(".index > section")) {
      section.hidden = !section.querySelector("li:not([hidden])");
    }
    nothing.hidden = hits > 0;
    found.textContent = !asked.length ? "" : count.select(hits) === "one" ? `${hits} match` : `${hits} matches`;
    history.replaceState(null, "", asked.length ? `?q=${encodeURIComponent(field.value.trim())}` : location.pathname);
  };

  field.addEventListener("input", look);
  field.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const hits = rows.filter(({ row }) => !row.hidden);
    if (field.value.trim() && hits.length === 1) location.href = hits[0].row.querySelector("a").href;
    else field.blur(); // puts the phone's keyboard away, so the matches show
  });
  document.getElementById("clear").addEventListener("click", () => {
    field.value = "";
    look();
    field.focus();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.target === field) return;
    event.preventDefault();
    field.focus();
  });

  const asked = new URLSearchParams(location.search).get("q");
  if (asked) field.value = asked;
  if (field.value) look(); // also after going back, when the browser kept the text
}
