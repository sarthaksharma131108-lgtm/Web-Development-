document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation toggle
  const toggle = document.getElementById("navToggle"), nav = document.getElementById("mainNav");
  if (toggle) toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  // ---------- Home: featured events + counters ----------
  const featured = document.getElementById("featuredGrid");
  if (featured) {
    featured.innerHTML = EVENTS.slice(0, 3).map(cardHTML).join("");
    document.getElementById("statEvents").textContent = EVENTS.length;
    document.getElementById("statRegs").textContent = getRegistrations().length;
  }

  // ---------- Events: search + category filter ----------
  const grid = document.getElementById("eventGrid");
  if (grid) {
    const search = document.getElementById("searchBox"), cats = document.getElementById("categoryBar"),
          count = document.getElementById("resultCount"), sort = document.getElementById("sortSelect");
    let category = "All";
    cats.innerHTML = ["All", ...new Set(EVENTS.map(e => e.category))]
      .map(c => `<button class="chip${c === "All" ? " active" : ""}" data-cat="${c}">${c}</button>`).join("");
    function render() {
      const q = search.value.trim().toLowerCase();
      let list = EVENTS.filter(e =>
        (category === "All" || e.category === category) &&
        (e.title + " " + e.venue + " " + e.category + " " + e.organizer).toLowerCase().includes(q));
      list.sort((a, b) => sort.value === "title" ? a.title.localeCompare(b.title) : a.date.localeCompare(b.date));
      grid.innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">No events match your search. Try another keyword or category.</p>`;
      count.textContent = `${list.length} event${list.length === 1 ? "" : "s"} found`;
    }
    cats.addEventListener("click", e => {
      if (!e.target.matches(".chip")) return;
      category = e.target.dataset.cat;
      cats.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === e.target));
      render();
    });
    search.addEventListener("input", render);
    sort.addEventListener("change", render);
    render();
  }

  // ---------- Event details ----------
  const detail = document.getElementById("eventDetail");
  if (detail) {
    const ev = EVENTS.find(e => e.id === Number(new URLSearchParams(location.search).get("id")));
    if (!ev) { detail.innerHTML = `<p class="empty">Event not found. <a href="events.html">Back to events</a></p>`; }
    else {
      document.title = ev.title + " – Campus Event Hub";
      const left = seatsLeft(ev);
      detail.innerHTML = `<span class="badge">${ev.category}</span><h1>${escapeHTML(ev.title)}</h1>
        <ul class="facts"><li><strong>Date:</strong> ${formatDate(ev.date)}</li><li><strong>Time:</strong> ${ev.time}</li>
        <li><strong>Venue:</strong> ${escapeHTML(ev.venue)}</li><li><strong>Organizer:</strong> ${escapeHTML(ev.organizer)}</li>
        <li><strong>Seats left:</strong> ${left} of ${ev.seats}</li></ul>
        <p>${escapeHTML(ev.description)}</p>
        ${left > 0 ? `<a class="btn" href="registration.html?id=${ev.id}">Register Now</a>` : `<p class="error-text">This event is full.</p>`}
        <a class="btn btn-outline" href="events.html">← All events</a>`;
    }
  }

  // ---------- Registration form ----------
  const form = document.getElementById("registrationForm");
  if (form) {
    const sel = document.getElementById("eventSelect");
    sel.innerHTML = `<option value="">-- Select an event --</option>` + EVENTS.map(e => `<option value="${e.id}">${escapeHTML(e.title)} (${formatDate(e.date)})</option>`).join("");
    const pre = new URLSearchParams(location.search).get("id"); if (pre) sel.value = pre;

    const rules = {
      name:   v => /^[A-Za-z][A-Za-z .'-]{2,}$/.test(v) || "Enter your full name (letters only, min 3 characters).",
      enroll: v => /^[A-Za-z0-9]{6,15}$/.test(v) || "Enrollment number must be 6–15 letters/digits.",
      email:  v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address, e.g. name@example.com.",
      phone:  v => /^[6-9]\d{9}$/.test(v) || "Enter a valid 10-digit mobile number.",
      eventSelect: v => v !== "" || "Please select an event.",
      terms:  (v, el) => el.checked || "You must accept the terms to register."
    };
    function check(el) {
      const r = rules[el.id](el.value.trim(), el), err = document.getElementById(el.id + "Err");
      const ok = r === true; err.textContent = ok ? "" : r;
      el.classList.toggle("invalid", !ok); el.setAttribute("aria-invalid", !ok); return ok;
    }
    const fields = Object.keys(rules).map(id => document.getElementById(id));
    fields.forEach(el => el.addEventListener("blur", () => check(el)));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const allOk = fields.map(check).every(Boolean);   // run every check so all errors show
      if (!allOk) { toast("Please fix the highlighted fields.", "err"); fields.find(f => f.classList.contains("invalid")).focus(); return; }
      const regs = getRegistrations(), eventId = Number(sel.value), ev = EVENTS.find(x => x.id === eventId);
      const email = document.getElementById("email").value.trim().toLowerCase();
      if (regs.some(r => r.eventId === eventId && r.email === email)) { toast("This email is already registered for the event.", "err"); return; }
      if (seatsLeft(ev) <= 0) { toast("Sorry, this event is full.", "err"); return; }
      regs.push({ eventId, name: document.getElementById("name").value.trim(), enroll: document.getElementById("enroll").value.trim().toUpperCase(), email, phone: document.getElementById("phone").value.trim(), time: new Date().toISOString() });
      localStorage.setItem("registrations", JSON.stringify(regs));
      form.reset(); fields.forEach(f => f.classList.remove("invalid"));
      document.getElementById("successBox").hidden = false;
      document.getElementById("successMsg").textContent = `You are registered for “${ev.title}” on ${formatDate(ev.date)}. (Demo record saved in this browser only.)`;
      toast("Registration successful!", "ok"); renderRegs();
    });
    function renderRegs() {
      const box = document.getElementById("myRegs"), regs = getRegistrations();
      box.innerHTML = regs.length ? regs.map((r, i) => { const ev = EVENTS.find(x => x.id === r.eventId);
        return `<li><span><strong>${escapeHTML(r.name)}</strong> – ${escapeHTML(ev.title)}</span><button class="link-btn" data-i="${i}">Cancel</button></li>`; }).join("") : `<li class="empty">No registrations yet.</li>`;
    }
    document.getElementById("myRegs").addEventListener("click", e => {
      if (!e.target.matches("[data-i]")) return;
      const regs = getRegistrations(); regs.splice(Number(e.target.dataset.i), 1);
      localStorage.setItem("registrations", JSON.stringify(regs)); renderRegs(); toast("Registration cancelled.", "ok");
    });
    renderRegs();
  }

  // ---------- Contact form ----------
  const cf = document.getElementById("contactForm");
  if (cf) cf.addEventListener("submit", e => {
    e.preventDefault();
    const em = document.getElementById("cEmail"), msg = document.getElementById("cMsg"), err = document.getElementById("cErr");
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim());
    if (!okEmail || msg.value.trim().length < 10) { err.textContent = !okEmail ? "Enter a valid email." : "Message must be at least 10 characters."; return; }
    err.textContent = ""; cf.reset(); toast("Thanks! Your message was recorded (demo only).", "ok");
  });
});
