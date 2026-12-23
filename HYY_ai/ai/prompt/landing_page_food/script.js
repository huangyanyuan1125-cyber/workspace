/* =========================================================
   Foodiez — page interactions
   No dependencies. Everything degrades gracefully.
   ========================================================= */

(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Footer year ------------------------------------------------------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* Sticky header ----------------------------------------------------- */
  const header = $("#site-header");
  let scrollFrame = null;

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
    scrollFrame = null;
  };

  if (header) {
    updateHeader();
    window.addEventListener(
      "scroll",
      () => {
        if (scrollFrame !== null) return;
        scrollFrame = window.requestAnimationFrame(updateHeader);
      },
      { passive: true }
    );
  }

  /* Mobile navigation ------------------------------------------------- */
  const menuToggle = $(".menu-toggle");
  const siteNav = $("#site-nav");
  const desktopNav = window.matchMedia("(min-width: 901px)");

  const setMenuOpen = (open) => {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    siteNav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    $$("a", siteNav).forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (menuToggle.getAttribute("aria-expanded") !== "true") return;
      if (siteNav.contains(event.target) || menuToggle.contains(event.target)) return;
      setMenuOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (menuToggle.getAttribute("aria-expanded") !== "true") return;
      setMenuOpen(false);
      menuToggle.focus();
    });

    const closeOnDesktop = (event) => {
      if (event.matches) setMenuOpen(false);
    };

    if (typeof desktopNav.addEventListener === "function") {
      desktopNav.addEventListener("change", closeOnDesktop);
    } else if (typeof desktopNav.addListener === "function") {
      desktopNav.addListener(closeOnDesktop);
    }
  }

  /* Scroll reveals ---------------------------------------------------- */
  const revealItems = $$(".reveal");

  if (revealItems.length) {
    if (!reduceMotion.matches && "IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -42px 0px" }
      );

      revealItems.forEach((item) => revealObserver.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }
  }

  /* Restaurant filters ------------------------------------------------ */
  const filterButtons = $$(".filter-btn");
  const restaurantCards = $$(".restaurant-card");
  const filterSummary = $(".filter-summary");

  const applyFilter = (filter) => {
    let count = 0;

    restaurantCards.forEach((card) => {
      const categories = (card.dataset.categories || "").split(/\s+/).filter(Boolean);
      const matches = filter === "all" || categories.includes(filter);

      if (matches) {
        count += 1;
        card.hidden = false;
        card.classList.remove("filter-pop");
        // Restart the entrance animation when cards come back into view.
        void card.offsetWidth;
        card.classList.add("filter-pop");
      } else {
        card.hidden = true;
        card.classList.remove("filter-pop");
      }
    });

    if (filterSummary) {
      filterSummary.textContent = `${count} ${count === 1 ? "spot" : "spots"} near you`;
    }
  };

  if (filterButtons.length && restaurantCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const nextFilter = button.dataset.filter || "all";

        filterButtons.forEach((otherButton) => {
          const isActive = otherButton === button;
          otherButton.classList.toggle("is-active", isActive);
          otherButton.setAttribute("aria-pressed", String(isActive));
        });

        applyFilter(nextFilter);
      });
    });
  }

  /* Saved restaurants (local only) ------------------------------------ */
  const favoriteButtons = $$(".save-btn");
  const FAVORITES_KEY = "foodiez-saved-spots-v1";
  let savedSpots = new Set();

  try {
    const storedFavorites = JSON.parse(window.localStorage.getItem(FAVORITES_KEY));
    if (Array.isArray(storedFavorites)) savedSpots = new Set(storedFavorites);
  } catch (error) {
    // Private mode, blocked storage, or malformed data: favorites still work
    // for this page view.
  }

  const persistFavorites = () => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...savedSpots]));
    } catch (error) {
      // Storage is a nice-to-have here, never a blocker.
    }
  };

  favoriteButtons.forEach((button) => {
    const id = button.dataset.favoriteId;
    if (!id) return;

    const card = button.closest(".restaurant-card");
    const restaurantName = card?.querySelector("h3")?.textContent.trim() || "this spot";

    const syncFavorite = () => {
      const isSaved = savedSpots.has(id);
      button.classList.toggle("is-saved", isSaved);
      button.setAttribute("aria-pressed", String(isSaved));
      button.setAttribute(
        "aria-label",
        `${isSaved ? "Remove" : "Save"} ${restaurantName} ${isSaved ? "from" : "to"} your favorites`
      );
    };

    syncFavorite();

    button.addEventListener("click", () => {
      if (savedSpots.has(id)) {
        savedSpots.delete(id);
      } else {
        savedSpots.add(id);
      }

      persistFavorites();
      syncFavorite();
    });
  });

  /* Mood Match -------------------------------------------------------- */
  const moodButtons = $$(".mood-btn");
  const matchCard = $("#match-card");
  const matchImage = $("#match-image");
  const matchPercent = $("#match-percent");
  const matchTitle = $("#match-title");
  const matchDescription = $("#match-description");
  const matchRestaurant = $("#match-restaurant");
  const matchRating = $("#match-rating");
  const matchTime = $("#match-time");
  const matchAdd = $("#match-add");

  const moods = {
    cozy: {
      title: "Silky beef ragù",
      description:
        "Slow-simmered ragù, hand-cut tagliatelle, and a snowfall of parmesan. A blanket in a bowl.",
      restaurant: "Dough & Co.",
      rating: "★ 4.9",
      time: "30–40 min",
      match: "96% match",
      image: "assets/pasta.jpg",
      alt: "Silky beef ragù with fresh tagliatelle and parmesan",
    },
    fresh: {
      title: "The Everything Bowl",
      description:
        "Crisp greens, avocado, roasted sweet potato, and a bright lemon-tahini drizzle. Feel-good food, no compromise.",
      restaurant: "Green Bowl Co.",
      rating: "★ 4.9",
      time: "15–25 min",
      match: "98% match",
      image: "assets/greens.jpg",
      alt: "A colorful bowl with avocado, tomatoes, and roasted sweet potato",
    },
    spicy: {
      title: "Street taco trio",
      description:
        "Charred pineapple, salsa roja, and a squeeze of lime. Bring water—and plenty of napkins.",
      restaurant: "Casa Cielo",
      rating: "★ 4.6",
      time: "20–30 min",
      match: "94% match",
      image: "assets/tacos.jpg",
      alt: "Three loaded street tacos with fresh cilantro and salsa",
    },
    sweet: {
      title: "Sticky toffee sundae",
      description:
        "Warm brownie, vanilla bean ice cream, and a river of salted caramel. Technically a dessert. Emotionally, dinner.",
      restaurant: "Sweet Tooth",
      rating: "★ 4.8",
      time: "15–25 min",
      match: "97% match",
      image: "assets/dessert.jpg",
      alt: "A warm brownie sundae with vanilla ice cream and caramel",
    },
  };

  const defaultAddLabel = matchAdd ? matchAdd.innerHTML : "";
  let moodUpdateTimer = null;
  let addResetTimer = null;

  const resetAddButton = () => {
    if (!matchAdd) return;
    window.clearTimeout(addResetTimer);
    matchAdd.classList.remove("is-added");
    matchAdd.innerHTML = defaultAddLabel;
  };

  const setMood = (key) => {
    const mood = moods[key];
    if (!mood || !matchCard) return;

    moodButtons.forEach((button) => {
      const isActive = button.dataset.mood === key;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    window.clearTimeout(moodUpdateTimer);
    matchCard.classList.add("is-updating");

    moodUpdateTimer = window.setTimeout(() => {
      if (matchImage) {
        matchImage.src = mood.image;
        matchImage.alt = mood.alt;
      }
      if (matchPercent) matchPercent.textContent = mood.match;
      if (matchTitle) matchTitle.textContent = mood.title;
      if (matchDescription) matchDescription.textContent = mood.description;
      if (matchRestaurant) matchRestaurant.textContent = mood.restaurant;
      if (matchRating) matchRating.textContent = mood.rating;
      if (matchTime) matchTime.textContent = mood.time;

      resetAddButton();
      matchCard.classList.remove("is-updating");
    }, reduceMotion.matches ? 0 : 170);
  };

  moodButtons.forEach((button) => {
    button.addEventListener("click", () => setMood(button.dataset.mood));
  });

  if (matchAdd) {
    matchAdd.addEventListener("click", () => {
      if (matchAdd.classList.contains("is-added")) return;

      window.clearTimeout(addResetTimer);
      matchAdd.classList.add("is-added");
      matchAdd.innerHTML = `
        <svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>
        Added to order
      `;

      addResetTimer = window.setTimeout(resetAddButton, 2600);
    });
  }

  /* Testimonials ------------------------------------------------------ */
  const testimonials = [
    {
      quote:
        "I used to spend half an hour deciding what to eat. Now Foodiez makes the call and it's at my door before I've picked a show. Dangerous, honestly.",
      name: "Maya R.",
      location: "Brooklyn · Foodiez regular",
      avatar: "assets/avatar-1.jpg",
      alt: "Portrait of Maya R.",
    },
    {
      quote:
        "The tracker is absurdly accurate. I know exactly when to pause the episode and head for the door. No cold fries, no guessing.",
      name: "Jordan K.",
      location: "Austin · Ordering since 2022",
      avatar: "assets/avatar-2.jpg",
      alt: "Portrait of Jordan K.",
    },
    {
      quote:
        "My friends are picky in four different directions. Group order keeps everyone happy, and I get to look like the hero who organized dinner.",
      name: "Priya S.",
      location: "Chicago · Group-order enthusiast",
      avatar: "assets/avatar-3.jpg",
      alt: "Portrait of Priya S.",
    },
  ];

  const quotePanel = $("#quote-panel");
  const quoteText = $("#quote-text");
  const quoteName = $("#quote-name");
  const quoteLocation = $("#quote-location");
  const quoteAvatar = $("#quote-avatar");
  const quoteCount = $("#quote-count");
  const quotePrev = $("#quote-prev");
  const quoteNext = $("#quote-next");
  const quotePause = $("#quote-pause");

  if (quotePanel && quoteText && quoteName && quoteLocation && quoteAvatar && quoteCount) {
    let quoteIndex = 0;
    let quoteSwapTimer = null;
    let autoplayTimer = null;
    let autoplayEnabled = !reduceMotion.matches;

    const updateQuoteCount = () => {
      const current = String(quoteIndex + 1).padStart(2, "0");
      const total = String(testimonials.length).padStart(2, "0");
      quoteCount.textContent = `${current} / ${total}`;
    };

    const applyQuote = (index) => {
      const testimonial = testimonials[index];
      quoteText.textContent = `“${testimonial.quote}”`;
      quoteName.textContent = testimonial.name;
      quoteLocation.textContent = testimonial.location;
      quoteAvatar.src = testimonial.avatar;
      quoteAvatar.alt = testimonial.alt;
      updateQuoteCount();
    };

    const renderQuote = (index, animate = true) => {
      quoteIndex = ((index % testimonials.length) + testimonials.length) % testimonials.length;
      window.clearTimeout(quoteSwapTimer);

      if (!animate || reduceMotion.matches) {
        applyQuote(quoteIndex);
        quotePanel.classList.remove("is-switching");
        return;
      }

      quotePanel.classList.add("is-switching");
      quoteSwapTimer = window.setTimeout(() => {
        applyQuote(quoteIndex);
        quotePanel.classList.remove("is-switching");
      }, 190);
    };

    const stopAutoplay = () => {
      if (autoplayTimer === null) return;
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (!autoplayEnabled || reduceMotion.matches) return;

      autoplayTimer = window.setInterval(() => {
        renderQuote(quoteIndex + 1);
      }, 7000);
    };

    const syncAutoplayButton = () => {
      if (!quotePause) return;

      quotePause.hidden = reduceMotion.matches;
      if (reduceMotion.matches) return;

      quotePause.innerHTML = autoplayEnabled
        ? `
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"></rect>
            <rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"></rect>
          </svg>
          <span>Pause</span>
        `
        : `
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 5.5c0-.8.9-1.3 1.5-.8l10 6.5c.6.4.6 1.2 0 1.6l-10 6.5c-.6.4-1.5 0-1.5-.8v-13Z" fill="currentColor"></path>
          </svg>
          <span>Play</span>
        `;

      quotePause.setAttribute(
        "aria-label",
        autoplayEnabled
          ? "Pause automatic testimonial rotation"
          : "Start automatic testimonial rotation"
      );
    };

    const goToQuote = (direction) => {
      renderQuote(quoteIndex + direction);
      startAutoplay();
    };

    quotePrev?.addEventListener("click", () => goToQuote(-1));
    quoteNext?.addEventListener("click", () => goToQuote(1));

    quotePause?.addEventListener("click", () => {
      autoplayEnabled = !autoplayEnabled;
      syncAutoplayButton();

      if (autoplayEnabled) {
        startAutoplay();
      } else {
        stopAutoplay();
      }
    });

    quotePanel.addEventListener("mouseenter", stopAutoplay);
    quotePanel.addEventListener("mouseleave", startAutoplay);

    quotePanel.addEventListener("focusin", stopAutoplay);
    quotePanel.addEventListener("focusout", (event) => {
      if (quotePanel.contains(event.relatedTarget)) return;
      startAutoplay();
    });

    updateQuoteCount();
    syncAutoplayButton();
    startAutoplay();
  }

  /* Newsletter -------------------------------------------------------- */
  const newsletterForm = $("#newsletter-form");
  const newsletterEmail = $("#newsletter-email");
  const newsletterMessage = $("#newsletter-message");

  if (newsletterForm && newsletterEmail && newsletterMessage) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const email = newsletterEmail.value.trim();
      const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

      newsletterMessage.classList.remove("is-success", "is-error");

      if (!looksValid) {
        newsletterMessage.textContent = "That email looks a little undercooked. Try again?";
        newsletterMessage.classList.add("is-error");
        newsletterEmail.focus();
        return;
      }

      newsletterMessage.textContent = "You're in. Keep an eye on your inbox for something tasty.";
      newsletterMessage.classList.add("is-success");
      newsletterForm.reset();
    });
  }
})();
