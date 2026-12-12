const root = document.documentElement;
const theme = document.querySelector("#theme");
const dialog = document.querySelector("dialog");
const input = dialog.querySelector("input");
const results = [...dialog.querySelectorAll(".results a")];
const views = document.querySelectorAll("[data-view]");

function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
}
setTheme(root.dataset.theme === "dark");
theme.onclick = () => {
  setTheme(root.dataset.theme !== "dark");
  save("q07k-theme", root.dataset.theme);
};

function search() {
  const terms = input.value.trim().toLowerCase().split(/\s+/);
  for (const result of results) {
    const text = (result.textContent + " " + result.dataset.text).toLowerCase();
    result.hidden = !terms.every(term => text.includes(term));
  }
  dialog.querySelector("p").hidden = results.some(result => !result.hidden);
}
function openSearch() {
  input.value = "";
  search();
  dialog.showModal();
  input.focus();
}
input.oninput = search;
document.querySelector("#search").onclick = openSearch;
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
});
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};
document.querySelector(".actions").hidden = false;

function setView(view) {
  document.querySelector("#posts").classList.toggle("grid", view === "grid");
  views.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === view)));
}
if (views.length) {
  document.querySelector(".views").hidden = false;
  try { if (localStorage.getItem("q07k-view") === "grid") setView("grid"); } catch {}
  views.forEach(button => button.onclick = () => {
    setView(button.dataset.view);
    save("q07k-view", button.dataset.view);
  });
}
