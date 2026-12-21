"use strict";

const film = document.body.classList.contains("film");
const doodle = document.body.classList.contains("doodle");
const cinema = document.body.classList.contains("cinema");
const personalized = film || doodle || cinema;
const invitation = personalized
  ? { first: "Sampriti", second: "Agniva", city: "Jorhat", dates: "10–12 February 2027" }
  : { first: "Anika", second: "Neel", city: "Kolkata", dates: "26–28 November 2027" };
const couple = `${invitation.first} & ${invitation.second}`;
const placeAndYear = `${invitation.city} / 2027`;
const royalPark = "Royal Park, Jorhat";

const albumStory = [
  {
    id: "opening", name: couple, bengali: "শুভ বিবাহ", tag: "The invitation",
    note: "Together with our families, we invite you to celebrate our wedding.",
    alt: "An illuminated crimson and gold arch with an alpana pattern on the floor",
    caption: "The entrance", detail: "The alpana",
  },
  {
    id: "story", name: "Our story", bengali: "আমাদের গল্প", tag: "A little about us",
    note: "It started with one long conversation over cha. Anika still orders the extra mishti; Neel still never turns down a dance.",
    alt: "Two cups of tea, wedding rings, and a handwritten card in warm window light",
    caption: "Story illustration · Replace with your couple photos", detail: "Letters and cha",
  },
  {
    id: "sangeet", name: "Sangeet", bengali: "সঙ্গীত", tag: "Friday 26 November · 7:00 PM",
    note: "The first night is for music, family performances, and getting everyone onto the dance floor.",
    alt: "A dance floor under violet spotlights and strings of warm bulbs",
    caption: "The dance floor", detail: "Under the lights",
  },
  {
    id: "haldi", name: "Haldi", bengali: "গায়ে হলুদ", tag: "Saturday 27 November · 10:00 AM",
    note: "A sunny morning with marigolds, turmeric, and the people who make us laugh the most.",
    alt: "A brass bowl of turmeric beneath hanging garlands of orange marigolds",
    caption: "Marigold and turmeric", detail: "Brass and turmeric",
  },
  {
    id: "biye", name: "Biye", bengali: "বিয়ে", tag: "Saturday 27 November · 7:00 PM",
    note: "Join us for the wedding ceremony, followed by dinner with both families.",
    alt: "A white topor framed by layers of burgundy silk and ceremonial lamps",
    caption: "Silk, lamplight, and a topor", detail: "Silk and lamplight",
  },
  {
    id: "bashi-biye", name: "Bashi Biye", bengali: "বাসি বিয়ে", tag: "Sunday 28 November · 10:30 AM",
    note: "One more gathering with family. The final invitation will share the details of our Bashi Biye.",
    alt: "Jasmine and brass dishes in a room lit by pale green morning light",
    caption: "A quiet family morning", detail: "Morning jasmine",
  },
];

const filmChapters = {
  story: {
    tag: "Meet the couple",
    note: "A quiet moment for the two of us, before three days of celebrating with all of you.",
    alt: "The couple smiling at each other under a leafy tree",
    caption: couple,
    portrait: { src: "media/couple-portrait.webp", width: 800, height: 1200 },
    backdrop: { src: "media/story-detail.webp", width: 1680, height: 1120 },
  },
  sangeet: {
    name: "Sangeet Night", owner: `${invitation.first}’s`, tag: "Wednesday, 10 February 2027",
    note: "Join us with thumkas!",
    schedule: { Time: "7 PM onwards", Venue: "Terrace at Home", Attire: "Dancing attires", Afterward: "Dinner" },
  },
  haldi: {
    owner: `${invitation.first}’s`, tag: "Thursday, 11 February 2027",
    note: "Join us for a morning of turmeric and marigolds.",
    schedule: { Time: "11 AM", Venue: royalPark, Attire: "Shades of pink", Afterward: "Lunch" },
  },
  biye: {
    heading: "The Day", tag: "Thursday, 11 February 2027",
    note: "Join us for our Bengali wedding ceremony.",
    schedule: { Time: "6 PM onwards", Venue: royalPark, Afterward: "Dinner" },
  },
  "bashi-biye": {
    tag: "Friday, 12 February 2027",
    note: "Join us the next morning for Bashi Biye.",
    schedule: { Time: "8 AM onwards", Venue: royalPark },
  },
};

