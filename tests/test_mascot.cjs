/*
 * Dependency-free logic smoke test for Betti. Run from any directory:
 *   node path/to/tests/test_mascot.cjs
 *
 * The mock DOM exercises the JavaScript behavior and timer transitions.
 * It is NOT a real-browser layout, rendering, accessibility-tree or CSS test.
 */

"use strict";

const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "..", "mascot", "mascot.js"), "utf8");

const storage = new Map();
const session = new Map();

function instance(urlPath = "/prefix/index.html", reduce = false, catalog = null, labs = null) {
  let clock = 0;
  let nextId = 0;
  const timers = new Map();
  let document;

  // Only the DOM features exercised by the script are modeled here.
  class Node {
    constructor(tag = "") {
      this.tag = tag;
      this.children = [];
      this.attrs = {};
      this.dataset = {};
      this.className = "";
      this.handlers = {};
      this.hidden = false;
      this.style = { setProperty: (key, value) => { this.style[key] = value; } };
      this.classList = { add: (name) => { this.className += " " + name; } };
      this._text = "";
      this.value = "";
    }
    set textContent(value) {
      this._text = String(value);
      this.children = [];
    }
    get textContent() { return this._text + this.children.map(child => child.textContent).join(""); }
    setAttribute(key, value) {
      this.attrs[key] = String(value);
      if (key === "hidden") this.hidden = true;
    }
    removeAttribute(key) {
      delete this.attrs[key];
    }
    append(...nodes) {
      this.children.push(...nodes);
    }
    addEventListener(type, callback) {
      (this.handlers[type] ??= []).push(callback);
    }
    dispatch(type, event = {}) {
      for (const callback of this.handlers[type] || []) callback(event);
    }
    focus() {
      if (document.activeElement && document.activeElement !== this) {
        document.activeElement.dispatch("blur");
      }
      document.activeElement = this;
      this.dispatch("focus");
    }
    contains(node) {
      return this === node || this.children.some((child) => child.contains(node));
    }
    querySelector(selector) {
      if (selector.startsWith(".") && this.className.split(" ").includes(selector.slice(1))) {
        return this;
      }
      for (const child of this.children) {
        const result = child.querySelector(selector);
        if (result) return result;
      }
      return null;
    }
    getBoundingClientRect() {
      return { left: 100, top: 100, width: 120, height: 120 };
    }
  }

  document = new Node("document");
  document.readyState = "complete";
  document.hidden = false;
  document.body = new Node("body");
  document.append(document.body);
  document.createElement = (tag) => new Node(tag);
  document.currentScript = { src: "https://example.org/prefix/mascot/mascot.js" };
  document.scripts = [document.currentScript];

  const mediaQuery = new Node("mediaQuery");
  mediaQuery.matches = reduce;
  const window = new Node("window");
  window.matchMedia = () => mediaQuery;
  if (catalog) window.BLOG_CATALOG = catalog;
  if (labs) window.LAB_CATALOG = labs;
  window.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  };
  const sessionStorage = {
    getItem: (key) => session.get(key) ?? null,
    setItem: (key, value) => session.set(key, value)
  };

  window.setTimeout = (callback, delay) => {
    timers.set(++nextId, { callback, time: clock + delay });
    return nextId;
  };
  window.clearTimeout = (timer) => timers.delete(timer);
  window.requestAnimationFrame = (callback) => window.setTimeout(callback, 1);
  window.cancelAnimationFrame = window.clearTimeout;

  // Deterministic random input; behavior such as non-repeating trivia stays testable.
  const deterministicMath = Object.create(Math);
  deterministicMath.random = () => 0.5;
  const [pathname, hash = ""] = urlPath.split("#");
  const location = { pathname, hash: hash ? "#" + hash : "" };
  vm.runInNewContext(source, {
    document,
    window,
    sessionStorage,
    location,
    performance: { now: () => clock },
    URL,
    Math: deterministicMath,
    console
  });

  const find = (className) => document.querySelector("." + className);
  const click = (className) => find(className).dispatch("click");
  const advance = (delta) => {
    const target = clock + delta;
    while (true) {
      const next = [...timers].sort(([, a], [, b]) => a.time - b.time)[0];
      if (!next || next[1].time > target) break;
      const [id, { callback, time }] = next;
      clock = time;
      timers.delete(id);
      callback();
    }
    clock = target;
  };
  return { document, window, mediaQuery, location, find, click, advance };
}

