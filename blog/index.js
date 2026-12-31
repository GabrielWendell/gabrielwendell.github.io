/* Progressive enhancement for the static, catalog-generated blog index. */
(function () {
  "use strict";
  const keys = ["q", "topic", "format", "level", "tag"];
  const blankFilters = () => ({ q: "", topic: "", format: "", level: "", tag: "" });
  const fold = value => String(value ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const slug = value => fold(value).replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const searchable = value => fold(value).replace(/[^a-z0-9]+/g, " ").trim();

  function filterPosts(posts, options) {
    const queryTokens = searchable(options.q).split(" ").filter(Boolean);
    const topic = slug(options.topic), type = slug(options.format), level = slug(options.level);
    const tag = slug(options.tag);
    return posts.filter(post => {
      if (topic && !post.topics.some(t => slug(t) === topic)) return false;
      if (type && slug(post.type) !== type) return false;
      if (level && slug(post.level) !== level) return false;
      if (tag && !post.tags.some(t => slug(t) === tag)) return false;
      if (!queryTokens.length) return true;
      const haystack = searchable([
        post.title, post.excerpt, ...post.topics, post.type, post.level,
        ...post.tags, ...(post.prerequisites || [])
      ].join(" "));
      return queryTokens.every(token => haystack.includes(token));
    });
  }

  function filtersFromUrl(url) {
    const result = blankFilters();
    for (const key of keys) {
      const value = url.searchParams.get(key) || "";
      result[key] = key === "q" ? value : slug(value);
    }
    return result;
  }
  function urlWithFilters(url, options, hash) {
    const result = new URL(url.href);
    for (const key of keys) {
      const value = key === "q" ? (options[key] || "").trim() : slug(options[key]);
      if (value) result.searchParams.set(key, value);
      else result.searchParams.delete(key);
    }
    if (hash !== undefined) result.hash = hash;
    return result;
  }

  // Pure helpers are exported for dependency-free regression tests.
  if (typeof module === "object" && module.exports) {
    module.exports = { blankFilters, filterPosts, filtersFromUrl, urlWithFilters, slug };
  }

  if (typeof document === "undefined" || !window.BLOG_CATALOG) return;
  const form = document.getElementById("blog-filter-form");
  const grid = document.getElementById("blog-article-grid");
  if (!form || !grid) return;
  const controls = Object.fromEntries(keys.map(key => [key, form.elements.namedItem(key)]));
  if (Object.values(controls).some(value => !value)) return;
  const posts = window.BLOG_CATALOG.posts;
  const cards = [...grid.querySelectorAll("[data-post-id]")];
  const known = new Set(cards.map(card => card.dataset.postId));
  // If a catalog update wasn't built, fail open: all static articles remain
  // readable, rather than showing an inaccurate count or hiding content.
  if (posts.length !== cards.length || posts.some(post => !known.has(post.id))) return;
  const status = document.getElementById("blog-result-count");
  const results = document.getElementById("blog-results");
  const empty = document.getElementById("blog-empty");
  const heading = document.getElementById("browse-title");
  const search = controls.q;

  function readControls() {
    return Object.fromEntries(keys.map(key => [key, controls[key].value]));
  }
  function applyControls(options) {
    for (const key of keys) {
      controls[key].value = options[key] || "";
      // The browser leaves select.value empty for unknown values; treat
      // manually supplied unknown filters as unset rather than hiding all posts.
      if (key !== "q" && controls[key].selectedIndex < 0) controls[key].selectedIndex = 0;
    }
  }
  function render() {
    const options = readControls();
    const matches = filterPosts(posts, options);
    const visible = new Set(matches.map(post => post.id));
    for (const card of cards) card.hidden = !visible.has(card.dataset.postId);
    for (const link of grid.querySelectorAll("[data-filter-tag]")) {
      if (link.dataset.filterTag === options.tag) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    status.textContent = `${matches.length} of ${posts.length} articles`;
    results.hidden = false;
    empty.hidden = matches.length !== 0;
  }
  function updateHistory({ replace = false, hash } = {}) {
    const url = urlWithFilters(new URL(window.location.href), readControls(), hash);
    if (url.href !== window.location.href) {
      const method = replace ? "replaceState" : "pushState";
      window.history[method](window.history.state, "", url.href);
    }
  }
  function reset() {
    applyControls(blankFilters());
    render();
    updateHistory({ hash: "#browse" });
    search.focus();
  }
  form.addEventListener("submit", event => event.preventDefault());
  search.addEventListener("input", () => {
    render();
    updateHistory({ replace: true });
  });
  for (const key of keys.filter(key => key !== "q")) {
    controls[key].addEventListener("change", () => { render(); updateHistory(); });
  }
  document.getElementById("blog-filter-reset").addEventListener("click", reset);
  document.getElementById("blog-empty-reset").addEventListener("click", reset);
  grid.addEventListener("click", event => {
    const link = event.target.closest("[data-filter-tag]");
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button > 0) return;
    event.preventDefault();
    controls.tag.value = link.dataset.filterTag;
    render();
    updateHistory({ hash: "#browse" });
    heading.focus({ preventScroll: true });
    document.getElementById("browse").scrollIntoView({ block: "start" });
  });
  window.addEventListener("popstate", () => {
    applyControls(filtersFromUrl(new URL(window.location.href)));
    render();
  });
  const initial = filtersFromUrl(new URL(window.location.href));
  applyControls(initial);
  render();
  form.hidden = false;
  // Deep links from article tags may omit an explicit hash.
  if (!window.location.hash && keys.some(key => initial[key])) {
    window.requestAnimationFrame(() => document.getElementById("browse").scrollIntoView({ block: "start" }));
  }
}());
