(function () {
  var nav = document.getElementById("primary");
  var toggle = document.querySelector(".nav-toggle");
  var menus = document.querySelectorAll(".menu");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");

  function setOpen(menu, open) {
    var btn = menu.querySelector(":scope > button");
    var panel = menu.querySelector(".panel");
    if (!btn || !panel) return;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    panel.hidden = !open;
  }

  function closeMenus(except) {
    menus.forEach(function (menu) {
      if (menu !== except) setOpen(menu, false);
    });
  }

  function desktopHover() {
    return fine.matches && !window.matchMedia("(max-width: 880px)").matches;
  }

  var closeTimer = 0;

  menus.forEach(function (menu) {
    var btn = menu.querySelector(":scope > button");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (desktopHover()) {
        clearTimeout(closeTimer);
        closeMenus(menu);
        setOpen(menu, true);
        return;
      }
      var open = btn.getAttribute("aria-expanded") === "true";
      closeMenus(menu);
      setOpen(menu, !open);
    });
    menu.addEventListener("mouseenter", function () {
      if (!desktopHover()) return;
      clearTimeout(closeTimer);
      closeMenus(menu);
      setOpen(menu, true);
    });
    menu.addEventListener("mouseleave", function () {
      if (!desktopHover()) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () { setOpen(menu, false); }, 200);
    });
    btn.addEventListener("focus", function () {
      if (window.matchMedia("(max-width: 880px)").matches) return;
      closeMenus(menu);
      setOpen(menu, true);
    });
    menu.addEventListener("focusout", function (event) {
      if (!menu.contains(event.relatedTarget)) setOpen(menu, false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenus();
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".menu")) closeMenus();
  });

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      toggle.textContent = open ? "Menu" : "Close";
      nav.classList.toggle("is-open", !open);
      if (open) closeMenus();
    });
  }

  var form = document.getElementById("contact-form");
  if (!form) return;

  var configured = window.FABRIQ_FORM && window.FABRIQ_FORM.endpoint;
  if (configured) form.action = configured;

  // Pre-select topic from ?topic= query param (e.g. documents, books, training, setup, integrations)
  var params = new URLSearchParams(window.location.search);
  var topicParam = params.get("topic");
  var topicSelect = document.getElementById("topic");
  if (topicParam && topicSelect) {
    var topicMap = {
      training: "AI enablement and FinOps team training",
      documents: "Fabriq Documents — Hosted BYOK or setup",
      books: "Fabriq Books — Multi-entity setup or walkthrough",
      setup: "Deployment and setup (self-hosted or hosted BYOK)",
      integrations: "Custom integrations and finance workflows"
    };
    var desired = topicMap[topicParam];
    if (desired) {
      for (var i = 0; i < topicSelect.options.length; i++) {
        if (topicSelect.options[i].value === desired) {
          topicSelect.selectedIndex = i;
          break;
        }
      }
    }
  }

  function setError(field, message) {
    var slot = field.querySelector(".error");
    var input = field.querySelector("input, select, textarea");
    if (!slot || !input) return;
    if (message) {
      slot.textContent = message;
      input.setAttribute("aria-invalid", "true");
    } else {
      slot.textContent = "";
      input.removeAttribute("aria-invalid");
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var ok = true;
    form.querySelectorAll(".field").forEach(function (field) {
      var input = field.querySelector("input, select, textarea");
      if (!input || !input.required) {
        setError(field, "");
        return;
      }
      var missing = !input.value.trim();
      var badEmail = input.type === "email" && input.value && !input.checkValidity();
      if (missing) setError(field, input.tagName === "SELECT" ? "Choose one." : "Add this.");
      else if (badEmail) setError(field, "Use a work email we can reply to.");
      else setError(field, "");
      if (missing || badEmail) ok = false;
    });
    if (!ok) {
      var first = form.querySelector("[aria-invalid=true]");
      if (first) first.focus();
      return;
    }

    var gotcha = form.querySelector("[name=_gotcha]");
    if (gotcha && gotcha.value) {
      showDone();
      return;
    }

    var endpoint = form.getAttribute("action") || "";
    var sendError = document.getElementById("form-error");
    if (!endpoint || endpoint.indexOf("YOUR_FORM_ID") !== -1) {
      if (sendError) {
        sendError.hidden = false;
        sendError.focus();
      }
      return;
    }

    var subject = form.querySelector("[name=_subject]");
    if (subject && topicSelect && topicSelect.value) {
      subject.value = "Fabriq Labs — " + topicSelect.value;
    }

    var back = new URL(window.location.href);
    back.searchParams.set("sent", "1");
    var thanks = form.querySelector("[name=thanks]");
    if (thanks) thanks.value = back.toString();

    if (sendError) sendError.hidden = true;
    HTMLFormElement.prototype.submit.call(form);
  });

  function showDone() {
    form.hidden = true;
    var done = document.getElementById("form-done");
    if (done) {
      done.hidden = false;
      done.focus();
    }
  }

  if (params.get("sent") === "1") showDone();
})();