// Welcome behavior, artwork reference, gaze, blink, sleep and wake.
const home = instance();
const root = home.find("betti-widget");
const panel = home.find("betti-panel");
const trigger = home.find("betti-trigger");
assert.equal(panel.hidden, true, "The panel must never open automatically");
assert.equal(root.dataset.state, "flying");
assert.equal(home.find("betti-art").src, "https://example.org/prefix/mascot/assets/betti.webp");
home.advance(800);
assert.equal(root.dataset.state, "idle");
home.window.dispatch("pointermove", { pointerType: "mouse", clientX: 200, clientY: 100 });
home.advance(1);
assert.notEqual(root.style["--betti-look-x"], "0px");
home.advance(5249); // Deterministic first blink starts at t=6050 ms.
assert.equal(root.dataset.blinking, "true");
home.advance(150);
assert.equal(root.dataset.blinking, "false");
home.advance(45001);
assert.equal(root.dataset.state, "sleeping");
home.window.dispatch("pointermove", { pointerType: "mouse", clientX: 100, clientY: 100 });
assert.equal(root.dataset.state, "idle");

// Nonmodal panel focus, curiosity rotation, Escape and ARIA state.
home.click("betti-trigger");
assert.equal(panel.hidden, false);
assert.equal(home.document.activeElement, home.find("betti-close"));
assert.equal(trigger.attrs["aria-expanded"], "true");
home.click("betti-curiosity");
const firstMessage = home.find("betti-message").textContent;
home.click("betti-curiosity");
assert.notEqual(home.find("betti-message").textContent, firstMessage);
home.document.dispatch("keydown", { key: "Escape", defaultPrevented: false, preventDefault() {} });
assert.equal(panel.hidden, true);
assert.equal(home.document.activeElement, trigger);
assert.equal(trigger.attrs["aria-expanded"], "false");

// Preferences retained across instances; nested blog paths support repo subdirectories.
home.click("betti-trigger");
home.click("betti-motion");
assert.equal(root.dataset.motion, "reduced");
home.click("betti-minimize");
assert.equal(root.dataset.minimized, "true");
assert.equal(panel.hidden, true);

const article = instance("/prefix/blog/welcome.html");
const articleRoot = article.find("betti-widget");
assert.equal(articleRoot.dataset.minimized, "true");
assert.equal(articleRoot.dataset.motion, "reduced");
article.click("betti-trigger");
assert.equal(articleRoot.dataset.minimized, "false");
assert.equal(article.find("betti-panel-subtitle").textContent, "Keeping you company");
assert.equal(article.find("betti-link").attrs.href, "https://example.org/prefix/blog.html");

// All supplied root pages get the right contextual text and at least one real link.
const contexts = {
  "index.html": "Your cosmic companion",
  "research.html": "The research constellation",
  "publications.html": "At the reading perch",
  "talks.html": "At the blackboard",
  "software.html": "In the computational nest",
  "teaching.html": "The learning corner",
  "cv.html": "A researcher’s journey",
  "blog.html": "A nest of ideas",
  "blog/post-template.html": "Keeping you company",
  "playground.html": "Your playground guide",
  "playground/fourier-zoo.html": "Curator of the Fourier Zoo"
};
for (const [filename, subtitle] of Object.entries(contexts)) {
  const page = instance("/prefix/" + filename);
  assert.equal(page.find("betti-panel-subtitle").textContent, subtitle);
  assert.ok(page.find("betti-link").attrs.href.startsWith("https://example.org/prefix/"));
}

// System accessibility setting overrides animation preference and can be changed.
const cv = instance("/prefix/cv.html", true);
assert.equal(cv.find("betti-widget").dataset.motion, "reduced");
assert.equal(cv.find("betti-motion").disabled, true);
cv.click("betti-trigger");
assert.equal(cv.find("betti-link").attrs.href, "https://example.org/prefix/files/CV_Gabriel_Wendell.pdf");
cv.mediaQuery.matches = false;
cv.mediaQuery.dispatch("change");
assert.equal(cv.find("betti-motion").disabled, false);
cv.click("betti-motion");
assert.equal(cv.find("betti-widget").dataset.motion, "on");

