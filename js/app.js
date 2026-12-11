/**
 * Kumar Raunak - Portfolio Controller
 * Features: Spotlight Carousel, Gallery Filter, Dedicated Project Page Navigation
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

function getProjectPageUrl(projectId) {
  return `project.html?id=${encodeURIComponent(projectId)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initMobileNav();
  initSpotlightCarousel();
  renderProjectsGallery(portfolioProjects);
  initGalleryFilters();
  initSmoothScroll();
});

/**
 * Featured Spotlight Carousel
 */
function initSpotlightCarousel() {
  let activeIndex = 0;
  const total = portfolioProjects.length;
  let isAnimating = false;

  const activeCard = document.getElementById("spotlight-active-card");
  const peekPrev = document.getElementById("spotlight-peek-prev");
  const peekNext = document.getElementById("spotlight-peek-next");
  const prevBtn = document.getElementById("spotlight-btn-prev");
  const nextBtn = document.getElementById("spotlight-btn-next");

  function renderContent() {
    const current = portfolioProjects[activeIndex];
    const prevProj = portfolioProjects[(activeIndex - 1 + total) % total];
    const nextProj = portfolioProjects[(activeIndex + 1) % total];

    if (activeCard && current) {
      const liveLinkHtml = current.liveUrl
        ? `<a href="${escapeHtml(current.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-spotlight-visitlive" title="Visit Live Site">
             <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
               <line x1="7" y1="17" x2="17" y2="7"></line>
               <polyline points="7 7 17 7 17 17"></polyline>
             </svg>
           </a>`
        : "";

      activeCard.innerHTML = `
        <div class="spotlight-media-frame">
          <img src="${escapeHtml(current.image)}" alt="${escapeHtml(current.title)} Preview" />
        </div>
        <div class="spotlight-info-group">
          <span class="spotlight-tag-mini">${escapeHtml(current.categoryLabel)}</span>
          <h3 class="spotlight-card-title">${escapeHtml(current.title)}</h3>
          <p class="spotlight-card-desc">${escapeHtml(current.shortDesc)}</p>
          <div class="spotlight-btn-row">
            <a href="${getProjectPageUrl(current.id)}" class="btn-spotlight-readmore">
              <span>View Case Study</span>
              <span>&rarr;</span>
            </a>
            ${liveLinkHtml}
          </div>
        </div>
      `;
    }

    if (peekPrev && prevProj) {
      peekPrev.innerHTML = `
        <h4 class="spotlight-peek-title">${escapeHtml(prevProj.title)}</h4>
        <p class="spotlight-peek-desc">${escapeHtml(prevProj.subtitle)}</p>
      `;
      peekPrev.onclick = () => {
        goToSlide((activeIndex - 1 + total) % total, -1);
      };
    }

    if (peekNext && nextProj) {
      peekNext.innerHTML = `
        <h4 class="spotlight-peek-title">${escapeHtml(nextProj.title)}</h4>
        <p class="spotlight-peek-desc">${escapeHtml(nextProj.subtitle)}</p>
      `;
      peekNext.onclick = () => {
        goToSlide((activeIndex + 1) % total, 1);
      };
    }
  }

  function goToSlide(newIndex, direction = 1) {
    if (isAnimating || newIndex === activeIndex) return;
    isAnimating = true;

    if (activeCard) {
      activeCard.style.setProperty("--slide-exit-x", direction > 0 ? "-26px" : "26px");
      activeCard.style.setProperty("--slide-enter-x", direction > 0 ? "26px" : "-26px");
      activeCard.classList.add("spotlight-animating-out");
    }
    if (peekPrev) peekPrev.classList.add("peek-fade");
    if (peekNext) peekNext.classList.add("peek-fade");

    setTimeout(() => {
      activeIndex = newIndex;
      renderContent();

      if (activeCard) {
        activeCard.classList.remove("spotlight-animating-out");
        activeCard.classList.add("spotlight-animating-in");
        void activeCard.offsetWidth;
        activeCard.classList.remove("spotlight-animating-in");
      }
      if (peekPrev) peekPrev.classList.remove("peek-fade");
      if (peekNext) peekNext.classList.remove("peek-fade");

      setTimeout(() => {
        isAnimating = false;
      }, 300);
    }, 180);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      goToSlide((activeIndex - 1 + total) % total, -1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goToSlide((activeIndex + 1) % total, 1);
    });
  }

  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;

  const stage = document.querySelector(".spotlight-carousel-stage");
  if (stage) {
    stage.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    stage.addEventListener("touchend", (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;
      if (Math.abs(deltaX) > 35 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
        if (deltaX < 0) {
          goToSlide((activeIndex + 1) % total, 1);
        } else {
          goToSlide((activeIndex - 1 + total) % total, -1);
        }
      }
    }, { passive: true });
  }

  renderContent();
}

