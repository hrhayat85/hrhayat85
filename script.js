
  /* Apply the saved theme before first paint to avoid a flash. */
  (function () {
    try {
      var saved = localStorage.getItem("hrhayat-theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.setAttribute("data-theme", saved);
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
        document.documentElement.setAttribute("data-theme", "light");
      }
    } catch (e) { /* storage unavailable — keep the dark default */ }
  })();


(function () {
  "use strict";

  /* ---- Theme toggle (persisted) ---- */
  var root = document.documentElement;
  var themeBtn = document.getElementById("themeToggle");
  function syncThemeBtn() {
    var isLight = root.getAttribute("data-theme") === "light";
    themeBtn.setAttribute("aria-pressed", isLight ? "true" : "false");
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  }
  syncThemeBtn();
  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("hrhayat-theme", next); } catch (e) {}
    syncThemeBtn();
  });

  /* ---- Mobile menu ---- */
  var menuBtn = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () {
    setMenu(!navLinks.classList.contains("open"));
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---- Résumé download (print-ready HTML file) ---- */
  document.getElementById("resumeBtn").addEventListener("click", function () {
    var resume = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
      + "<title>Habibur Rohman Hayat — Résumé</title>"
      + "<style>body{font-family:Georgia,serif;color:#14202e;max-width:760px;margin:40px auto;padding:0 24px;line-height:1.55}"
      + "h1{margin:0;font-size:30px}h2{font-size:17px;text-transform:uppercase;letter-spacing:.08em;border-bottom:2px solid #00879b;padding-bottom:5px;margin:28px 0 12px}"
      + ".role{color:#00879b;font-weight:bold;font-size:18px;margin:4px 0}.meta{color:#43566e}ul{margin:6px 0;padding-left:20px}"
      + "@media print{body{margin:0}}</style></head><body>"
      + "<h1>Habibur Rohman Hayat</h1>"
      + "<p class=\"role\">Aspiring Full-Stack &amp; AI Developer</p>"
      + "<p class=\"meta\">Sarishabari, Jamalpur, Bangladesh · hrhayat2008@gmail.com · +880 1922-422507<br>"
      + "github.com/hrhayat85 · youtube.com/@hrhayat85 · hrhayat.top</p>"
      + "<p>Student &amp; creator and self-taught tech enthusiast building web apps and AI automation tools, "
      + "and learning Linux systems hands-on through a home lab. Open to internships &amp; freelance projects.</p>"
      + "<h2>Projects</h2><ul>"
      + "<li><strong>Personal AI Assistant (JARVIS) v1.0</strong> — Python / AI automation assistant for everyday tasks and smart workflows.</li>"
      + "<li><strong>Cloud Storage (NAS)</strong> — self-hosted private cloud storage on own hardware (Linux, networking).</li>"
      + "<li><strong>Home Lab</strong> — mini-PC home server for Linux administration, SSH &amp; security, and internal services.</li></ul>"
      + "<h2>Skills</h2><ul>"
      + "<li><strong>Full-Stack Web Dev:</strong> Web Development, HTML, CSS, JavaScript, FastAPI</li>"
      + "<li><strong>AI &amp; Automation:</strong> Python, AI Automation, prompt flows, process automation</li>"
      + "<li><strong>SysAdmin &amp; Systems:</strong> Linux Administration, Networking, Windows &amp; PowerShell, SSH &amp; security</li></ul>"
      + "<h2>Services</h2><ul><li>Website Development — responsive portfolio/business websites</li>"
      + "<li>AI Automation — Python bots, prompt flows, process automation</li>"
      + "<li>Server &amp; Linux Setup — server setup, SSH, security basics</li></ul>"
      + "<h2>Education</h2><ul>"
      + "<li><strong>Higher Secondary Certificate (HSC)</strong>, 2025–2027 (expected) — Sarishabari Govt. College (ongoing)</li>"
      + "<li><strong>Secondary School Certificate (SSC)</strong>, 2025 — Sarishabari R.D.M Model Pilot High School (completed)</li></ul>"
      + "<p><em>Never Give Up. Every Expert Was Once a Beginner.</em></p>"
      + "</body></html>";
    var blob = new Blob([resume], { type: "text/html" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Habibur-Rohman-Hayat-Resume.html";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });

  /* ---- Scrollspy ---- */
  var sections = ["about", "projects", "skills", "services", "education", "contact"];
  var linkById = {};
  navLinks.querySelectorAll("a").forEach(function (a) {
    linkById[a.getAttribute("href").slice(1)] = a;
  });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          sections.forEach(function (id) {
            if (linkById[id]) linkById[id].classList.toggle("active", id === entry.target.id);
          });
        }
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Contact form → mailto ---- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("cf-name").value.trim();
    var email = document.getElementById("cf-email").value.trim();
    var subject = document.getElementById("cf-subject").value.trim() || "Message from hrhayat.top";
    var message = document.getElementById("cf-message").value.trim();
    if (!name || !email || !message) {
      status.textContent = "Please fill in your name, email, and message.";
      return;
    }
    var body = message + "\n\n— " + name + "\n" + email;
    var url = "mailto:hrhayat2008@gmail.com"
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(body);
    status.textContent = "Opening your email app…";
    window.location.href = url;
  });

  /* ---- Footer year ---- */
  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