// Repeated clicks react without automatic navigation. Outside clicks close.
const repeat = instance();
for (let n = 0; n < 4; n++) repeat.click("betti-trigger");
assert.equal(repeat.find("betti-panel").hidden, false);
assert.equal(repeat.find("betti-widget").dataset.state, "happy");
assert.notEqual(repeat.find("betti-message").textContent,
  "Hello, traveler! I'm Betti, the little guardian of this website. Ready to explore Gabriel's work?");
repeat.window.dispatch("pointerdown", { target: repeat.document.body });
assert.equal(repeat.find("betti-panel").hidden, true);

// Visibility changes stop work; missing artwork triggers a CSS-controlled fallback.
repeat.document.hidden = true;
repeat.document.dispatch("visibilitychange");
assert.equal(repeat.find("betti-widget").dataset.paused, "true");
repeat.advance(65000);
assert.notEqual(repeat.find("betti-widget").dataset.state, "sleeping");
repeat.document.hidden = false;
repeat.document.dispatch("visibilitychange");
assert.equal(repeat.find("betti-widget").dataset.paused, "false");
repeat.find("betti-art").dispatch("error");
assert.ok(repeat.find("betti-widget").className.includes("betti-art-failed"));

// Curator is opt-in and context-aware while the normal navigation remains available.
const transit = instance("/prefix/blog/topological-representation-of-exoplanet-transits.html");
transit.click("betti-trigger");
assert.equal(transit.find("betti-curator").hidden, true);
assert.equal(transit.find("betti-curator-toggle").attrs["aria-expanded"], "false");
transit.click("betti-curator-toggle");
assert.equal(transit.find("betti-curator").hidden, false);
assert.equal(transit.find("betti-curator-toggle").attrs["aria-expanded"], "true");
assert.equal(transit.find("betti-curator-link").attrs.href,
  "https://example.org/prefix/blog/topological_light_curves.html");
assert.ok(transit.find("betti-curator-view-path").textContent.includes("Delay embeddings"));
assert.ok(transit.find("betti-curator-view-path").textContent.includes("Exoplanet Lab"));
assert.ok(transit.find("betti-curator-view-path").textContent.includes("Topological Representations"));
assert.equal(transit.find("betti-curator-atlas").attrs.href, "https://example.org/prefix/knowledge-atlas.html");

// Context-prioritized terms, free-text search, empty state, and pagination.
transit.click("betti-curator-tab-glossary");
assert.equal(transit.find("betti-curator-tab-glossary").attrs["aria-pressed"], "true");
assert.equal(transit.find("betti-curator-view-path").hidden, true);
assert.equal(transit.find("betti-curator-view-glossary").hidden, false);
assert.equal(transit.find("betti-glossary-list").children.length, 8);
assert.equal(transit.find("betti-glossary-term").textContent, "Delay-coordinate embedding");
transit.click("betti-glossary-more");
assert.equal(transit.find("betti-glossary-list").children.length, 16);
const search = transit.find("betti-glossary-search");
search.value = "finite field";
search.dispatch("input");
assert.equal(transit.find("betti-glossary-term").textContent, "Finite field");
assert.equal(transit.find("betti-glossary-more").hidden, true);
search.value = "definitely nonexistent";
search.dispatch("input");
assert.equal(transit.find("betti-glossary-list").children.length, 0);
assert.ok(transit.find("betti-glossary-status").textContent.includes("No glossary terms"));
search.value = "alfven";
search.dispatch("input");
assert.equal(transit.find("betti-glossary-term").textContent, "Alfvén wave");

// Challenge only reveals its answer on request; advancing hides the new answer.
transit.click("betti-curator-tab-challenge");
const firstQuestion = transit.find("betti-challenge-question").textContent;
assert.ok(firstQuestion.includes("transit"));
assert.equal(transit.find("betti-challenge-answer").hidden, true);
transit.click("betti-challenge-answer-button");
assert.equal(transit.find("betti-challenge-answer-button").attrs["aria-expanded"], "true");
assert.equal(transit.find("betti-challenge-answer").hidden, false);
assert.ok(transit.find("betti-challenge-answer").textContent.includes("1%"));
transit.click("betti-challenge-next");
assert.notEqual(transit.find("betti-challenge-question").textContent, firstQuestion);
assert.equal(transit.find("betti-challenge-answer").hidden, true);
transit.document.dispatch("keydown", { key: "Escape", defaultPrevented: false, preventDefault() {} });
assert.equal(transit.find("betti-panel").hidden, true);

