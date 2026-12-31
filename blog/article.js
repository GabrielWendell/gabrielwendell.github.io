/* Shared progressive enhancement for scientific articles. No third-party dependency.
 * The authored article, links, equations, and labs remain intact without JavaScript.
 */
(function () {
  "use strict";

  function clamp(value, lower, upper) {
    return Math.min(upper, Math.max(lower, value));
  }

  function slugify(label) {
    const slug = String(label).normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "").replace(/\\[a-z]+/gi, " ")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      .slice(0, 88).replace(/-+$/, "");
    return "section-" + (slug || "heading");
  }

  function uniqueId(label, used) {
    const base = slugify(label);
    let id = base;
    let suffix = 2;
    while (used.has(id)) id = base + "-" + suffix++;
    used.add(id);
    return id;
  }

  function cleanHeading(label) {
    return String(label).replace(/\\(?:mathbb|mathrm|mathbf|text|mathcal|operatorname)\s*\{([^{}]*)\}/g, "$1")
      .replace(/\\[()[\]]/g, "").replace(/\$/g, "").replace(/\s+/g, " ").trim();
  }

  function currentPost(catalog, pathname) {
    if (!catalog || !Array.isArray(catalog.posts)) return null;
    let filename = pathname.split("/").pop() || "";
    try { filename = decodeURIComponent(filename); } catch (_) { /* unescaped path */ }
    return catalog.posts.find(function (entry) {
      return typeof entry.path === "string" && entry.path.split("/").pop() === filename;
    }) || null;
  }

  function relatedPosts(catalog, post) {
    if (!post || !catalog || !Array.isArray(catalog.posts)) return [];
    const byId = new Map(catalog.posts.map(function (item) { return [item.id, item]; }));
    const ids = Array.isArray(post.related) ? post.related : [];
    return Array.from(new Set(ids)).filter(function (id) { return id !== post.id && byId.has(id); })
      .map(function (id) { return byId.get(id); });
  }

  function collectionNavigation(catalog, post) {
    if (!post || !catalog || !Array.isArray(catalog.posts) || !Array.isArray(catalog.collections)) return [];
    const byId = new Map(catalog.posts.map(function (item) { return [item.id, item]; }));
    return (Array.isArray(post.collectionIds) ? post.collectionIds : []).map(function (id) {
      const collection = catalog.collections.find(function (item) { return item.id === id; });
      if (!collection || !Array.isArray(collection.postIds)) return null;
      const entries = collection.postIds.filter(function (postId) { return byId.has(postId); });
      const index = entries.indexOf(post.id);
      if (index < 0) return null;
      return {
        collection: collection,
        index: index,
        count: entries.length,
        previous: index > 0 ? byId.get(entries[index - 1]) : null,
        next: index < entries.length - 1 ? byId.get(entries[index + 1]) : null
      };
    }).filter(Boolean);
  }

  function readingProgress(top, height, viewportHeight, headerHeight) {
    const viewport = Math.max(1, viewportHeight - headerHeight);
    if (height <= viewport) return top + height <= viewportHeight && top < viewportHeight ? 100 : 0;
    return Math.round(clamp((headerHeight - top) / (height - viewport) * 100, 0, 100));
  }

  function readingModeState(enabled, wide) {
    return { label: enabled ? "Exit reading mode" : "Reading mode", ariaPressed: String(enabled), contentsOpen: !enabled && wide };
  }

  function estimatedMinutes(text) {
    const words = String(text).match(/\S+/g);
    return Math.max(1, Math.ceil((words ? words.length : 0) / 180));
  }

  // Export the non-DOM helpers for lightweight regression checks.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { slugify, uniqueId, cleanHeading, currentPost, relatedPosts, collectionNavigation, readingProgress, readingModeState, estimatedMinutes };
  }
  if (typeof document === "undefined") return;

  const catalog = window.BLOG_CATALOG || {};
  const blogRoot = "../"; // Article URLs remain in the /blog/ directory.
  const media = window.matchMedia("(min-width: 1080px)");

  function el(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }

  function internalLink(path, title, className) {
    const a = el("a", className, title);
    a.href = blogRoot + path;
    return a;
  }

  function filterLink(key, value, label) {
    return internalLink("blog.html?" + new URLSearchParams([[key, value]]).toString() + "#browse", label, "article-tag");
  }

  function textOfHeading(heading) {
    // MathJax may already have typeset a formula; prefer its accessible label where available.
    const clone = heading.cloneNode(true);
    clone.querySelectorAll("mjx-container").forEach(function (math) {
      const label = math.getAttribute("aria-label");
      if (label) math.replaceWith(document.createTextNode(label));
      else {
        const assistive = math.querySelector("mjx-assistive-mml");
        if (assistive) math.replaceWith(document.createTextNode(assistive.textContent || ""));
      }
    });
    return cleanHeading(clone.textContent);
  }

  function addMetadata(header, post, article) {
    const oldMeta = Array.from(header.children).find(function (child) {
      return child.tagName === "P" && /^Date\s*:/i.test(child.textContent.trim());
    });
    if (!post) return; // The starter template retains its authored placeholder metadata.
    const metadata = el("div", "article-meta-enhanced");
    const facts = el("div", "article-facts");
    const oldText = oldMeta ? oldMeta.textContent.replace(/\s+/g, " ").trim() : "";
    const authoredDate = oldText.match(/^Date:\s*(.*?)(?=\s*·|$)/i);
    const date = oldMeta && oldMeta.querySelector("time")
      ? oldMeta.querySelector("time").cloneNode(true) : el("time", "", authoredDate ? authoredDate[1].trim() : post.dateLabel || "");
    if (!date.hasAttribute("datetime") && post.date) {
      // Keep the exact original date text. The catalog deliberately stores month precision.
      const day = date.textContent.match(/^[A-Za-z]+\s+(\d{1,2}),\s*\d{4}$/);
      date.dateTime = post.date + (day ? "-" + day[1].padStart(2, "0") : "");
    }
    if (date.textContent) facts.appendChild(date);
    const authoredRead = oldText.match(/Reading time:\s*(?:approximately\s+|about\s+)?(\d+)\s+minute/i);
    let minutes = authoredRead ? Number(authoredRead[1]) : Number(post.readingMinutes);
    if (!Number.isFinite(minutes) || minutes < 1) {
      const copy = article.cloneNode(true);
      copy.querySelectorAll("pre, script, style, svg, noscript, .lab-panel, .topology-lab").forEach(function (node) { node.remove(); });
      minutes = estimatedMinutes(copy.textContent);
    }
    facts.append(el("span", "", "Approx. " + minutes + " min read"));
    if (post.seriesPart) {
      const series = collectionNavigation(catalog, post).find(function (path) {
        return /series/i.test(path.collection.kind || "");
      });
      facts.append(el("span", "article-fact-pill", "Part " + post.seriesPart + (series ? " of " + series.count : "")));
    }
    if (post.type) facts.append(el("span", "article-fact-pill", post.type));
    if (post.level) facts.append(el("span", "article-fact-pill", post.level));
    metadata.appendChild(facts);
    if (Array.isArray(post.tags) && post.tags.length) {
      const tags = el("div", "article-tag-list");
      tags.setAttribute("role", "group");
      tags.setAttribute("aria-label", "Explore this article's tags");
      tags.append(el("span", "article-meta-label", "Tags"));
      post.tags.forEach(function (tag) { tags.append(filterLink("tag", tag, tag.replace(/-/g, " "))); });
      metadata.appendChild(tags);
    }
    if (post.prerequisites && post.prerequisites.length) {
      const prerequisites = el("p", "article-prerequisites");
      prerequisites.append(el("strong", "", "Suggested background: "));
      prerequisites.append(document.createTextNode(Array.isArray(post.prerequisites) ? post.prerequisites.join(" · ") : String(post.prerequisites)));
      metadata.appendChild(prerequisites);
    }
    if (oldMeta) {
      oldMeta.insertAdjacentElement("afterend", metadata);
      oldMeta.hidden = true;
    } else header.appendChild(metadata);
  }

  function addReadingPaths(column, article, post) {
    if (!post) return;
    const paths = collectionNavigation(catalog, post);
    const related = relatedPosts(catalog, post);
    if (!paths.length && !related.length) return;
    const section = el("section", "article-discovery");
    section.setAttribute("aria-labelledby", "article-discovery-title");
    const title = el("h2", "", "Continue exploring");
    title.id = "article-discovery-title";
    section.appendChild(title);
    const seen = new Set();
    paths.forEach(function (path) {
      const block = el("div", "article-collection");
      const header = el("div", "article-collection-heading");
      const label = path.collection.kind || "Collection";
      header.append(el("span", "article-collection-label", label + " · " + (path.index + 1) + " of " + path.count));
      header.append(internalLink(path.collection.path, path.collection.title));
      block.appendChild(header);
      const links = el("div", "article-series-links");
      if (path.previous) {
        const item = internalLink(path.previous.path, "", "article-series-link");
        item.append(el("span", "", "← Previous in reading order"), el("strong", "", path.previous.title));
        links.appendChild(item);
        seen.add(path.previous.id);
      }
      if (path.next) {
        const item = internalLink(path.next.path, "", "article-series-link");
        item.append(el("span", "", "Next in reading order →"), el("strong", "", path.next.title));
        links.appendChild(item);
        seen.add(path.next.id);
      }
      if (links.children.length) block.appendChild(links);
      section.appendChild(block);
    });
    if (related.length) {
      const list = el("div", "article-related-list");
      // Prefer complementary reading; if all related entries occur in the same series,
      // the curator's list still remains visible as a complete set.
      const complementary = related.filter(function (item) { return !seen.has(item.id); });
      const entries = complementary.length ? complementary : related;
      const subheading = el("h3", "", "Related articles");
      section.appendChild(subheading);
      entries.forEach(function (item) {
        const link = internalLink(item.path, "", "article-related-link");
        link.append(el("span", "article-related-meta", [item.type, item.level].filter(Boolean).join(" · ")));
        link.append(el("strong", "", item.title));
        if (item.excerpt) link.append(el("span", "article-related-excerpt", item.excerpt));
        list.appendChild(link);
      });
      section.appendChild(list);
    }
    const resourcePanel = column.querySelector("#reproducibility");
    (resourcePanel || article).insertAdjacentElement("afterend", section);
  }

  function enhance() {
    const article = document.querySelector("body.blog-post main article.section");
    if (!article || document.body.classList.contains("article-enhanced")) return;
    const container = article.parentElement;
    const header = container.querySelector(".page-header");
    if (!header) return;
    const post = currentPost(catalog, location.pathname);
    const headings = Array.from(article.children).filter(function (node) {
      return node.matches("h2, h3, .part-divider[id]");
    });
    const usedIds = new Set(Array.from(document.querySelectorAll("[id]")).map(function (node) { return node.id; }));
    const labels = headings.map(textOfHeading);

    // Static IDs are authored in the current pages. The same deterministic fallback
    // also makes new sections navigable when a future author starts from the template.
    headings.forEach(function (heading, index) {
      if (!heading.id) heading.id = uniqueId(labels[index], usedIds);
      if (!heading.matches("h2, h3")) return;
      const anchor = el("a", "article-permalink", "#");
      anchor.href = "#" + encodeURIComponent(heading.id);
      anchor.setAttribute("aria-label", "Permalink to " + labels[index]);
      heading.appendChild(anchor);
    });

    const toolbar = el("div", "article-toolbar");
    const trail = el("nav", "article-breadcrumbs");
    trail.setAttribute("aria-label", "Blog navigation");
    trail.append(internalLink("blog.html", "← All articles"), el("span", "", "/"), internalLink("blog/collections.html", "Collections"));
    if (document.getElementById("reproducibility")) {
      const resourcesLink = el("a", "article-resources-link", "Resources & citation");
      resourcesLink.href = "#reproducibility";
      trail.append(el("span", "", "/"), resourcesLink);
    }
    const toggle = el("button", "article-reading-toggle", "Reading mode");
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", "false");
    toolbar.append(trail, toggle);
    header.insertAdjacentElement("beforebegin", toolbar);
    addMetadata(header, post, article);

    const layout = el("div", "article-layout");
    const sidebar = el("aside", "article-sidebar");
    const column = el("div", "article-content-column");
    const afterHeader = Array.from(container.children).slice(Array.from(container.children).indexOf(header) + 1);
    layout.append(sidebar, column);
    container.appendChild(layout);
    afterHeader.forEach(function (child) { column.appendChild(child); });

    let contents = null;
    const tocLinks = [];
    if (headings.length) {
      contents = el("details", "article-contents");
      contents.open = media.matches;
      const summary = el("summary", "", "Contents");
      const toc = el("nav", "article-toc");
      toc.setAttribute("aria-label", "Article contents");
      const list = el("ul", "article-toc-list");
      headings.forEach(function (heading, index) {
        const item = el("li", heading.tagName === "H3" ? "article-toc-subsection" : "");
        const link = el("a", "", labels[index]);
        link.href = "#" + encodeURIComponent(heading.id);
        item.appendChild(link);
        list.appendChild(item);
        tocLinks.push(link);
        link.addEventListener("click", function () {
          if (!media.matches || document.body.classList.contains("article-reading-mode")) {
            contents.open = false;
            // Focus travels to the target rather than staying in a collapsed disclosure.
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
          }
        });
      });
      toc.appendChild(list);
      contents.append(summary, toc);
      sidebar.appendChild(contents);
      // Keep the original hand-built TOCs as the non-JS fallback.
      container.querySelectorAll(".post-toc, details.toc").forEach(function (node) { node.hidden = true; });
    } else sidebar.hidden = true;

    // Make wide equations/figures/code usable without horizontal page scrolling;
    // existing scroll wrappers are retained rather than nested.
    article.querySelectorAll("table").forEach(function (table) {
      const existing = table.closest(".table-scroll, .table-wrap, .article-table-wrap, .article-table-scroll");
      if (existing) {
        if (!existing.hasAttribute("tabindex")) existing.tabIndex = 0;
        if (!existing.hasAttribute("role")) existing.setAttribute("role", "region");
        if (!existing.hasAttribute("aria-label") && !existing.hasAttribute("aria-labelledby")) existing.setAttribute("aria-label", "Scrollable table");
        return;
      }
      const wrap = el("div", "article-table-scroll");
      wrap.tabIndex = 0;
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", "Scrollable table");
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
    addReadingPaths(column, article, post);

    const progress = el("div", "article-reading-progress");
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", "Article reading progress");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    const fill = el("div", "article-reading-progress-fill");
    progress.appendChild(fill);
    document.body.appendChild(progress);

    document.body.classList.add("article-enhanced");
    const siteHeader = document.querySelector(".site-header");
    let headerHeight = 0;
    let lastProgress = -1;
    let activeIndex = -1;
    let framePending = false;
    function measureHeader() {
      const siteHeight = siteHeader ? Math.round(siteHeader.getBoundingClientRect().height) : 0;
      const toolbarHeight = Math.round(toolbar.getBoundingClientRect().height);
      headerHeight = siteHeight + toolbarHeight;
      document.body.style.setProperty("--article-header-height", siteHeight + "px");
      document.body.style.setProperty("--article-toolbar-height", toolbarHeight + "px");
    }
    function update() {
      framePending = false;
      const rect = article.getBoundingClientRect();
      const percent = readingProgress(rect.top, rect.height, window.innerHeight, headerHeight);
      if (percent !== lastProgress) {
        fill.style.width = percent + "%";
        progress.setAttribute("aria-valuenow", String(percent));
        lastProgress = percent;
      }
      let next = -1;
      const threshold = headerHeight + Math.min(120, window.innerHeight * 0.18);
      headings.forEach(function (heading, i) {
        if (heading.getBoundingClientRect().top <= threshold) next = i;
      });
      if (next !== activeIndex) {
        if (activeIndex >= 0) tocLinks[activeIndex].removeAttribute("aria-current");
        if (next >= 0) tocLinks[next].setAttribute("aria-current", "location");
        activeIndex = next;
      }
    }
    function schedule() {
      if (!framePending) {
        framePending = true;
        requestAnimationFrame(update);
      }
    }
    function resize() { measureHeader(); schedule(); }
    function setReadingMode(enabled) {
      // Keep the paragraph or figure nearest the reading edge in roughly the
      // same position when the article changes width or the sticky nav hides.
      const readingEdge = headerHeight + 20;
      const marker = article.getBoundingClientRect().top < readingEdge
        ? Array.from(article.children).find(function (node) {
            const rect = node.getBoundingClientRect();
            return rect.bottom > readingEdge && rect.top < window.innerHeight;
          }) : null;
      const markerOffset = marker ? marker.getBoundingClientRect().top - headerHeight : 0;
      document.body.classList.toggle("article-reading-mode", enabled);
      const state = readingModeState(enabled, media.matches);
      toggle.setAttribute("aria-pressed", state.ariaPressed);
      toggle.textContent = state.label;
      if (contents) contents.open = state.contentsOpen;
      resize();
      if (marker) {
        const delta = marker.getBoundingClientRect().top - headerHeight - markerOffset;
        if (Math.abs(delta) > 1) window.scrollBy(0, delta);
      }
      // Focus remains on the visible toggle, whose fixed position makes closing
      // the mode possible from anywhere in a long article.
    }
    toggle.addEventListener("click", function () {
      setReadingMode(!document.body.classList.contains("article-reading-mode"));
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && document.body.classList.contains("article-reading-mode")) {
        setReadingMode(false);
        toggle.focus({ preventScroll: true });
      }
    });
    function mediaChanged() {
      if (contents) contents.open = media.matches && !document.body.classList.contains("article-reading-mode");
      resize();
    }
    if (typeof media.addEventListener === "function") media.addEventListener("change", mediaChanged);
    else media.addListener(mediaChanged);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("load", resize, { once: true });
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(resize);
      if (siteHeader) observer.observe(siteHeader);
      observer.observe(toolbar);
      observer.observe(article);
    }
    resize();
    update();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enhance, { once: true });
  else enhance();
})();