/**
 * Render Project Cards into the Curated Gallery Grid (Clean Monochrome Editorial)
 */
function renderProjectsGallery(projects) {
  const grid = document.getElementById("projects-gallery-grid");
  if (!grid) return;

  grid.innerHTML = "";

  projects.forEach((p) => {
    const card = document.createElement("article");
    card.className = "gallery-card";
    card.dataset.category = p.category;

    const resultText = p.measurableResult || "";
    const problemText = p.problemSolved || "";
    const problemPreview = problemText.length > 95 ? problemText.slice(0, 95) + "..." : problemText;
    const resultPreview = resultText.length > 105 ? resultText.slice(0, 105) + "..." : resultText;
    const toolsText = (p.toolsUsed || []).slice(0, 4).join("  •  ");

    const liveAction = p.liveUrl
      ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-launch-pill" aria-label="Visit ${escapeHtml(p.title)} Live">
           <span>Live Site</span>
           <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
             <line x1="7" y1="17" x2="17" y2="7"></line>
             <polyline points="7 7 17 7 17 17"></polyline>
           </svg>
         </a>`
      : "";

    card.innerHTML = `
      <a href="${getProjectPageUrl(p.id)}" class="gallery-card-media" aria-label="Inspect ${escapeHtml(p.title)}">
        <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)} Preview" loading="lazy" />
      </a>

      <div class="gallery-card-body">
        <h3 class="gallery-card-title">${escapeHtml(p.title)}</h3>
        <p class="gallery-card-sub">${escapeHtml(p.subtitle)}</p>

        <div class="gallery-card-proof-preview">
          <div class="proof-row"><span class="proof-tag">Role:</span> ${escapeHtml(p.role || "CRM & Meta Ads")}</div>
          <div class="proof-row"><span class="proof-tag">Problem:</span> ${escapeHtml(problemPreview)}</div>
          <div class="proof-row"><span class="proof-tag proof-tag-result">Result:</span> <strong>${escapeHtml(resultPreview)}</strong></div>
        </div>

        <div class="gallery-card-tools-line">${escapeHtml(toolsText)}</div>

        <div class="gallery-card-actions">
          <a href="${getProjectPageUrl(p.id)}" class="btn-inspect-drawer">
            <span>View Full Case Study</span>
            <span>&rarr;</span>
          </a>
          ${liveAction}
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

/**
 * Filter Projects by Category
 */
function initGalleryFilters() {
  const filterBtns = document.querySelectorAll(".filter-pill-btn");
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const category = btn.dataset.filter;
      const filtered = category === "all"
        ? portfolioProjects
        : portfolioProjects.filter(p => p.category === category);

      renderProjectsGallery(filtered);
    });
  });
}

/**
 * Smooth Anchor Navigation
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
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

  mobileDropdown.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      toggleMenu(false);
    });
  });

  document.addEventListener("click", (e) => {
    if (!mobileDropdown.contains(e.target) && !hamburgerBtn.contains(e.target)) {
      toggleMenu(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleMenu(false);
    }
  });
}

function initStickyHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