// The lab hub can change context through hash navigation without reloading.
const lab = instance("/prefix/playground/labs.html#mhd");
lab.click("betti-trigger");
assert.equal(lab.find("betti-panel-subtitle").textContent, "In the scientific laboratory");
lab.click("betti-curator-toggle");
assert.ok(lab.find("betti-curator-note").textContent.includes("distinct physical models"));
lab.click("betti-curator-tab-glossary");
assert.equal(lab.find("betti-glossary-term").textContent, "Magnetohydrodynamics (MHD)");
lab.location.hash = "#ising";
lab.window.dispatch("hashchange");
assert.equal(lab.find("betti-glossary-term").textContent, "Ising model");
lab.click("betti-curator-tab-challenge");
assert.ok(lab.find("betti-challenge-question").textContent.includes("Ising spins"));

// Additional nested pages have tailored contexts; all relative links respect site prefix.
const collection = instance("/prefix/blog/collections/von-neumann-elephant.html");
collection.click("betti-trigger");
assert.equal(collection.find("betti-panel-subtitle").textContent, "Curated reading paths");
collection.click("betti-curator-toggle");
assert.equal(collection.find("betti-curator-link").attrs.href, "https://example.org/prefix/blog/von-neumann-elephant-part-1.html");
const atlas = instance("/prefix/knowledge-atlas.html");
atlas.click("betti-trigger");
assert.equal(atlas.find("betti-panel-subtitle").textContent, "Charting scientific ideas");

// New standalone maze and article get the tailored curator profile.
const maze = instance("/prefix/playground/maze-physics.html");
maze.click("betti-trigger");
maze.click("betti-curator-toggle");
assert.ok(maze.find("betti-curator-view-path").textContent.includes("Can a Fluid Solve a Maze?"));
assert.equal(maze.find("betti-curator-link").attrs.href,"https://example.org/prefix/blog/can-a-fluid-solve-a-maze.html");
maze.click("betti-curator-tab-glossary");
assert.equal(maze.find("betti-glossary-term").textContent,"Hydraulic resistance");
maze.click("betti-curator-tab-challenge");
assert.ok(maze.find("betti-challenge-question").textContent.includes("parallel maze paths"));
const mazePost = instance("/prefix/blog/can-a-fluid-solve-a-maze.html");
mazePost.click("betti-trigger");
mazePost.click("betti-curator-toggle");
assert.equal(mazePost.find("betti-curator-link").attrs.href,"https://example.org/prefix/playground/maze-physics.html");
assert.ok(mazePost.find("betti-curator-view-path").textContent.includes("Vector calculus"));

// Future articles use shared catalog metadata when provided; fallback is not a second blog index.
const future = instance("/prefix/blog/future.html", false, {
  posts: [
    { id: "future", path: "blog/future.html", prerequisites: ["A real prerequisite"], related: ["welcome"], collectionIds: ["new"] },
    { id: "welcome", title: "Catalog title", path: "blog/welcome.html" }
  ],
  collections: [{ id: "new", title: "Catalog collection", path: "blog/collections/new.html" }]
}, [{ id: "newlab", title: "Catalog laboratory", path: "playground/labs.html#topology", postIds: ["future"] }]);
future.click("betti-trigger");
future.click("betti-curator-toggle");
assert.ok(future.find("betti-curator-view-path").textContent.includes("A real prerequisite"));
assert.ok(future.find("betti-curator-view-path").textContent.includes("Catalog title"));
assert.ok(future.find("betti-curator-view-path").textContent.includes("Catalog collection"));
assert.ok(future.find("betti-curator-view-path").textContent.includes("Catalog laboratory"));

console.log("Betti mocked-DOM tests passed.");
console.log("Validated: startup, artwork URL/fallback, arrival, blink, cursor, sleep/wake,");
console.log("panel/focus/Escape/ARIA state, curiosity rotation, repeated-click reaction,");
console.log("outside click, persisted preferences, context routing, reduced motion, visibility,");
console.log("curated recommendations, catalog preference/fallback, glossary search and pagination,");
console.log("challenge reveal/rotation, nested collection/atlas routes, and lab hash updates.");
