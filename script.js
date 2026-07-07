// ===== Footer year =====
try {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
} catch (e) { console.error("Footer year error:", e); }

// ===== Mobile menu toggle =====
try {
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
      mobileMenu.classList.toggle("flex");
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
        mobileMenu.classList.remove("flex");
      });
    });
  }
} catch (e) { console.error("Mobile menu error:", e); }

// ===== Typing effect =====
try {
  const roles = ["Aspiring Developer", "BSIT Student", "AI-Assisted Developer", "Problem Solver"];
  const typedEl = document.getElementById("typed");

  if (typedEl) {
    let roleIndex = 0, charIndex = 0, deleting = false;

    function typeLoop() {
      const current = roles[roleIndex];
      if (!deleting) {
        typedEl.textContent = current.slice(0, charIndex + 1);
        charIndex++;
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(typeLoop, 1400);
          return;
        }
      } else {
        typedEl.textContent = current.slice(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }
      setTimeout(typeLoop, deleting ? 45 : 90);
    }
    typeLoop();
  }
} catch (e) { console.error("Typing effect error:", e); }

// ===== Active nav =====
try {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  function setActiveLink() {
    const scrollPos = window.scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id = section.getAttribute("id");
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (!link) return;
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach((l) => l.classList.remove("active"));
        link.classList.add("active");
      }
    });
  }
  window.addEventListener("scroll", setActiveLink);
  setActiveLink();
} catch (e) { console.error("Active nav error:", e); }

// ===== Navbar Shadow =====
try {
  const navbar = document.getElementById("navbar");
  if (navbar) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 10) {
        navbar.classList.add("shadow-lg", "shadow-black/40");
      } else {
        navbar.classList.remove("shadow-lg", "shadow-black/40");
      }
    });
  }
} catch (e) { console.error("Navbar shadow error:", e); }

// ===== Scroll Reveal (fade-up habang naka-scroll) =====
try {
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} catch (e) { console.error("Reveal error:", e); }

// ===== Animated Skill Bars =====
try {
  const skillRows = document.querySelectorAll(".skill-row");
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const row = entry.target;
        const target = parseInt(row.dataset.percent, 10);
        const fill = row.querySelector(".skill-fill");
        const percentLabel = row.querySelector(".skill-percent");
        if (!fill) return;
        fill.style.width = target + "%";
        if (percentLabel && percentLabel.textContent.trim().endsWith("%")) {
          let current = 0;
          const step = Math.max(1, Math.round(target / 40));
          const interval = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(interval); }
            percentLabel.textContent = current + "%";
          }, 25);
        }
        skillObserver.unobserve(row);
      });
    },
    { threshold: 0.3 }
  );
  skillRows.forEach((row) => skillObserver.observe(row));
} catch (e) { console.error("Skill bars error:", e); }

// ===== Project Image Carousels (ISANG BESES LANG, may swipe) =====
document.querySelectorAll(".carousel").forEach((carousel) => {
  try {
    const images = carousel.querySelectorAll("img");
    const dotsContainer = carousel.querySelector(".carousel-dots");
    const nextBtn = carousel.querySelector(".carousel-next");
    const prevBtn = carousel.querySelector(".carousel-prev");

    if (!images.length || !dotsContainer || !nextBtn || !prevBtn) return;

    let current = 0;
    images.forEach((_, i) => {
      const dot = document.createElement("span");
      if (i === 0) dot.classList.add("active");
      dotsContainer.appendChild(dot);
    });
    const dots = dotsContainer.querySelectorAll("span");

    function showSlide(index) {
      images[current].classList.remove("active");
      dots[current].classList.remove("active");
      current = (index + images.length) % images.length;
      images[current].classList.add("active");
      dots[current].classList.add("active");
    }

    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); showSlide(current + 1); });
    prevBtn.addEventListener("click", (e) => { e.stopPropagation(); showSlide(current - 1); });

    let startX = 0, endX = 0;
    carousel.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; });
    carousel.addEventListener("touchend", (e) => {
      endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) nextBtn.click(); else prevBtn.click();
      }
    });
  } catch (e) { console.error("Carousel error:", e); }
});

