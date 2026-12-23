(() => {
  "use strict";

  document.documentElement.classList.add("js");

  // If anything fails at runtime, content must never stay hidden.
  window.addEventListener(
    "error",
    () => {
      document.documentElement.classList.remove("js");
      document.querySelectorAll(".reveal").forEach((element) => {
        element.classList.add("is-visible");
      });
    },
    { once: true }
  );

  const header = document.getElementById("siteHeader");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const navSectionIds = ["about", "services", "work", "process", "contact"];

  /* ---------------------------------------------------------
     Header + active navigation
     --------------------------------------------------------- */

  let ticking = false;

  function updatePageState() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);

    const marker = window.scrollY + window.innerHeight * 0.34;
    let currentId = null;

    navSectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section && section.offsetTop <= marker) {
        currentId = id;
      }
    });

    navLinks.forEach((link) => {
      const linkId = link.getAttribute("href").replace("#", "");
      link.classList.toggle("is-active", linkId === currentId);
    });

    ticking = false;
  }

  function requestPageUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updatePageState);
    }
  }

  window.addEventListener("scroll", requestPageUpdate, { passive: true });
  window.addEventListener("resize", requestPageUpdate);
  updatePageState();

  /* ---------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------- */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -6% 0px",
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  /* ---------------------------------------------------------
     Mobile menu
     --------------------------------------------------------- */

  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileLinks = Array.from(mobileMenu.querySelectorAll("a[href]"));
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    mobileMenu.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);

    if (open) {
      window.setTimeout(() => mobileLinks[0]?.focus(), 120);
    } else {
      menuToggle.focus({ preventScroll: true });
    }
  }

  menuToggle.addEventListener("click", () => setMenu(!menuOpen));

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (!menuOpen) return;

    if (event.key === "Escape") {
      setMenu(false);
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = [menuToggle, ...mobileLinks];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (menuOpen && window.innerWidth > 960) {
      setMenu(false);
    }
  });

  /* ---------------------------------------------------------
     Copy contact info
     --------------------------------------------------------- */

  const toast = document.querySelector(".toast");
  const toastText = toast.querySelector(".toast-text");
  let toastTimer;

  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall through to the legacy method.
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  }

  document.querySelectorAll("[data-copy]").forEach((button) => {
    const originalLabel = button.getAttribute("aria-label");
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      const label = button.getAttribute("data-label") || "内容";
      const copied = await copyText(value);
      const labelElement = button.querySelector(".copy-label");

      if (!copied) {
        showToast("复制失败，请手动选择复制");
        return;
      }

      button.classList.add("is-copied");
      button.setAttribute("aria-label", `${label}已复制`);
      if (labelElement) labelElement.textContent = "已复制";
      showToast(`${label}已复制`);

      window.setTimeout(() => {
        button.classList.remove("is-copied");
        button.setAttribute("aria-label", originalLabel);
        if (labelElement) labelElement.textContent = "复制";
      }, 2200);
    });
  });

  /* ---------------------------------------------------------
     China local time
     --------------------------------------------------------- */

  const clock = document.getElementById("clock");
  const timeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  function updateClock() {
    clock.textContent = timeFormatter.format(new Date());
  }

  updateClock();
  window.setInterval(updateClock, 30000);

  /* ---------------------------------------------------------
     Subtle anchor offset for browsers without scroll-padding
     --------------------------------------------------------- */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) return;

      // Native smooth scrolling and scroll-padding handle modern browsers.
      if (!("scrollBehavior" in document.documentElement.style)) {
        event.preventDefault();
        target.scrollIntoView();
      }
    });
  });
})();
