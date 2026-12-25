/*
 * Betti — an original geometric-cosmic owl for the Gabriel Wendell website.
 * A deliberately small, dependency-free, client-side companion.
 *
 * Install with a deferred <script src="mascot/mascot.js"></script>
 * plus mascot.css. For nested HTML pages, adjust the relative script/CSS paths.
 * All artwork and internal links are then resolved relative to this script.
 */
(function () {
  "use strict";

  const script = document.currentScript ||
    Array.from(document.scripts).find((item) => /\/mascot\/mascot\.js(?:[?#]|$)/.test(item.src));
  if (!script || !script.src) return;

  const mascotDirectory = new URL("./", script.src);
  const siteRoot = new URL("../", mascotDirectory);
  const artURL = new URL("assets/betti.webp", mascotDirectory).href;
  const storage = {
    minimized: "betti.mascot.v1.minimized",
    motion: "betti.mascot.v1.motion"
  };

  const destinations = {
    home: ["Home", "index.html"],
    research: ["Explore the research", "research.html"],
    publications: ["Browse publications", "publications.html"],
    talks: ["Find talks and posters", "talks.html"],
    software: ["Explore software", "software.html"],
    teaching: ["Teaching resources", "teaching.html"],
    cv: ["View the CV", "cv.html"],
    download: ["Download the CV (PDF)", "files/CV_Gabriel_Wendell.pdf"],
    blog: ["Read the blog", "blog.html"],
    playground: ["Visit the Playground", "playground.html"],
    zoo: ["Explore the Fourier Zoo", "playground/fourier-zoo.html"],
    morph: ["Try the morph laboratory", "playground/fourier-zoo.html#morph"],
    builder: ["Build your own creature", "playground/fourier-zoo.html#builder"]
  };

  const contexts = {
    home: {
      subtitle: "Your cosmic companion",
      message: "Hello, traveler! I'm Betti, the little guardian of this website. Ready to explore Gabriel's work?",
      prop: "✦",
      links: ["research", "publications", "software", "blog", "playground"]
    },
    research: {
      subtitle: "The research constellation",
      message: "From microscopic systems to entire galaxies, there are patterns everywhere. Which part of Gabriel's research interests you?",
      prop: "🪐",
      links: ["publications", "software", "talks"]
    },
    publications: {
      subtitle: "At the reading perch",
      message: "Shhh… I'm reading! You can explore Gabriel's published work and preprints here, then discover the projects behind them.",
      prop: "📖",
      links: ["research", "talks", "software"]
    },
    talks: {
      subtitle: "At the blackboard",
      message: "A little physics is worth sharing. Take a look at Gabriel's talks and posters, or explore his publications for the details.",
      prop: "✏️",
      links: ["publications", "teaching", "research"]
    },
    software: {
      subtitle: "In the computational nest",
      message: "I've been pecking at some code! This is where you can discover Gabriel's computational tools and research software.",
      prop: "💻",
      links: ["research", "publications", "blog"]
    },
    teaching: {
      subtitle: "The learning corner",
      message: "Curiosity is the beginning of science. Explore the teaching resources here and find more explanations on the blog.",
      prop: "📚",
      links: ["blog", "talks", "research"]
    },
    cv: {
      subtitle: "A researcher’s journey",
      message: "Looking for Gabriel's academic background? You're in the right place. You can also download the CV or explore his research.",
      prop: "📜",
      links: ["download", "research", "publications"]
    },
    blog: {
      subtitle: "A nest of ideas",
      message: "Welcome to the little corner of ideas! There are mathematical puzzles, physics, computational experiments, and more to explore.",
      prop: "☾",
      links: ["research", "software", "home", "zoo"]
    },
    post: {
      subtitle: "Keeping you company",
      message: "I'll keep you company while you read! When you're ready, head back to the blog for more ideas and experiments.",
      prop: "📖",
      links: ["blog", "research", "software", "zoo"]
    },
    playground: {
      subtitle: "Your playground guide",
      message: "Hoot! The Playground is home to interactive mathematics. Follow me into the Fourier Zoo to discover creatures made of Fourier series.",
      prop: "✦",
      links: ["zoo", "morph", "builder", "blog"]
    },
    zoo: {
      subtitle: "Curator of the Fourier Zoo",
      message: "Welcome to my mathematical menagerie! Pick a creature and change its harmonics. Try the morph laboratory or draw a creature of your own.",
      prop: "∑",
      links: ["morph", "builder", "playground", "blog"]
    }
  };

  // Short, self-contained facts. No external service or generative AI is involved.
  const curiosities = [
    "My name comes from Betti numbers! Roughly speaking, they count independent homological features, such as connected components and loops.",
    "A Möbius strip has just one side and one boundary component. Try making one from a paper strip with a half-twist!",
    "For a connected, closed, orientable surface with g handles, the Euler characteristic is 2 − 2g.",
    "Persistent homology measures how homological features appear and disappear as a scale or threshold changes.",
    "A sphere and a torus are topologically distinct: the torus has two independent one-dimensional homology generators, while the sphere has none.",
    "Gravitational waves are ripples in spacetime. In general relativity, their propagation speed in vacuum is the speed of light.",
    "A tiny change to initial conditions can eventually make very different trajectories in a chaotic deterministic system.",
    "A Fourier transform describes a signal using its frequency content, while a wavelet transform can reveal local structure across different scales."
  ];

  const easterEggs = [
    "Hoot! Even a topologist needs a little space sometimes.",
    "I may be small, but my curiosity has an unbounded domain.",
    "You found my secret perch! No loops were harmed in the making of this mascot.",
    "Do I look like a torus? Please don't answer that."
  ];

  function readSetting(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      // File previews, strict privacy settings and restricted origins may block storage.
      return null;
    }
  }

  function saveSetting(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // The current widget still functions without persistence.
    }
  }

  function contextForLocation() {
    const path = location.pathname;
    const rootPath = siteRoot.pathname;
    const relative = path.startsWith(rootPath) ? path.slice(rootPath.length) : path;
    if (/^\/?playground\/fourier-zoo\.html$/i.test(relative)) return "zoo";
    if (/^\/?playground\//i.test(relative)) return "playground";
    if (/^(?:\/?blog\/|\/?posts\/)/i.test(relative)) return "post";

    const name = relative.split("/").filter(Boolean).pop() || "index";
    const withoutExtension = name.replace(/\.html?$/i, "").toLowerCase();
    if (withoutExtension === "index") return "home";
    if (/^(?:home|research|publications|talks|software|teaching|cv|blog|playground)$/.test(withoutExtension)) {
      return withoutExtension;
    }

    // Also recognize future articles with the site's "Blog" navigation active.
    const active = document.querySelector(".site-nav .nav-link.active");
    if (active && active.textContent.trim().toLowerCase() === "blog") return "post";
    return "home";
  }

  function element(tag, className, attrs = {}, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function init() {
    if (document.querySelector(".betti-widget")) return;

    const context = contexts[contextForLocation()];
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let motionPreferred = readSetting(storage.motion) !== "off";
    let minimized = readSetting(storage.minimized) === "true";
    let open = false;
    let hovering = false;
    let focused = false;
    let resting = false;
    let transient = null;
    let blinkTimer = null;
    let blinkEndTimer = null;
    let sleepTimer = null;
    let transientTimer = null;
    let gazeFrame = null;
    let lastActivity = performance.now();
    let lastCuriosity = -1;
    let clickHistory = [];
    let latestPointer = null;
    const sleepDelay = 45000;

    const root = element("div", "betti-widget");
    root.dataset.state = "idle";
    root.dataset.minimized = String(minimized);
    root.dataset.blinking = "false";
    root.dataset.motion = "reduced";
    root.dataset.paused = String(document.hidden);
    root.style.setProperty("--betti-look-x", "0px");
    root.style.setProperty("--betti-look-y", "0px");

    const panel = element("section", "betti-panel", {
      id: "betti-panel",
      "aria-labelledby": "betti-panel-title",
      role: "region",
      hidden: ""
    });
    const panelHeader = element("div", "betti-panel-header");
    const panelHeading = element("div", "betti-panel-heading");
    panelHeading.append(
      element("h2", "", { id: "betti-panel-title" }, "Betti"),
      element("p", "betti-panel-subtitle", {}, context.subtitle)
    );
    const closeButton = element("button", "betti-close", {
      type: "button",
      "aria-label": "Close Betti's panel",
      title: "Close"
    }, "×");
    panelHeader.append(panelHeading, closeButton);

    const body = element("div", "betti-panel-body");
    const message = element("p", "betti-message", {
      "aria-live": "polite",
      "aria-atomic": "true"
    }, context.message);
    const actions = element("div", "betti-actions");
    context.links.forEach((key) => {
      const [label, target] = destinations[key];
      actions.append(element("a", "betti-link", { href: new URL(target, siteRoot).href }, label));
    });

    const curiosityButton = element("button", "betti-curiosity", {
      type: "button"
    }, "✦ A curious fact");
    const controls = element("div", "betti-controls");
    const motionButton = element("button", "betti-motion", { type: "button" });
    const minimizeButton = element("button", "betti-minimize", {
      type: "button",
      title: "Keep Betti in a small, compact button"
    }, "Minimize");
    controls.append(motionButton, minimizeButton);
    body.append(message, actions, curiosityButton, controls);
    panel.append(panelHeader, body);

    const trigger = element("button", "betti-trigger", {
      type: "button",
      "aria-controls": "betti-panel",
      "aria-expanded": "false",
      "aria-label": "Open Betti, the website companion",
      title: "Meet Betti"
    });

    const avatar = element("span", "betti-avatar", { "aria-hidden": "true" });
    const art = element("img", "betti-art", {
      alt: "",
      draggable: "false",
      decoding: "async"
    });
    art.addEventListener("error", () => root.classList.add("betti-art-failed"), { once: true });
    art.src = artURL;

    const eyeLeft = element("span", "betti-eye betti-eye-left");
    const eyeRight = element("span", "betti-eye betti-eye-right");
    eyeLeft.append(element("span", "betti-pupil"));
    eyeRight.append(element("span", "betti-pupil"));
    avatar.append(
      art,
      eyeLeft,
      eyeRight,
      element("span", "betti-prop", {}, context.prop),
      element("span", "betti-fallback", {}, "🦉")
    );
    const label = element("span", "betti-label", { "aria-hidden": "true" }, "Betti");
    trigger.append(avatar, label);

    root.append(panel, trigger);
    document.body.append(root);

    function motionEnabled() {
      return motionPreferred && !motionQuery.matches;
    }

    function focusWithoutScroll(node) {
      try {
        node.focus({ preventScroll: true });
      } catch (_) {
        node.focus();
      }
    }

    function clearTimer(handle) {
      if (handle !== null) window.clearTimeout(handle);
      return null;
    }

    function clearBlink() {
      blinkTimer = clearTimer(blinkTimer);
      blinkEndTimer = clearTimer(blinkEndTimer);
      root.dataset.blinking = "false";
    }

    function resetGaze() {
      if (gazeFrame !== null) window.cancelAnimationFrame(gazeFrame);
      gazeFrame = null;
      latestPointer = null;
      root.style.setProperty("--betti-look-x", "0px");
      root.style.setProperty("--betti-look-y", "0px");
    }

    function syncState() {
      const next = minimized ? "idle"
        : resting && !open ? "sleeping"
        : transient || (open ? "talking" : hovering || focused ? "curious" : "idle");
      root.dataset.state = next;
      if (next === "sleeping") {
        clearBlink();
        resetGaze();
      }
    }

    function setTransient(state, duration) {
      transientTimer = clearTimer(transientTimer);
      transient = state;
      syncState();
      transientTimer = window.setTimeout(() => {
        transientTimer = null;
        transient = null;
        syncState();
      }, duration);
    }

    function clearTransient() {
      transientTimer = clearTimer(transientTimer);
      transient = null;
    }

    function scheduleBlink() {
      clearBlink();
      if (document.hidden || minimized || resting || !motionEnabled()) return;
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        if (document.hidden || minimized || resting || !motionEnabled()) return;
        root.dataset.blinking = "true";
        blinkEndTimer = window.setTimeout(() => {
          blinkEndTimer = null;
          root.dataset.blinking = "false";
          scheduleBlink();
        }, 150);
      }, 3600 + Math.random() * 4900);
    }

    function scheduleSleep() {
      sleepTimer = clearTimer(sleepTimer);
      if (document.hidden || minimized || open || resting) return;
      const remaining = sleepDelay - (performance.now() - lastActivity);
      sleepTimer = window.setTimeout(() => {
        sleepTimer = null;
        if (document.hidden || minimized || open) return;
        if (performance.now() - lastActivity >= sleepDelay - 10) {
          resting = true;
          clearTransient();
          syncState();
        } else {
          scheduleSleep();
        }
      }, Math.max(20, remaining));
    }

    function noteActivity() {
      if (document.hidden) return;
      lastActivity = performance.now();
      if (resting) {
        resting = false;
        syncState();
        scheduleBlink();
      }
      // Do not recreate the timer on every pointermove event. Its callback
      // checks lastActivity and schedules the remaining interval if necessary.
      if (sleepTimer === null) scheduleSleep();
    }

    function syncMotion() {
      const enabled = motionEnabled();
      root.dataset.motion = enabled ? "on" : "reduced";
      motionButton.textContent = motionQuery.matches
        ? "Reduced motion (system)"
        : enabled ? "Animation: on" : "Animation: off";
      motionButton.setAttribute("aria-pressed", String(enabled));
      motionButton.setAttribute("aria-label", "Toggle Betti animation");
      motionButton.disabled = motionQuery.matches;
      if (motionQuery.matches) {
        motionButton.setAttribute("title", "Your device requests reduced motion");
      } else {
        motionButton.removeAttribute("title");
      }
      if (!enabled) {
        clearBlink();
        resetGaze();
        if (transient === "flying") {
          clearTransient();
          syncState();
        }
      } else {
        scheduleBlink();
      }
    }

    function syncTrigger() {
      root.dataset.minimized = String(minimized);
      trigger.setAttribute("aria-expanded", String(open));
      trigger.setAttribute("aria-label", minimized
        ? "Restore Betti, the website companion"
        : open ? "Close Betti's panel" : "Open Betti, the website companion");
      trigger.title = minimized ? "Restore Betti" : open ? "Close Betti" : "Meet Betti";
    }

    function showCuriosity() {
      // Pick a different fact every time, even with an unusual random seed.
      const offset = 1 + Math.floor(Math.random() * (curiosities.length - 1));
      lastCuriosity = lastCuriosity < 0
        ? Math.floor(Math.random() * curiosities.length)
        : (lastCuriosity + offset) % curiosities.length;
      message.textContent = curiosities[lastCuriosity];
      setTransient("happy", 1800);
    }

    function openPanel({ randomFact = false, moveFocus = true } = {}) {
      if (minimized) {
        minimized = false;
        saveSetting(storage.minimized, "false");
      }
      if (open) return;
      open = true;
      resting = false;
      clearTransient();
      panel.hidden = false;
      message.textContent = context.message;
      if (randomFact && Math.random() < 0.08) showCuriosity();
      syncTrigger();
      syncState();
      scheduleBlink();
      scheduleSleep();
      if (moveFocus) focusWithoutScroll(closeButton);
    }

    function closePanel({ restoreFocus = true } = {}) {
      if (!open) return;
      open = false;
      panel.hidden = true;
      clearTransient();
      syncTrigger();
      syncState();
      noteActivity();
      if (restoreFocus) focusWithoutScroll(trigger);
    }

    function minimize() {
      minimized = true;
      saveSetting(storage.minimized, "true");
      closePanel({ restoreFocus: false });
      resting = false;
      clearBlink();
      clearTransient();
      sleepTimer = clearTimer(sleepTimer);
      resetGaze();
      syncTrigger();
      syncState();
      focusWithoutScroll(trigger);
    }

    function reactToClick() {
      const now = performance.now();
      clickHistory = clickHistory.filter((time) => now - time < 3000);
      clickHistory.push(now);
      if (clickHistory.length < 4) return false;
      clickHistory = [];
      if (!open) openPanel();
      message.textContent = easterEggs[Math.floor(Math.random() * easterEggs.length)];
      setTransient("happy", 2300);
      return true;
    }

    trigger.addEventListener("click", () => {
      noteActivity();
      if (reactToClick()) return;
      if (open) closePanel();
      else openPanel({ randomFact: true });
    });
    closeButton.addEventListener("click", () => closePanel());
    minimizeButton.addEventListener("click", minimize);
    motionButton.addEventListener("click", () => {
      motionPreferred = !motionPreferred;
      saveSetting(storage.motion, motionPreferred ? "on" : "off");
      syncMotion();
    });
    curiosityButton.addEventListener("click", showCuriosity);

    trigger.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovering = true;
      noteActivity();
      syncState();
    });
    trigger.addEventListener("pointerleave", () => {
      hovering = false;
      syncState();
    });
    trigger.addEventListener("focus", () => {
      focused = true;
      noteActivity();
      syncState();
    });
    trigger.addEventListener("blur", () => {
      focused = false;
      syncState();
    });

    function updateGaze() {
      gazeFrame = null;
      if (document.hidden || minimized || resting || !motionEnabled() || !latestPointer) return;
      const box = avatar.getBoundingClientRect();
      const dx = latestPointer.x - (box.left + box.width / 2);
      const dy = latestPointer.y - (box.top + box.height / 2);
      const divisor = Math.max(65, Math.hypot(dx, dy));
      root.style.setProperty("--betti-look-x", (2.5 * dx / divisor).toFixed(2) + "px");
      root.style.setProperty("--betti-look-y", (2.5 * dy / divisor).toFixed(2) + "px");
    }

    window.addEventListener("pointermove", (event) => {
      noteActivity();
      if (event.pointerType === "touch" || document.hidden || minimized || resting || !motionEnabled()) return;
      latestPointer = { x: event.clientX, y: event.clientY };
      if (gazeFrame === null) gazeFrame = window.requestAnimationFrame(updateGaze);
    }, { passive: true });
    document.addEventListener("pointerout", (event) => {
      if (!event.relatedTarget) resetGaze();
    }, { passive: true });
    window.addEventListener("pointerdown", (event) => {
      noteActivity();
      if (open && !root.contains(event.target)) closePanel({ restoreFocus: false });
    }, { passive: true });
    window.addEventListener("scroll", noteActivity, { passive: true });
    document.addEventListener("keydown", (event) => {
      noteActivity();
      if (event.key === "Escape" && open && !event.defaultPrevented) {
        event.preventDefault();
        closePanel();
      }
    });
    document.addEventListener("visibilitychange", () => {
      root.dataset.paused = String(document.hidden);
      if (document.hidden) {
        clearBlink();
        clearTransient();
        sleepTimer = clearTimer(sleepTimer);
        resetGaze();
        syncState();
      } else {
        noteActivity();
        scheduleBlink();
        scheduleSleep();
      }
    });
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", syncMotion);
    else if (motionQuery.addListener) motionQuery.addListener(syncMotion);

    syncTrigger();
    syncMotion();
    scheduleSleep();

    // One brief arrival animation per browser tab; never open a dialog automatically.
    let firstArrival = true;
    try {
      firstArrival = sessionStorage.getItem("betti.mascot.v1.arrived") !== "true";
      if (firstArrival) sessionStorage.setItem("betti.mascot.v1.arrived", "true");
    } catch (_) { /* private contexts may prevent storage */ }
    if (firstArrival && !minimized && motionEnabled() && !document.hidden) {
      setTransient("flying", 720);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
