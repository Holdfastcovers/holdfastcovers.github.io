// Holdfast Covers: mobile nav, footer year, quote form (Web3Forms).
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  var form = document.getElementById("quote-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var tel = document.querySelector('a[href^="tel:"]');
  var mail = document.querySelector('a[href^="mailto:"]');
  var phone = tel ? tel.textContent.trim() : "";
  var email = mail ? mail.getAttribute("href").slice(7) : "";
  if (email.indexOf("TBD") !== -1) email = "";

  function show(msg) {
    if (!status) return;
    status.hidden = false;
    status.textContent = msg;
  }

  form.addEventListener("submit", function (ev) {
    var key = form.elements["access_key"].value;
    if (key.indexOf("REPLACE") === 0) {
      ev.preventDefault();
      show("Preview only: this form is not connected yet. On the live site it goes straight to Holdfast.");
      return;
    }
    if (!window.fetch) return; // older browser: normal form post
    ev.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Sending...";
    fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data.success) throw new Error(data.message || "failed");
        window.location.assign("/thanks/");
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = label;
        show("That did not send. Please call or text " + phone + (email ? " or email " + email : "") + " and we will take it from there.");
      });
  });
})();
