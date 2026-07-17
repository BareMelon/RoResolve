const searchInput = document.querySelector("#docs-search");
const sections = [...document.querySelectorAll("[data-search-section]")];
const sidebarLinks = [...document.querySelectorAll(".sidebar nav a")];
const emptyState = document.querySelector(".search-empty");
const menuButton = document.querySelector(".menu-button");
const toast = document.querySelector(".toast");

let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 1800);
}

function setActiveLink(id) {
  sidebarLinks.forEach((link) => {
    const active = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting && !entry.target.hidden)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible[0]) setActiveLink(visible[0].target.id);
  },
  { rootMargin: "-18% 0px -72%", threshold: 0 },
);

sections.forEach((section) => observer.observe(section));

function runSearch() {
  if (!searchInput || !emptyState) return;
  const query = searchInput.value.trim().toLowerCase();
  let matches = 0;

  sections.forEach((section) => {
    const searchable = `${section.dataset.title || ""} ${section.textContent || ""}`.toLowerCase();
    const match = !query || searchable.includes(query);
    section.hidden = !match;
    if (match) matches += 1;
  });

  emptyState.hidden = matches > 0;
  document.querySelector(".on-this-page")?.toggleAttribute("hidden", Boolean(query));
}

searchInput?.addEventListener("input", runSearch);

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
  }

  if (event.key === "Escape") {
    if (document.body.classList.contains("menu-open")) {
      document.body.classList.remove("menu-open");
      menuButton?.setAttribute("aria-expanded", "false");
    } else if (document.activeElement === searchInput && searchInput.value) {
      searchInput.value = "";
      runSearch();
      searchInput.blur();
    }
  }
});

menuButton?.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

sidebarLinks.forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const targetId = button.dataset.copy;
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    try {
      await navigator.clipboard.writeText(target.textContent || "");
      showToast("Code copied");
    } catch {
      showToast("Could not copy automatically");
    }
  });
});