const story = personalized ? albumStory.map((scene) => ({ ...scene, ...filmChapters[scene.id] })) : albumStory;
const root = document.documentElement;
const stage = document.querySelector(".stage");
const chapterList = document.querySelector(".chapters");
const chapterNav = document.querySelector(".chapter-nav");
const reply = document.querySelector("#rsvp");
const toggle = document.querySelector(".motion-switch");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

const image = ({ id }) => `scenes.svg#${id}`;
const picture = (scene, { src = image(scene), width = 1200, height = 760, alt = "" } = {}) =>
  `<img src="${src}" alt="${alt}" width="${width}" height="${height}">`;
const sceneName = ({ name, owner }) => owner ? `${owner} ${name}` : name;
const number = (index) => String(index + 1).padStart(2, "0");
const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => value * value * (3 - 2 * value);

function renderChapters() {
  chapterList.innerHTML = story.map((scene, index) => {
    const opening = index === 0;
    const next = index + 1 < story.length ? story[index + 1].id : "rsvp";
    return `<section class="chapter" id="${scene.id}" aria-labelledby="title-${scene.id}">
      <div class="chapter-copy">
        <p class="chapter-index">${film ? "Scene" : "Spread"} ${number(index)} <span></span> ${opening ? placeAndYear : scene.tag}</p>
        <p class="bangla" lang="bn">${scene.bengali}</p>
        ${opening
          ? `<h1 id="title-${scene.id}"><span>${invitation.first}</span> <i>&amp;</i> <span>${invitation.second}</span></h1>`
          : `<h2 id="title-${scene.id}">${scene.owner ? `<span class="event-owner">${scene.owner} </span>` : ""}${scene.heading ?? scene.name}</h2>`}
        <p class="chapter-note">${scene.note}</p>
        ${opening ? `<p class="sample-date">${invitation.dates} · ${invitation.city}</p>` : ""}
        ${scene.schedule ? `<dl class="event-details">${Object.entries(scene.schedule).map(([label, value]) =>
          `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>` : ""}
        <div class="chapter-actions">
          <a class="${opening ? "chip " : ""}next-scene" href="#${next}">
            ${opening ? (film ? "Begin the film" : "Open the album") : (next === "rsvp" ? "To the RSVP" : (film ? "Next scene" : "Turn the page"))} <span aria-hidden="true">↓</span>
          </a>
          ${opening ? '<span class="scroll-hint">Or scroll to play</span>' : ""}
        </div>
      </div>
      ${opening ? "" : `<figure class="chapter-print">
        ${picture(scene, { ...scene.portrait, alt: scene.alt })}
        <figcaption><span>${number(index)} /</span> ${scene.caption}</figcaption>
      </figure>`}
    </section>`;
  }).join("");

  chapterNav.innerHTML = story.map((scene, index) => `<a href="#${scene.id}" aria-label="${sceneName(scene)}">
    <span>${number(index)}</span><span class="nav-label">${sceneName(scene)}</span>
  </a>`).join("");
}

function renderReply() {
  const events = story.slice(2);
  const eventLabel = (event) => personalized && event.heading ? `${event.name} · ${event.heading}` : sceneName(event);
  reply.innerHTML = `<div class="reply-inner">
    <div class="letter-copy">
      ${cinema ? '<p class="eyebrow"><span>03</span> RSVP</p>' : `<p class="chapter-index">${doodle ? "The guestbook" : "The reply"} <span></span> ${placeAndYear}</p>`}
      <p class="bangla" lang="bn">${doodle || cinema ? "আপনার উত্তর" : "আমন্ত্রণ"}</p>
      <h2 id="reply-title">Will you<br><i>join us?</i></h2>
      <p class="chapter-note">${personalized
        ? "One reply per guest. Tell us who’s coming, then answer for each celebration."
        : "Choose an answer for each celebration. This is a sample, so nothing is sent or saved."}</p>
      ${cinema ? `<p class="reply-signature"><img src="media/wedding-crest.svg" alt="" width="54" height="54"><span>With love,<br><i>${couple}</i></span></p>` : ""}
    </div>
    <form class="letter"${personalized ? ' method="post" autocomplete="off" aria-describedby="preview-notice"' : ""}>
      ${personalized ? `<p class="preview-notice" id="preview-notice"><strong>Preview only.</strong> Use sample details. Nothing is sent or saved.</p>
      <fieldset class="guest-details">
        <legend>Your details</legend>
        <label class="guest-field">Full name
          <input name="guest-name" type="text" required maxlength="100" pattern=".*\\S.*" title="Enter your full name">
        </label>
        <label class="guest-field">Email <span class="field-optional">(optional)</span>
          <input name="guest-email" type="email" inputmode="email" maxlength="254">
        </label>
      </fieldset>` : ""}
      ${events.map((event) => `<fieldset>
        <legend>${eventLabel(event)}</legend>
        <label><input type="radio" name="${event.id}" value="yes" required> Attending</label>
        <label><input type="radio" name="${event.id}" value="no"> Can’t attend</label>
      </fieldset>`).join("")}
      <button class="chip" type="submit">${personalized ? "Preview my RSVP" : "Preview reply"} <span aria-hidden="true">↗</span></button>
      <p class="receipt" role="status"></p>
    </form>
  </div>`;
  const form = reply.querySelector("form");
  const receipt = reply.querySelector(".receipt");
  form.addEventListener("input", () => { receipt.textContent = ""; });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = new FormData(form);
    const attending = events.filter(({ id }) => answers.get(id) === "yes").map(eventLabel);
    const declining = events.filter(({ id }) => answers.get(id) === "no").map(eventLabel);
    const heading = personalized ? `Preview for ${answers.get("guest-name").trim()}. Not sent or saved.` : "Preview only.";
    receipt.textContent = `${heading} Attending: ${attending.join(", ") || "none"}. Can’t attend: ${declining.join(", ") || "none"}.`;
  });
}

function createCamera() {
  // Each shot has its own blocking: x/y (%) and depth (px), then pitch/yaw/roll (deg) and zoom.
  const rigs = {
    opening: [[2, 8, -20, 10, -8, -3, 1.08], [0, 0, 50, 1, 0, 0, 1.31], [-7, -9, 125, -5, 6, 2, 1.61]],
    story: [[-5, -12, 72, -10, -7, -6, 1.51], [-2, -3, 26, -4, -2, -2, 1.27], [1, 2, -28, 4, 0, 1, 1.09]],
    sangeet: [[8, 1, 12, -3, -13, -6, 1.21], [0, -4, 40, 2, 1, 1, 1.17], [-8, 1, 23, -2, 13, 6, 1.25]],
    haldi: [[3, -3, 6, 11, -8, -3, 1.12], [-2, -12, 65, 1, 3, 1, 1.35], [-9, -18, 106, -10, 9, 2, 1.5]],
    biye: [[-5, 11, 42, -8, 10, 4, 1.35], [-2, 0, 49, 8, 2, 0, 1.26], [1, -3, 18, 1, -5, -2, 1.14]],
    "bashi-biye": [[-5, -14, 92, -9, 6, -3, 1.51], [-3, -5, 41, -4, 1, -1, 1.25], [0, 2, -23, 0, 0, 0, 1.06]],
  };
  const nearScenes = new Set(["opening", "sangeet", "haldi"]);
  const compact = matchMedia("(max-width: 760px)");
  stage.innerHTML = `${story.map((scene, index) => `<div class="shot${index === 0 ? " is-visible" : ""}" data-shot="${scene.id}">
    <div class="shot-surface">${picture(scene, scene.backdrop)}</div>
    ${nearScenes.has(scene.id) ? `<img class="shot-near" src="camera-layers.svg#${scene.id}" alt="" width="1200" height="760">` : ""}
  </div>`).join("")}
    <div class="film-silk" hidden></div>
    <div class="film-grade"></div>
    <svg class="film-thread" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" fill="none">
      <path d="M-50 677C312 790 510 773 774 620S1167 431 1085 256 785 200 886 342s299 8 389-146" pathLength="1"/>
    </svg>
    <div class="film-corners"></div>`;
  const shots = [...stage.querySelectorAll(".shot")].map((element) => ({
    element,
    surface: element.querySelector(".shot-surface"),
    near: element.querySelector(".shot-near"),
    waypoints: rigs[element.dataset.shot],
  }));
  const silk = stage.querySelector(".film-silk");

  function frameShot(shot, progress, moving) {
    if (!moving) {
      shot.surface.style.transform = "";
      if (shot.near) shot.near.style.transform = "";
      return;
    }

    const position = progress * (shot.waypoints.length - 1);
    const segment = Math.min(Math.floor(position), shot.waypoints.length - 2);
    const blend = ease(position - segment);
    const [x, y, depth, pitch, yaw, roll, zoom] = shot.waypoints[segment].map((start, i) =>
      start + (shot.waypoints[segment + 1][i] - start) * blend);
    const range = compact.matches ? .63 : 1;
    shot.surface.style.transform = `translate3d(${x * range}%, ${y * range}%, ${depth * range}px) rotateX(${pitch * range}deg) rotateY(${yaw * range}deg) rotateZ(${roll * range}deg) scale(${1 + (zoom - 1) * range})`;
    if (shot.near) {
      shot.near.style.transform = `translate3d(${x * range * 1.7}%, ${y * range * 1.5}%, ${35 + depth * range * .72}px) rotateZ(${roll * range * 1.2}deg) scale(${1 + (zoom - 1) * range * 1.24})`;
    }
  }

  return (index, fraction, turn, motion) => {
    const incoming = index + 1;
    for (const [current, shot] of shots.entries()) {
      const foreground = current === incoming && turn > 0;
      const visible = current === index || foreground;
      shot.element.classList.toggle("is-visible", visible);
      if (!visible) continue;
      shot.element.style.zIndex = foreground ? 2 : 1;
      shot.element.style.opacity = foreground ? turn : 1;
      frameShot(shot, foreground ? 0 : fraction, motion);
    }

    const silkCut = motion && story[incoming]?.id === "biye" && turn > 0 && turn < 1;
    silk.hidden = !silkCut;
    if (silkCut) {
      silk.style.transform = `translate3d(${(1 - turn * 2) * 139}%, 0, 0) skewX(-11deg)`;
      silk.style.opacity = Math.sin(Math.PI * turn) * .86;
    }
    stage.style.setProperty("--thread", motion ? .21 + (index + fraction) / story.length * .79 : 1);
  };
}

function createBook() {
  const page = (side) => `<div class="page ${side}">
    <p class="page-number"></p>
    <figure class="page-image"><img src="${image(story[0])}" alt="" width="1200" height="760"></figure>
    <div class="page-caption"><span class="bangla" lang="bn"></span><strong></strong></div>
  </div>`;
  stage.innerHTML = `<div class="book-wrap">
    <div class="book-shadow"></div>
    <div class="book">
      ${page("page-left")}
      ${page("page-right")}
      <div class="leaf">${page("page-front")}${page("page-back")}</div>
      <div class="book-binding"></div>
    </div>
    <p class="book-label"><span>THE ANIKA &amp; NEEL ALBUM</span><span data-spread></span></p>
  </div>`;
  const pages = ["left", "right", "front", "back"].map((side) => stage.querySelector(`.page-${side}`));
  const leaf = stage.querySelector(".leaf");
  const spread = stage.querySelector("[data-spread]");
  let previous = -1;

  function setPage(page, index) {
    const scene = story[index];
    const detail = page.matches(".page-left, .page-back");
    page.dataset.cover = String(index === 0);
    page.querySelector("img").src = image(scene);
    page.querySelector(".page-number").textContent = `${detail ? "Detail" : "Plate"} / ${number(index)}`;
    page.querySelector(".bangla").textContent = detail ? "" : scene.bengali;
    page.querySelector("strong").textContent = detail ? scene.detail : scene.name;
  }

  return (index, fraction, turn, motion) => {
    if (previous !== index) {
      const next = Math.min(index + 1, story.length - 1);
      [index, next, index, next].forEach((value, slot) => setPage(pages[slot], value));
      spread.textContent = `SPREAD ${number(index)} / ${number(story.length - 1)}`;
      previous = index;
    }
    leaf.style.transform = `rotateY(${-180 * turn}deg)`;
    leaf.style.setProperty("--paper-shade", Math.sin(turn * Math.PI) * .27);
    stage.style.setProperty("--print-lift", `${motion ? Math.sin(fraction * Math.PI) * -10 : 0}px`);
  };
}

function setupMotion(onChange, beforeChange) {
  let override = false;
  let moving;

  function setMotion(value, manual = false) {
    if (moving !== undefined) beforeChange?.();
    moving = value;
    root.dataset.motion = moving ? "on" : "off";
    toggle.textContent = moving ? "Motion on" : "Motion off";
    toggle.setAttribute("aria-pressed", String(moving));
    onChange(moving, manual);
  }

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    override = true;
    setMotion(!moving, true);
  });
  reduced.addEventListener("change", (event) => {
    if (!override) setMotion(!event.matches);
  });
  setMotion(!reduced.matches);
}

function runMotionStudy() {
  const renderStage = film ? createCamera() : createBook();
  const chapters = [...chapterList.children];
  const links = [...chapterNav.children];
  let moving = false;
  let frame = 0;
  let active = -1;

  function paint() {
    frame = 0;
    const height = innerHeight;
    const line = !film && innerWidth <= 760
      ? stage.offsetHeight + 90
      : Math.min(film ? height * .16 : height * .28, film ? 110 : 220);
    const tops = chapters.map((chapter) => chapter.getBoundingClientRect().top);
    const replyTop = reply.getBoundingClientRect().top;
    let index = 0;
    while (index < tops.length - 1 && tops[index + 1] <= line) index++;
    const distance = (tops[index + 1] ?? replyTop) - tops[index];
    const fraction = clamp((line - tops[index]) / Math.max(distance, 1));
    const cutAt = film ? .54 : .25;
    const turn = index < story.length - 1 && moving ? ease(clamp((fraction - cutAt) / (1 - cutAt))) : 0;
    const current = turn > .52 ? index + 1 : index;

    renderStage(index, fraction, turn, moving);
    for (const [i, chapter] of chapters.entries()) {
      const drift = Math.max(-1, Math.min(1, (tops[i] - line) / height));
      chapter.style.setProperty("--drift", `${drift * 54}px`);
      chapter.style.setProperty("--pitch", `${drift * -5}deg`);
    }
    reply.style.setProperty("--letter-angle", `${clamp((replyTop - height * .22) / (height * .59)) * 29}deg`);
    if (active !== current) {
      links.forEach((link, i) => {
        if (i === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      active = current;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  setupMotion((value) => {
    moving = value;
    schedule();
  });
}

renderReply();
if (!doodle && !cinema) {
  renderChapters();
  runMotionStudy();
}
