/**
 * Kumar Raunak - Dedicated Client Case Study Page Controller
 */

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initLightbox();

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  let idx = portfolioProjects.findIndex(p => p.id === requestedId);
  if (idx === -1) idx = 0;

  const project = portfolioProjects[idx];
  const prevProj = portfolioProjects[(idx - 1 + portfolioProjects.length) % portfolioProjects.length];
  const nextProj = portfolioProjects[(idx + 1) % portfolioProjects.length];

  renderProjectPage(project, idx, prevProj, nextProj);
});

function renderProjectPage(p, idx, prevProj, nextProj) {
  if (!p) return;

  document.title = `${p.title} — Kumar Raunak`;

  document.getElementById("project-counter-label").textContent = `${idx + 1} / ${portfolioProjects.length}`;
  document.getElementById("proj-title").textContent = p.title || "";
  document.getElementById("proj-subtitle").textContent = p.subtitle || "";
  document.getElementById("proj-result").textContent = p.measurableResult || "";

  const liveBtn = document.getElementById("proj-live-btn");
  if (p.liveUrl) {
    liveBtn.href = p.liveUrl;
    liveBtn.style.display = "inline-flex";
  } else {
    liveBtn.style.display = "none";
  }

  document.getElementById("proj-role-title").textContent = p.role || "";
  document.getElementById("proj-role-scope").textContent = p.roleScope || "";
  document.getElementById("proj-problem").textContent = p.problemSolved || "";
  document.getElementById("proj-built").textContent = p.whatBuilt || "";

  const sys = p.systemBreakdown || {};
  document.getElementById("proj-sys-ads").textContent = sys.trafficAds || "";
  document.getElementById("proj-sys-crm").textContent = sys.crmPipeline || "";
  document.getElementById("proj-sys-auto").textContent = sys.automationWorkflows || "";
  document.getElementById("proj-sys-conv").textContent = sys.conversionFlow || "";

  const highlightsEl = document.getElementById("proj-highlights");
  highlightsEl.innerHTML = (p.keyHighlights || [])
    .map(h => `
      <li>
        <span class="drawer-bullet" aria-hidden="true"></span>
        <span>${escapeHtml(h)}</span>
      </li>
    `).join("");

  document.getElementById("proj-tools").textContent = (p.toolsUsed || []).join("  •  ");

  // Render cropped screenshots gallery
  const shotsGrid = document.getElementById("proj-screenshots");
  const images = p.galleryImages && p.galleryImages.length
    ? p.galleryImages
    : [{ src: p.image, caption: p.title }];

  shotsGrid.className = images.length === 1
    ? "project-screenshots-grid single-shot"
    : "project-screenshots-grid";

  shotsGrid.innerHTML = images.map(img => `
    <figure class="screenshot-card" data-zoom-src="${escapeHtml(img.src)}">
      <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption || p.title)}" />
      <figcaption class="screenshot-caption">${escapeHtml(img.caption || p.title)}</figcaption>
    </figure>
  `).join("");

  shotsGrid.querySelectorAll("[data-zoom-src]").forEach(card => {
    card.addEventListener("click", () => {
      openLightbox(card.dataset.zoomSrc);
    });
  });

  // Prev / Next links
  const prevLink = document.getElementById("proj-prev-link");
  const nextLink = document.getElementById("proj-next-link");
  prevLink.href = `project.html?id=${encodeURIComponent(prevProj.id)}`;
  prevLink.textContent = `← ${prevProj.title}`;
  nextLink.href = `project.html?id=${encodeURIComponent(nextProj.id)}`;
  nextLink.textContent = `${nextProj.title} →`;

  // Directory strip
  const dirList = document.getElementById("proj-directory-list");
  dirList.innerHTML = portfolioProjects.map(item => `
    <a href="project.html?id=${encodeURIComponent(item.id)}" class="directory-item-link ${item.id === p.id ? "is-current" : ""}">
      <div class="directory-item-title">${escapeHtml(item.title)}</div>
      <div class="directory-item-sub">${escapeHtml(item.clientStatus || item.categoryLabel)}</div>
    </a>
  `).join("");
}

function openLightbox(src) {
  const lb = document.getElementById("fullscreen-lightbox");
  const img = document.getElementById("lightbox-img");
  if (lb && img && src) {
    img.src = src;
    lb.classList.add("active");
  }
}

function initLightbox() {
  const lb = document.getElementById("fullscreen-lightbox");
  const closeBtn = lb?.querySelector(".lightbox-close-btn");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => lb.classList.remove("active"));
  }
  if (lb) {
    lb.addEventListener("click", (e) => {
      if (e.target === lb) lb.classList.remove("active");
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lb) lb.classList.remove("active");
  });
}

function initMobileNav() {
  const hamburgerBtn = document.getElementById("nav-hamburger-btn");
  const mobileDropdown = document.getElementById("mobile-nav-dropdown");
  if (!hamburgerBtn || !mobileDropdown) return;

  function toggleMenu(open) {
    const isOpen = open !== undefined ? open : !hamburgerBtn.classList.contains("is-active");
    hamburgerBtn.classList.toggle("is-active", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", isOpen);
    mobileDropdown.classList.toggle("is-open", isOpen);
    mobileDropdown.setAttribute("aria-hidden", !isOpen);
  }

  hamburgerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  document.addEventListener("click", (e) => {
    if (!mobileDropdown.contains(e.target) && !hamburgerBtn.contains(e.target)) {
      toggleMenu(false);
    }
  });
}
