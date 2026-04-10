let members = [];
let activeIndex = 0;
let autoSlide;
const AUTO_SLIDE_MS = 5000;
let transitionDirection = 1;

loadMembers()
  .then((data) => {
    members = data;
    render();
    startAutoSlide();
    updateCarouselInsets();
  })
  .catch(renderLoadError);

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

function renderLoadError() {
  const container = document.getElementById("carousel");
  const dots = document.getElementById("teamDots");

  if (container) {
    container.innerHTML = `
      <article class="team-member is-active">
        <div class="team-member-copy">
          <h3>Unable to load team data</h3>
          <p class="team-member-role">Open this page with data.js included or run it from a local server.</p>
        </div>
      </article>
    `;
  }

  if (dots) {
    dots.innerHTML = "";
  }
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function getRelativeOffset(index) {
  if (!members.length) return 0;

  let offset = index - activeIndex;
  const half = Math.floor(members.length / 2);

  if (offset > half) offset -= members.length;
  if (offset < -half) offset += members.length;

  return offset;
}

function getCardState(index) {
  const distance = Math.abs(getRelativeOffset(index));

  if (distance === 0) return "is-active";
  if (distance === 1) return "is-near";
  if (distance === 2) return "is-far";
  return "is-edge";
}

function getDisplayMembers() {
  const total = members.length;

  if (!total) return [];

  const leftCount = Math.floor(total / 2);
  const rightCount = total - leftCount - 1;
  const ordered = [];

  for (let offset = -leftCount; offset <= rightCount; offset += 1) {
    const index = (activeIndex + offset + total) % total;
    ordered.push({
      member: members[index],
      index,
    });
  }

  return ordered;
}

function render() {
  const container = document.getElementById("carousel");
  container.innerHTML = "";

  getDisplayMembers().forEach(({ member, index }) => {
    const offset = getRelativeOffset(index);
    const card = document.createElement("article");
    card.className = `team-member ${getCardState(index)}`;
    card.dataset.index = String(index);
    card.style.setProperty("--offset", String(offset));
    card.style.setProperty("--distance", String(Math.min(Math.abs(offset), 3)));
    card.style.setProperty("--enter-direction", String(transitionDirection));

    card.innerHTML = `
      <div class="team-member-avatar ${member.image ? "" : "no-image"}">
        ${
          member.image
            ? `<img src="${member.image}" alt="${member.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid'; this.parentElement.classList.add('no-image');"><span class="image-fallback">${getInitials(member.name)}</span>`
            : `<span class="image-fallback">${getInitials(member.name)}</span>`
        }
      </div>
      <div class="team-member-copy">
        <h3>${member.name}</h3>
        <p class="team-member-role">${member.role}</p>
      </div>
    `;

    card.addEventListener("click", () => {
      if (index === activeIndex) {
        window.location.href = `cv.html?id=${member.id}`;
        return;
      }

      setActiveIndex(index);
    });

    container.appendChild(card);
  });

  renderDots();

  requestAnimationFrame(() => {
    updateCarouselInsets();
    centerActiveCard();
  });
}

function renderDots() {
  const dots = document.getElementById("teamDots");

  if (!dots) return;

  dots.innerHTML = "";

  for (let memberIndex = 0; memberIndex < members.length; memberIndex += 1) {
    const dot = document.createElement("button");

    dot.type = "button";
    dot.className = `team-dot ${memberIndex === activeIndex ? "is-active" : ""}`;
    dot.setAttribute("aria-label", `Show ${members[memberIndex].name}`);
    dot.addEventListener("click", () => setActiveIndex(memberIndex));

    dots.appendChild(dot);
  }
}

function updateCarouselInsets() {
  const container = document.getElementById("carousel");
  const sampleCard =
    container?.querySelector(".team-member.is-active") ||
    container?.querySelector(".team-member");

  if (!container || !sampleCard) return;

  const sideInset = Math.max(
    120,
    Math.round(container.clientWidth / 2 - sampleCard.clientWidth / 2),
  );

  container.style.setProperty("--carousel-side-inset", `${sideInset}px`);
}

function centerActiveCard() {
  const container = document.getElementById("carousel");
  const activeCard = container?.querySelector(".is-active");

  if (!container || !activeCard) return;

  const targetLeft =
    activeCard.offsetLeft - container.clientWidth / 2 + activeCard.clientWidth / 2;

  container.scrollTo({
    left: Math.max(0, targetLeft),
    behavior: "smooth",
  });
}

function setActiveIndex(nextIndex) {
  if (!members.length) return;

  const normalizedIndex = (nextIndex + members.length) % members.length;
  const rawDelta = normalizedIndex - activeIndex;
  const wrappedDelta =
    Math.abs(rawDelta) > members.length / 2
      ? -Math.sign(rawDelta) * (members.length - Math.abs(rawDelta))
      : rawDelta;

  if (wrappedDelta !== 0) {
    transitionDirection = Math.sign(wrappedDelta);
  }

  activeIndex = normalizedIndex;
  render();
  restartAutoSlide();
}

function scrollCarousel(direction) {
  setActiveIndex(activeIndex + direction);
}

function startAutoSlide() {
  clearInterval(autoSlide);
  autoSlide = setInterval(() => {
    setActiveIndex(activeIndex + 1);
  }, AUTO_SLIDE_MS);
}

function restartAutoSlide() {
  startAutoSlide();
}

const stage = document.querySelector(".team-stage-row");

stage?.addEventListener("mouseenter", () => {
  clearInterval(autoSlide);
});

stage?.addEventListener("mouseleave", () => {
  startAutoSlide();
});

window.addEventListener("resize", () => {
  updateCarouselInsets();
  centerActiveCard();
});
