/* Dependency-free checks for article anchor/navigation and reading helpers,
   plus the enhancement's static integration into all published articles. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const root = path.resolve(__dirname, '..');
const helpers = require('../blog/article.js');
const catalogContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'blog/catalog.js'), 'utf8'), catalogContext);
const catalog = JSON.parse(JSON.stringify(catalogContext.window.BLOG_CATALOG));

test('heading IDs are deterministic, unique and safe for deep links', () => {
  const used = new Set(['section-references']);
  assert.equal(helpers.slugify('3. Möbius inversion & exact counting'), 'section-3-mobius-inversion-exact-counting');
  assert.equal(helpers.uniqueId('References', used), 'section-references-2');
  assert.equal(helpers.uniqueId('References', used), 'section-references-3');
  assert.equal(helpers.cleanHeading('Over $\\mathbb{F}_p$'), 'Over F_p');
});

test('every article resolves the catalog in root, local or subdirectory hosting', () => {
  for (const post of catalog.posts) {
    assert.equal(helpers.currentPost(catalog, '/' + post.path).id, post.id);
    assert.equal(helpers.currentPost(catalog, '/prefix/' + post.path).id, post.id);
  }
  assert.equal(helpers.currentPost(catalog, '/blog/post-template.html'), null);
});

test('related articles are real, unique and never self-referential', () => {
  for (const post of catalog.posts) {
    const related = helpers.relatedPosts(catalog, post);
    const ids = related.map(p => p.id);
    assert.ok(ids.length > 0, post.id);
    assert.equal(ids.length, new Set(ids).size, post.id);
    assert.ok(!ids.includes(post.id), post.id);
    for (const item of related) assert.ok(fs.existsSync(path.join(root, item.path)));
  }
});

test('series order is preserved in both directions; thematic reading order is separate', () => {
  const first = catalog.posts.find(p => p.id === 'von-neumann-elephant-part-1');
  const second = catalog.posts.find(p => p.id === 'von-neumann-elephant-part-2');
  const firstPath = helpers.collectionNavigation(catalog, first).find(p => p.collection.id === 'von-neumann-elephant');
  const secondPath = helpers.collectionNavigation(catalog, second).find(p => p.collection.id === 'von-neumann-elephant');
  assert.equal(firstPath.previous, null);
  assert.equal(firstPath.next.id, second.id);
  assert.equal(secondPath.previous.id, first.id);
  assert.equal(secondPath.next, null);
  assert.equal(firstPath.count, 2);
  for (const post of catalog.posts) {
    for (const order of helpers.collectionNavigation(catalog, post)) {
      assert.equal(order.collection.postIds[order.index], post.id);
      assert.ok(fs.existsSync(path.join(root, order.collection.path)));
    }
  }
});

test('progress is bounded, respects sticky navigation and reaches article end', () => {
  assert.equal(helpers.readingProgress(500, 1800, 800, 100), 0);
  assert.equal(helpers.readingProgress(100, 1800, 800, 100), 0);
  assert.equal(helpers.readingProgress(-450, 1800, 800, 100), 50);
  assert.equal(helpers.readingProgress(-1000, 1800, 800, 100), 100);
  assert.equal(helpers.readingProgress(-5000, 1800, 800, 100), 100);
  assert.equal(helpers.readingProgress(200, 400, 800, 100), 100);
});

test('reading mode can be exited and contents obey desktop/mobile defaults', () => {
  assert.deepEqual(helpers.readingModeState(false, true),
    {label:'Reading mode', ariaPressed:'false', contentsOpen:true});
  assert.deepEqual(helpers.readingModeState(true, true),
    {label:'Exit reading mode', ariaPressed:'true', contentsOpen:false});
  assert.deepEqual(helpers.readingModeState(false, false),
    {label:'Reading mode', ariaPressed:'false', contentsOpen:false});
  assert.equal(helpers.estimatedMinutes(''), 1);
  assert.equal(helpers.estimatedMinutes('word '.repeat(181)), 2);
});

test('all published posts and the starter have shared assets, accessible skip target and stable IDs', () => {
  const files = catalog.posts.map(p => p.path).concat('blog/post-template.html');
  assert.ok(files.length >= 11);
  assert.ok(files.includes("blog/can-a-fluid-solve-a-maze.html"));
  for (const file of files) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(source, /href="article\.css"/, file);
    assert.match(source, /src="catalog\.js" defer/, file);
    assert.match(source, /src="article\.js" defer/, file);
    assert.match(source, /href="\.\.\/mascot\/mascot\.css"/, file);
    assert.match(source, /src="\.\.\/mascot\/mascot\.js"/, file);
    assert.match(source, /<main[^>]*\bid="main-content"/, file);
    assert.match(source, /class="skip-link" href="#main-content"/, file);
    const article = source.match(/<article\b[^>]*>([\s\S]*?)<\/article>/);
    assert.ok(article, file);
    for (const heading of article[1].matchAll(/<h[23](?:\s[^>]*?)?>/g)) {
      assert.match(heading[0], /\bid="[^"]+"/, file);
    }
    assert.match(source, /aria-current="page">Blog/, file);
  }
});
