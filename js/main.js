(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById("site-header");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", onScrollHeader, { passive: true });
    onScrollHeader();
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Hero slideshow ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
  if (slides.length > 1) {
    var current = 0;
    var timer = null;

    function goTo(index) {
      slides[current].classList.remove("is-active");
      slides[current].setAttribute("aria-selected", "false");
      dots[current].classList.remove("is-active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      dots[current].classList.add("is-active");
      dots[current].setAttribute("aria-selected", "true");
    }

    function advance() {
      if (!reducedMotion) goTo(current + 1);
    }

    function start() {
      stop();
      timer = setInterval(advance, 6000);
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        goTo(i);
        start();
      });
    });

    start();
  } else {
    dots.forEach(function (d) { d.style.display = "none"; });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Animated counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll(".counter"));
  if (counters.length && "IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          counterObserver.unobserve(el);
          if (reducedMotion) {
            el.textContent = el.dataset.target;
            return;
          }
          var target = parseInt(el.dataset.target, 10);
          var duration = 1800;
          var startTime = null;

          function frame(now) {
            if (!startTime) startTime = now;
            var progress = Math.min((now - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target).toLocaleString("en-IN");
            if (progress < 1) requestAnimationFrame(frame);
            else el.textContent = target.toLocaleString("en-IN");
          }
          requestAnimationFrame(frame);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = parseInt(el.dataset.target, 10).toLocaleString("en-IN");
    });
  }

  /* ---------- Scrollspy for active nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
  var sections = [];
  var ids = ["home", "properties", "services", "stats", "testimonials", "inquiry"];
  ids.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) sections.push({ id: id, el: el });
  });

  var spyActive = "home";
  if (sections.length && "IntersectionObserver" in window) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            spyActive = entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.remove("active");
              link.classList.toggle("is-active", link.dataset.nav === spyActive);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spyObserver.observe(s.el); });
  }

  /* ---------- Inquiry form ---------- */
  var form = document.getElementById("inquiry-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#f-name");
      var phone = form.querySelector("#f-phone");
      var note = document.getElementById("form-note");
      var valid = true;

      [name, phone].forEach(function (field) {
        var error = field.parentElement.querySelector(".field-error");
        if (error) error.remove();
        field.removeAttribute("aria-invalid");

        var value = field.value.trim();
        var isBad = !value || (field === phone && !/^[0-9+\s-]{10,15}$/.test(value));
        if (isBad) {
          valid = false;
          field.setAttribute("aria-invalid", "true");
          var msg = document.createElement("p");
          msg.className = "field-error";
          msg.textContent = field === phone && value
            ? "Please enter a valid phone number."
            : "This field is required.";
          field.parentElement.appendChild(msg);
        }
      });

      if (!valid) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      if (note) {
        note.hidden = false;
        note.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      }
      form.reset();
    });
  }
})();