// ===== Project Click-to-Center (may totoong sliding motion, walang flash) =====
try {
  const projectCards = document.querySelectorAll(".project-card");
  let focusedIndex = null;
  let isAnimating = false;

  function animateSwap(applyOrderChanges) {
    if (isAnimating) return;
    isAnimating = true;

    // Step 1: kunin ang kasalukuyang posisyon ng bawat card BAGO magbago
    const firstRects = new Map();
    projectCards.forEach((card) => {
      firstRects.set(card, card.getBoundingClientRect());
    });

    // Step 2: i-apply ang order changes (instant, walang makikita pa)
    applyOrderChanges();

    // Step 3: kunin ang BAGONG posisyon pagkatapos magbago
    projectCards.forEach((card) => {
      const first = firstRects.get(card);
      const last = card.getBoundingClientRect();
      const deltaX = first.left - last.left;

      if (deltaX !== 0) {
        // i-reverse muna papunta sa dating posisyon (parang di pa gumagalaw)
        card.style.transition = "none";
        card.style.transform = `translateX(${deltaX}px)`;

        // pagkatapos, i-animate papunta sa totoong bagong posisyon
        requestAnimationFrame(() => {
          card.style.transition = "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)";
          card.style.transform = "translateX(0)";
        });
      }
    });

    setTimeout(() => { isAnimating = false; }, 650);
  }

  function applyFocus(clickedIndex) {
    animateSwap(() => {
      const total = projectCards.length;
      const others = [];
      for (let i = 0; i < total; i++) {
        if (i !== clickedIndex) others.push(i);
      }

      projectCards.forEach((card) => card.classList.remove("is-focused"));
      projectCards[clickedIndex].classList.add("is-focused");
      projectCards[clickedIndex].style.order = 2;
      if (others[0] !== undefined) projectCards[others[0]].style.order = 1;
      if (others[1] !== undefined) projectCards[others[1]].style.order = 3;
    });

    focusedIndex = clickedIndex;
  }

  function clearFocus() {
    animateSwap(() => {
      projectCards.forEach((card) => {
        card.classList.remove("is-focused");
        card.style.order = "";
      });
    });

    focusedIndex = null;
  }

  projectCards.forEach((card, index) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      if (e.target.closest(".carousel-prev, .carousel-next, .project-link, .carousel-dots")) return;
      if (focusedIndex === index) clearFocus(); else applyFocus(index);
    });
  });

  document.addEventListener("click", (e) => {
    if (focusedIndex !== null && !e.target.closest(".project-card")) clearFocus();
  });
} catch (e) { console.error("Project focus error:", e); }

// ===== File Tabs (with staggered "paalog" reveal per switch) =====
try {
  const fileTabs = document.querySelectorAll(".file-tab");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function staggerLines(panel) {
    const lines = panel.querySelectorAll(".code-line");
    lines.forEach((line, i) => {
      line.style.animation = "none";
      void line.offsetWidth; // force reflow para maulit ang animation
      line.style.animationDelay = (i * 0.06) + "s";
      line.style.animation = "lineIn 0.4s ease forwards";
    });
  }

  fileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.dataset.tab;

      fileTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      tabPanels.forEach((panel) => {
        if (panel.dataset.panel === targetId) {
          panel.classList.add("active");
          staggerLines(panel);
        } else {
          panel.classList.remove("active");
        }
      });
    });
  });

  // i-trigger ang stagger sa unang load
  const firstPanel = document.querySelector(".tab-panel.active");
  if (firstPanel) staggerLines(firstPanel);
} catch (e) { console.error("File tabs error:", e); }


// ==========================
// EMAILJS CONTACT FORM
// ==========================

emailjs.init("kzsyRUTR5Ioz_jLoa");


const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const btn = contactForm.querySelector("button");
    btn.disabled = true;
    btn.innerHTML = "Sending...";

    emailjs.send("service_pqtkysg", "template_n69bvco", {
        from_name: document.getElementById("cf-name").value,
        from_email: document.getElementById("cf-email").value,
        message: document.getElementById("cf-message").value,
    })
    .then(() => {
        alert("✅ Message sent successfully!");

        contactForm.reset();

        btn.disabled = false;
        btn.innerHTML = `Send Message <i class="fa-solid fa-paper-plane text-sm"></i>`;
    })
    .catch((error) => {
        console.error(error);

        alert("❌ Failed to send message.");

        btn.disabled = false;
        btn.innerHTML = `Send Message <i class="fa-solid fa-paper-plane text-sm"></i>`;
    });
});

// ===== Orbit icons: trigger drop-in animation on scroll =====
try {
  const orbitWrapper = document.querySelector(".orbit-wrapper");
  if (orbitWrapper) {
    const orbitObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            orbitWrapper.classList.add("in-view");
            orbitObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    orbitObserver.observe(orbitWrapper);
  }
} catch (e) { console.error("Orbit icons error:", e); }

