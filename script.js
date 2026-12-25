
(function () {
  "use strict";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Marquee: duplicate the track content once for a seamless loop */
  var track = document.getElementById("marqueeTrack");
  if (track && !reducedMotion) track.innerHTML += track.innerHTML;

  /* Mobile menu */
  var menuBtn = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () { setMenu(!navLinks.classList.contains("open")); });
  navLinks.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* Scrollspy */
  var sections = ["about", "projects", "skills", "services", "education", "contact"];
  var linkById = {};
  navLinks.querySelectorAll("a").forEach(function (a) { linkById[a.getAttribute("href").slice(1)] = a; });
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
    sections.forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealer.observe(el); });
  }

  /* Résumé download */
  document.getElementById("resumeBtn").addEventListener("click", function () {
    var resume = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
      + "<title>Habibur Rohman Hayat — Résumé</title>"
      + "</head><body>"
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

  /* Contact form -> mailto */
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
    status.textContent = "Opening your email app…";
    window.location.href = "mailto:hrhayat2008@gmail.com"
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(body);
  });

  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
