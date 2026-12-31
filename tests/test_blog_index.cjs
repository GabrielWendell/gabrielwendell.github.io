"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { filterPosts, blankFilters, filtersFromUrl, urlWithFilters, slug } = require("../blog/index.js");
const scope = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../blog/catalog.js"),"utf8"),scope);
const allPosts = scope.window.BLOG_CATALOG.posts;
// Use the nine launch articles as the fixed behavior fixture, so adding a
// future article that matches a keyword does not invalidate these assertions.
const fixtureIds = new Set([
  "von-neumann-elephant-part-2", "von-neumann-elephant-part-1",
  "cnn_1d_vs_2d_time_series", "finite_field",
  "why-cant-i-take-my-underwear-off-topologically",
  "topological-representation-of-exoplanet-transits",
  "topological_stellar_spectra", "topological_light_curves", "welcome"
]);
const posts = allPosts.filter(post => fixtureIds.has(post.id));
const ids = results => Array.from(results, post => post.id);
test("blank filters expose every article in catalog order", () => {
  assert.equal(posts.length,9);
  assert.deepEqual(ids(filterPosts(allPosts, blankFilters())), ids(allPosts));
});
test("search matches title, description, tags and multiple terms without case sensitivity", () => {
  assert.deepEqual(ids(filterPosts(posts,{q:"FINITE FIELDS"})),["finite_field"]);
  assert.deepEqual(ids(filterPosts(posts,{q:"light curves persistent homology"})),["topological-representation-of-exoplanet-transits","topological_light_curves"]);
});
test("topics can match any declared topic, with independent format, level and tag facets", () => {
  const filters = {topic:"topology-and-geometry",format:"interactive-experiment",level:"advanced",tag:"persistent-homology"};
  assert.equal(slug("Topology & Geometry"), "topology-and-geometry");
  assert.deepEqual(ids(filterPosts(posts, filters)),["topological-representation-of-exoplanet-transits"]);
  assert.deepEqual(ids(filterPosts(posts,{tag:"cnn",topic:"machine-learning"})),["cnn_1d_vs_2d_time_series"]);
  assert.deepEqual(ids(filterPosts(posts,{tag:"not-real",q:"this deliberately matches nothing"})),[]);
});
test("shareable filter links round-trip, retaining unrelated params and hash", () => {
  const previous = new URL("https://example.org/blog.html?source=article#browse");
  const url = urlWithFilters(previous,{q:"stellar spectra",topic:"Astrophysics",level:"Advanced",format:"",tag:"persistent-homology"});
  assert.deepEqual(filtersFromUrl(url),{q:"stellar spectra",topic:"astrophysics",level:"advanced",format:"",tag:"persistent-homology"});
  assert.equal(url.hash,"#browse");
  assert.equal(url.searchParams.get("source"),"article");
  assert.equal(previous.searchParams.has("topic"),false);
  const reset = urlWithFilters(url,blankFilters());
  assert.equal(reset.search,"?source=article");
  assert.equal(reset.hash,"#browse");
});
test("article tag deep links work without other controls or markers", () => {
  const url = new URL("https://example.org/blog.html?tag=fourier-analysis");
  const filters = filtersFromUrl(url);
  assert.deepEqual(ids(filterPosts(posts,filters)),["von-neumann-elephant-part-2"]);
});
