const params = new URLSearchParams(window.location.search);
const id = params.get("id");

loadMembers()
  .then((data) => {
    const user = data.find((u) => u.id === id);
    renderCV(user);
  })
  .catch(() => {
    renderCV();
  });

function loadMembers() {
  if (Array.isArray(window.CV_DATA)) {
    return Promise.resolve(window.CV_DATA);
  }

  return fetch("data.json").then((res) => {
    if (!res.ok) {
      throw new Error(`Failed to load data.json: ${res.status}`);
    }

    return res.json();
  });
}

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function renderList(items = []) {
  return items.map((item) => `<li>${item}</li>`).join("");
}

function renderLink(href, label) {
  if (!href) {
    return `<span class="muted-link">${label} unavailable</span>`;
  }

  return `<a href="${href}" target="_blank" rel="noreferrer">${label}</a>`;
}

function renderBackButton(label = "Back to team") {
  return `<button class="back-btn" type="button" onclick="window.location.href='team.html'">&#8592; ${label}</button>`;
}

function renderCV(u) {
  const cv = document.getElementById("cv");

  if (!u) {
    cv.innerHTML = `
      <section class="empty-state cv-page-shell">
        <div class="cv-topbar">${renderBackButton()}</div>
        <div class="empty-state-card">
          <h1>Profile not found</h1>
          <p>The selected member could not be loaded from the local team data.</p>
        </div>
      </section>
    `;
    return;
  }

  cv.innerHTML = `
    <main class="cv-page-shell">
      <div class="cv-topbar">${renderBackButton()}</div>

      <div class="cv-container">
        <aside class="left">
          <div class="profile-card">
            <div class="avatar-frame ${u.image ? "" : "no-image"}">
              ${
                u.image
                  ? `<img src="${u.image}" class="avatar" alt="${u.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid'; this.parentElement.classList.add('no-image');"><span class="avatar-fallback">${getInitials(u.name)}</span>`
                  : `<span class="avatar-fallback">${getInitials(u.name)}</span>`
              }
            </div>

            <p class="eyebrow">Professional Profile</p>
            <h1>${u.name}</h1>
            <p class="role-badge">${u.role}</p>
            <p class="profile-summary">${u.about}</p>
          </div>

          <section class="panel">
            <h2>Contact</h2>
            <div class="contact-list">
              <p><span>Email</span><strong>${u.email || "Updating"}</strong></p>
              <p><span>Phone</span><strong>${u.phone || "Updating"}</strong></p>
              <p><span>Location</span><strong>${u.location || "Updating"}</strong></p>
            </div>
          </section>

          <section class="panel">
            <h2>Skills</h2>
            <div class="skill-list">
              ${(u.skills || [])
                .map(
                  (s) => `
                <div class="skill">
                  <div class="skill-top">
                    <span>${s.name}</span>
                    <strong>${s.level}%</strong>
                  </div>
                  <div class="bar">
                    <div style="width:${Math.max(0, Math.min(Number(s.level) || 0, 100))}%"></div>
                  </div>
                </div>
              `,
                )
                .join("")}
            </div>
          </section>

          <section class="panel">
            <h2>Links</h2>
            <div class="link-list">
              ${renderLink(u.links?.github, "GitHub")}
              ${renderLink(u.links?.linkedin, "LinkedIn")}
            </div>
          </section>
        </aside>

        <main class="right">
          <section class="panel">
            <h2>Experience</h2>
            ${(u.experience || [])
              .map(
                (e) => `
              <article class="item">
                <div class="item-heading">
                  <div>
                    <h3>${e.title}</h3>
                    <p>${e.company}</p>
                  </div>
                  <span class="time-pill">${e.time}</span>
                </div>
                <ul>
                  ${renderList(e.details || [])}
                </ul>
              </article>
            `,
              )
              .join("")}
          </section>

          <section class="panel">
            <h2>Education</h2>
            ${(u.education || [])
              .map(
                (ed) => `
              <article class="item compact">
                <div class="item-heading">
                  <div>
                    <h3>${ed.degree}</h3>
                    <p>${ed.school}</p>
                  </div>
                  <span class="time-pill">${ed.time}</span>
                </div>
              </article>
            `,
              )
              .join("")}
          </section>

          <section class="panel">
            <h2>Projects</h2>
            ${(u.projects || [])
              .map(
                (p) => `
              <article class="item compact">
                <div class="item-heading simple">
                  <h3>${p.name}</h3>
                </div>
                <p>${p.desc}</p>
              </article>
            `,
              )
              .join("")}
          </section>

          <section class="panel">
            <h2>Certifications</h2>
            <div class="chip-list">
              ${(u.certifications || [])
                .map((cert) => `<span class="chip">${cert}</span>`)
                .join("")}
            </div>
          </section>
        </main>
      </div>
    </main>
  `;
}
