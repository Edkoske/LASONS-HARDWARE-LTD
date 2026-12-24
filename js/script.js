(() => {
  "use strict";

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const page = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) {
      link.classList.add("is-current");
      link.setAttribute("aria-current", "page");
    }
  });

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");
  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    };
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      navigation.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });
    navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeMenu();
    }, { passive: true });
  }

  const enquiryText = "Hello Lasons Hardware, I would like to enquire about your products and current prices.";
  document.querySelectorAll(".enquiry-button").forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.categoryName;
      const message = `Hello Lasons Hardware, I would like to enquire about ${category} and current prices.`;
      window.open(`https://wa.me/254717994026?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    });
  });

  const search = document.querySelector("#product-search");
  const cards = Array.from(document.querySelectorAll(".catalogue-card"));
  const filters = Array.from(document.querySelectorAll(".filter-chip"));
  const noResults = document.querySelector("#no-results");
  const searchStatus = document.querySelector("#search-status");
  let activeFilter = "all";

  function filterProducts() {
    if (!cards.length) return;
    const query = search ? search.value.trim().toLowerCase() : "";
    let visibleCount = 0;
    cards.forEach((card) => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = !query || `${card.dataset.search} ${card.textContent}`.toLowerCase().includes(query);
      const visible = matchesCategory && matchesSearch;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    if (noResults) noResults.hidden = visibleCount !== 0;
    if (searchStatus) {
      searchStatus.textContent = query || activeFilter !== "all"
        ? `${visibleCount} ${visibleCount === 1 ? "category" : "categories"} found`
        : "";
    }
  }

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filters.forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      filterProducts();
    });
  });
  if (search) search.addEventListener("input", filterProducts);

  const form = document.querySelector("#contact-form");
  if (form) {
    const fields = {
      name: { input: form.elements.namedItem("name"), error: document.querySelector("#name-error") },
      phone: { input: form.elements.namedItem("phone"), error: document.querySelector("#phone-error") },
      topic: { input: form.elements.namedItem("topic"), error: document.querySelector("#topic-error") },
      message: { input: form.elements.namedItem("message"), error: document.querySelector("#message-error") }
    };
    const status = document.querySelector("#form-status");

    const setError = (field, message) => {
      field.error.textContent = message;
      field.input.setAttribute("aria-invalid", message ? "true" : "false");
      if (message) field.input.setAttribute("aria-describedby", field.error.id);
      else field.input.removeAttribute("aria-describedby");
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;
      const name = fields.name.input.value.trim();
      const phone = fields.phone.input.value.trim();
      const topic = fields.topic.input.value.trim();
      const message = fields.message.input.value.trim();

      setError(fields.name, name.length < 2 ? "Please enter your name (at least 2 characters)." : "");
      setError(fields.topic, !topic ? "Please select a topic." : "");
      setError(fields.message, message.length < 10 ? "Please enter a message of at least 10 characters." : "");
      setError(fields.phone, phone && !/^[+()\d\s-]{7,20}$/.test(phone) ? "Please enter a valid phone number, or leave this blank." : "");

      Object.values(fields).forEach((field) => {
        if (field.error.textContent) valid = false;
      });
      if (!valid) {
        if (status) status.textContent = "Please check the highlighted fields and try again.";
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const fullMessage = `${enquiryText}\n\nName: ${name}\nPhone: ${phone || "Not provided"}\nEnquiry: ${topic}\nMessage: ${message}`;
      const whatsappUrl = `https://wa.me/254717994026?text=${encodeURIComponent(fullMessage)}`;
      const whatsappWindow = window.open(whatsappUrl, "_blank");
      if (whatsappWindow) whatsappWindow.opener = null;
      if (status) {
        status.textContent = whatsappWindow
          ? "Your message is ready in WhatsApp. Review it there and press send when you’re ready."
          : "Your details are valid, but the WhatsApp window was blocked. Please allow pop-ups or use the WhatsApp contact button.";
      }
    });

    Object.values(fields).forEach(({ input, error }) => {
      input.addEventListener("input", () => {
        if (error.textContent) {
          error.textContent = "";
          input.setAttribute("aria-invalid", "false");
          input.removeAttribute("aria-describedby");
        }
      });
      input.addEventListener("change", () => {
        if (error.textContent) {
          error.textContent = "";
          input.setAttribute("aria-invalid", "false");
          input.removeAttribute("aria-describedby");
        }
      });
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px 160px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle("is-visible", window.scrollY > 500);
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
})();
