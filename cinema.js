"use strict";

(() => {
  const reel = document.querySelector(".reel");
  const opening = document.querySelector(".opening");
  const portrait = document.querySelector(".cover-plate img");
  const nav = document.querySelector(".invite-nav");
  const canvas = nav.querySelector("canvas");
  const storySection = document.querySelector(".story");
  const gallery = document.querySelector(".story-gallery");
  const solid = matchMedia("(prefers-reduced-transparency: reduce), (forced-colors: active)");
  const narrow = matchMedia("(max-width: 720px)");
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const pointerLight = [.31, .19];
  const events = story.slice(2);
  const direction = {
    sangeet: {
      cue: "After dark", line: "Join us with thumkas!",
      alt: "Two dancers in orange and gold turn under strings of lights on a terrace",
      near: true, x: -5, y: 0, start: 1.08, end: 1.20, turn: 2.5, pitch: 3, yaw: 12,
    },
    haldi: {
      cue: "In full bloom", line: "Turmeric, marigolds, and shades of pink.",
      alt: "A hand patterned with mehndi beside a brass tray of turmeric and marigolds",
      near: true, x: 2, y: -4, start: 1.09, end: 1.28, turn: -2, pitch: 10, yaw: -4,
    },
    biye: {
      cue: "The sacred knot", line: "Our Bengali wedding ceremony.",
      alt: "Red and ivory wedding cloths tied together beside glowing brass lamps",
      x: -2, y: 2, start: 1.32, end: 1.09, turn: -2, pitch: -6, yaw: 7,
    },
    "bashi-biye": {
      cue: "The next morning", line: "One last morning together.",
      alt: "Two hands dip their fingers into a brass bowl with floating rose petals",
      x: 2, y: -2, start: 1.24, end: 1.09, turn: 2, pitch: -8, yaw: -5,
    },
  };
  let frame = 0;
  let drawGlass;
  let active;

  document.querySelector(".event-index").innerHTML = events.map(({ id, name, tag, schedule }, index) => {
    const date = tag.split(", ").at(-1).replace("February 2027", "Feb");
    return `<a href="#${id}"><span class="index-number" aria-hidden="true">${number(index)}</span><strong>${name}</strong>
      <span class="index-when">${date} <span aria-hidden="true">·</span> ${schedule.Time}</span><span class="index-arrow" aria-hidden="true">↗</span></a>`;
  }).join("");
  document.querySelector(".celebration-scenes").innerHTML = events.map((event, index) => {
    const scene = direction[event.id];
    return `<article class="event-chapter" id="${event.id}" aria-labelledby="event-${event.id}">
      <div class="event-inner">
        <div class="event-lead">
          <p class="eyebrow"><span>${number(index)}</span> ${event.tag}</p>
          <p class="bangla" lang="bn">${event.bengali}</p>
          ${event.owner ? `<p class="event-owner">${event.owner}</p>` : ""}
          <h3 id="event-${event.id}">${event.heading ?? event.name}</h3>
          <p class="event-line">${scene.line}</p>
        </div>
        <figure class="event-figure">
          <div class="event-mat">
            <img class="event-art" src="media/events/${event.id}.webp" alt="${scene.alt}" width="1440" height="960" loading="lazy" decoding="async">
            ${scene.near ? '<div class="event-near" aria-hidden="true"></div>' : ""}
            ${event.id === "biye" ? '<div class="event-silk" aria-hidden="true"></div>' : ""}
          </div>
          <figcaption><span>${number(index)} / ${scene.cue}</span></figcaption>
        </figure>
        <div class="event-info">
          <dl class="event-details">${Object.entries(event.schedule).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
          <a class="text-link" href="#${events[index + 1]?.id ?? "rsvp"}">${index === events.length - 1 ? "To the RSVP" : "Next celebration"} <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </article>`;
  }).join("");

  const chapters = [...document.querySelectorAll(".event-chapter")].map((section) => ({
    section,
    scene: direction[section.id],
  }));
  const navSections = [storySection, document.querySelector("#events"), reply];
  const navLinks = [...nav.querySelectorAll(".invite-links a")];

  const vertex = `#version 300 es
    const vec2 points[3] = vec2[3](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.));
    void main() { gl_Position = vec4(points[gl_VertexID], 0., 1.); }`;

  const fragment = `#version 300 es
    precision mediump float;
    uniform sampler2D portrait;
    uniform vec2 resolution;
    uniform vec4 pane;
    uniform vec4 photo;
    uniform vec4 photoClip;
    uniform vec2 light;
    out vec4 pixel;

    vec3 imageAt(vec2 screen) {
      vec2 uv = clamp((screen - photo.xy) / photo.zw, 0., 1.);
      vec2 at = screen - photoClip.xy;
      vec2 inside = step(vec2(0.), at) * step(at, photoClip.zw);
      return mix(vec3(.157, .082, .114), texture(portrait, uv).rgb, inside.x * inside.y);
    }

    void main() {
      vec2 local = (gl_FragCoord.xy / resolution * vec2(1., -1.) + vec2(0., 1.)) * pane.zw;
      float r = pane.w * .5;
      vec2 midpoint = vec2(clamp(local.x, r, pane.z - r), r);
      vec2 radial = local - midpoint;
      float radius = length(radial);
      if (radius > r) discard;
      vec2 normal = radial / max(radius, .001);
      float bevel = smoothstep(r * .33, r - 1., radius);
      vec2 origin = pane.xy + local;
      vec2 bend = -normal * (2.5 * bevel + 16. * bevel * bevel);
      vec3 center = imageAt(origin + bend);
      vec3 inner = imageAt(origin + bend - normal * (2.8 * bevel));
      vec3 outer = imageAt(origin + bend + normal * (2.8 * bevel));
      vec3 glass = mix(center, vec3(outer.r, center.g, inner.b), bevel * .57);
      float rim = pow(bevel, 3.);
      vec2 lightDir = normalize(vec2(light.x - .5, light.y - 1.06));
      float edge = pow(max(dot(normal, lightDir), 0.), 2.4) * rim;
      float glint = exp(-12. * abs(local.x / pane.z - light.x)) * rim;
      glass = mix(glass, vec3(.115, .052, .083), .68);
      glass += vec3(.92, .76, .64) * (edge * .15 + rim * .045 + glint * .12);
      pixel = vec4(glass, smoothstep(0., 1.3, r - radius));
    }`;

  function makeProgram(gl) {
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(log || "Could not compile the glass shader");
      }
      return shader;
    };
    const program = gl.createProgram();
    const shaders = [
      compile(gl.VERTEX_SHADER, vertex),
      compile(gl.FRAGMENT_SHADER, fragment),
    ];
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    for (const shader of shaders) gl.deleteShader(shader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(log || "Could not link the glass shaders");
    }
    return program;
  }

  async function setupGlass() {
    if (solid.matches) return;
    if (typeof coverTextureUrl !== "string") {
      console.warn("Glass texture is missing; using the static glass style.");
      return;
    }
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
    if (!gl) {
      console.info("WebGL2 is unavailable; using the static glass style.");
      return;
    }

    const image = new Image();
    image.src = coverTextureUrl;
    await image.decode();
    const program = makeProgram(gl);
    const set = Object.fromEntries(["resolution", "pane", "photo", "photoClip", "light"].map((key) => [key, gl.getUniformLocation(program, key)]));
    gl.useProgram(program);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    drawGlass = (bounds, clarity) => {
      const pane = nav.getBoundingClientRect();
      if (solid.matches || bounds.bottom < pane.bottom || clarity <= 0) {
        delete nav.dataset.optic;
        return;
      }
      const plate = portrait.getBoundingClientRect();
      const inset = nav.clientLeft;
      const w = pane.width - inset * 2;
      const h = pane.height - inset * 2;
      if (w <= 0 || h <= 0) return;

      // Reconstruct object-fit: cover so the lens samples the photograph in screen coordinates.
      const mobile = narrow.matches;
      const ratio = Math.max(plate.width / image.width, plate.height / image.height);
      const photoWidth = image.width * ratio;
      const photoHeight = image.height * ratio;
      const originX = plate.x + (plate.width - photoWidth) * .50;
      const originY = plate.y + (plate.height - photoHeight) * (mobile ? .63 : .60);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const resolutionX = Math.max(1, Math.round(w * dpr));
      const resolutionY = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== resolutionX) canvas.width = resolutionX;
      if (canvas.height !== resolutionY) canvas.height = resolutionY;

      gl.viewport(0, 0, resolutionX, resolutionY);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(set.resolution, resolutionX, resolutionY);
      gl.uniform4f(set.pane, pane.x + inset, pane.y + inset, w, h);
      gl.uniform4f(set.photo, originX, originY, photoWidth, photoHeight);
      gl.uniform4f(set.photoClip, plate.x, Math.max(plate.y, bounds.y), plate.width, Math.min(plate.bottom, bounds.bottom) - Math.max(plate.y, bounds.y));
      gl.uniform2f(set.light, ...pointerLight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.opacity = clarity;
      nav.dataset.optic = "on";
    };
    canvas.addEventListener("webglcontextlost", () => {
      console.warn("Glass renderer lost its context; using the static glass style.");
      drawGlass = undefined;
      delete nav.dataset.optic;
    });
    schedule();
  }

  function paint() {
    frame = 0;
    const bounds = opening.getBoundingClientRect();
    const rect = reel.getBoundingClientRect();
    const storyBounds = storySection.getBoundingClientRect();
    const chapterBounds = chapters.map(({ section }) => section.getBoundingClientRect());
    const navBounds = navSections.map((section) => section.getBoundingClientRect());
    const runway = Math.max(1, rect.height - bounds.height);
    const stickyTop = parseFloat(getComputedStyle(opening).top);
    const p = clamp((stickyTop - rect.top) / runway);
    const push = smooth(0, .77, p);
    const cut = smooth(.41, .96, p);
    const draw = smooth(.44, .9, p);
    const ring = smooth(.44, .6, p) * (1 - smooth(.85, 1, p) * .58);
    const out = smooth(.43, .83, p);

    opening.classList.toggle("is-cutting", cut > .005);
    for (const [key, value] of Object.entries({
      "cover-x": `${-push * (narrow.matches ? 2 : 4.5)}%`,
      "cover-y": `${-push * 4}%`,
      zoom: 1 + .34 * push,
      out,
      wipe: `${cut * 133}%`,
      trace: 1 - draw,
      ring,
      "ink-shift": `${12 - draw * 17}%`,
    })) {
      opening.style.setProperty(`--${key}`, value);
    }
    const height = innerHeight;
    gallery.style.setProperty("--story-p", 1 - smooth(-height * .08, height * .8, storyBounds.top));
    chapters.forEach(({ section, scene }, index) => {
      const pos = chapterBounds[index];
      if (pos.top > height || pos.bottom < 0) return;
      const travel = smooth(-height * .48, height * .77, pos.top);
      const phase = 1 - travel;
      section.style.setProperty("--phase", phase);
      section.style.setProperty("--cam-x", `${scene.x * phase}%`);
      section.style.setProperty("--cam-y", `${scene.y * phase}%`);
      section.style.setProperty("--cam-turn", `${scene.turn * (phase - .45)}deg`);
      section.style.setProperty("--cam-pitch", `${scene.pitch * (phase - .5)}deg`);
      section.style.setProperty("--cam-yaw", `${scene.yaw * (phase - .5)}deg`);
      section.style.setProperty("--cam-zoom", scene.start + (scene.end - scene.start) * phase);
      if (section.id === "biye") section.style.setProperty("--silk", smooth(.15, .55, phase));
    });

    const current = navBounds.findLastIndex(({ top }) => top <= height * .29);
    if (active !== current) {
      navLinks[active]?.removeAttribute("aria-current");
      navLinks[current]?.setAttribute("aria-current", "location");
      active = current;
    }
    drawGlass?.(bounds, 1 - smooth(.5, .76, p));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function setupMusic() {
    const track = document.querySelector("#wedding-music");
    const button = nav.querySelector(".music-toggle");
    if (!track || !button) return;

    function setButtonState(state) {
      const label = state === "playing" ? "Pause music" : "Play music";
      button.dataset.state = state;
      button.setAttribute("aria-label", label);
      button.title = label;
    }

    function playMusic() {
      track.play().catch((error) => {
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          setButtonState("paused");
          console.warn("Could not play the invitation music.", error);
        }
      });
    }

    function startOnTap(event) {
      if (event.isTrusted && !button.contains(event.target) && track.paused) playMusic();
    }

    track.volume = .35;
    track.addEventListener("playing", () => {
      if (track.paused) return;
      setButtonState("playing");
      document.removeEventListener("click", startOnTap, true);
    });
    track.addEventListener("pause", () => {
      if (track.paused && button.dataset.state === "playing") setButtonState("paused");
    });
    button.addEventListener("click", () => {
      if (button.dataset.state !== "playing") {
        playMusic();
        return;
      }
      track.pause();
      setButtonState("paused");
    });
    document.addEventListener("click", startOnTap, true);
    setButtonState("ready");
    button.hidden = false;
    playMusic();
  }

  root.dataset.motion = "on";
  schedule();
  new ResizeObserver(([entry]) => {
    opening.style.setProperty("--opening-height", `${entry.borderBoxSize[0].blockSize}px`);
    schedule();
  }).observe(opening);
  solid.addEventListener("change", () => {
    if (!solid.matches && !drawGlass) startGlass();
    schedule();
  });
  nav.addEventListener("pointermove", (event) => {
    const rect = nav.getBoundingClientRect();
    pointerLight[0] = clamp((event.clientX - rect.x) / rect.width);
    pointerLight[1] = clamp((event.clientY - rect.y) / rect.height);
    schedule();
  }, { passive: true });
  nav.addEventListener("pointerleave", () => {
    pointerLight[0] = .31;
    pointerLight[1] = .19;
    schedule();
  });
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  function startGlass() {
    setupGlass().catch((error) => console.warn("Could not render the glass; using the static glass style.", error));
  }
  setupMusic();
  startGlass();
})();
