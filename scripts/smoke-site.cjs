const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve('_site');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  } catch { res.writeHead(400).end(); }
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Test local functionality without sending requests to analytics or external providers.
    await page.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.jQuery);
    assert.equal(await page.locator('#home .dd-hero-photo img').count(), 1);
    await page.locator('#home .dd-hero-photo img').evaluate(img => img.decode());
    assert.equal(await page.locator('#home .flexslider, #home a[href*="gallery"]').count(), 0);
    assert.deepEqual((await page.locator('#navbar a').allTextContents()).map(x=>x.trim()), ['Home','About Me','Career','Education','Projects','Insights','Aviation','Connect']);
    assert.equal(await page.locator('#connect a').count(), 6);
    assert.equal(await page.locator('#education').getByText(/MBA|Master of Business Administration/i).count(), 0);
    assert.equal(await page.evaluate(() => jQuery.fn.jquery), '3.7.1');
    assert.equal(await page.locator('.position').innerText(), 'Technical Engineer Manager');
    assert.equal(await page.locator('#navbar a[href="/travels"], #navbar a[href="/gallery"]').count(), 0);
    assert.equal(await page.locator('#about .dd-profile-card').count(), 4);
    assert.equal(await page.locator('#about').getByText('Temporal', { exact: true }).count(), 1);
    assert.equal(await page.locator('#about').getByText('Airflow', { exact: true }).count(), 1);
    assert.equal(await page.locator('#projects .dd-project-card').count(), 2);
    assert.equal(await page.locator('#projects a[href="https://github.com/donofden/donofden.github.io"]').count(), 1);
    assert.equal(await page.locator('#projects a[href="/aviation/"]').count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://donofden.com/');
    assert.equal(await page.locator('script[src*="nanogallery"],script[src*="dataTables"],script[src*="owl.carousel"]').count(), 0);
    assert.equal(await page.locator('#about .dd-capability-grid').evaluate(el => getComputedStyle(el).display), 'grid');
    assert.equal(await page.locator('#experience .dd-career-list').first().evaluate(el => getComputedStyle(el).listStyleType), 'none');
    assert.equal(await page.locator('#experience .dd-career-item').count(), 11);
    assert.equal(await page.locator('#experience .dd-current-role').count(), 1);
    assert.match(await page.locator('#recognition').textContent(), /Delivering Exceptional Customer Experience/);
    const history = page.locator('#experience details');
    assert.equal(await history.getAttribute('open'), null);
    await history.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await history.evaluate(el => el.open), true);
    assert.equal(await history.locator('.dd-career-item:visible').count(), 8);
    await history.locator('summary').click();
    assert.equal(await history.evaluate(el => el.open), false);
    assert.equal(await page.locator('#education .dd-qualification').count(), 2);
    assert.match(await page.locator('#education .dd-qualification-flight').textContent(), /Student Pilot – Ulster Flying Club/);
    assert.match(await page.locator('#education .dd-qualification-flight').textContent(), /In progress/);
    const school = page.locator('#education details');
    await school.locator('summary').focus();
    await page.keyboard.press('Space');
    assert.equal(await school.evaluate(el => el.open), true);
    await school.locator('summary').click();
    assert.equal(await school.evaluate(el => el.open), false);
    await page.evaluate(() => window.scrollTo(0,0));
    await page.setViewportSize({ width: 320, height: 568 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
    await page.locator('.js-colorlib-nav-toggle').click();
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('offcanvas')), true);
    const drawer = page.locator('#colorlib-aside');
    await page.waitForFunction(() => document.querySelector('#colorlib-aside').getBoundingClientRect().left >= -1);
    assert.ok(await drawer.evaluate(el => el.scrollHeight > el.clientHeight), 'Small-screen drawer should be scrollable');
    await drawer.hover();
    await page.mouse.wheel(0, 1500);
    await page.waitForFunction(() => ['Instagram', 'Facebook'].every(label => {
      const link = document.querySelector('#colorlib-aside a[aria-label="' + label + '"]');
      const rect = link.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight;
    }));
    assert.ok(await drawer.evaluate(el => el.scrollTop > 0));
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('offcanvas')), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('offcanvas')), false);
    await page.goto(base + '/#%22%5D', { waitUntil: 'load' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(base + '/blog/', { waitUntil: 'load' });
    await page.locator('#insights-search').waitFor({ state: 'visible' });
    const cards = page.locator('.dd-insight-card');
    const blogLinks = await page.locator('.dd-insight-card h2 a').evaluateAll(anchors => anchors.map(anchor => anchor.href));
    assert.ok(blogLinks.length >= 21, 'Existing articles must remain available');
    assert.equal(await cards.count(), blogLinks.length);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://donofden.com/blog/');
    assert.equal(await page.locator('script[src*="nanogallery"],script[src*="dataTables"],script[src*="owl.carousel"]').count(), 0);
    for (const link of blogLinks) {
      assert.ok(link.startsWith(base + '/blog/'), 'Unexpected external blog route');
      assert.ok((await page.request.get(link)).ok(), 'Broken rendered blog route: ' + link);
    }
    await page.locator('#insights-search').fill('python');
    assert.ok(await page.locator('.dd-insight-card:visible').count() > 0);
    assert.ok(await page.locator('.dd-insight-card:visible').count() < blogLinks.length);
    await page.locator('#insights-search').fill('zzzznotanarticle');
    assert.equal(await page.locator('.dd-insight-card:visible').count(), 0);
    assert.ok(await page.locator('#insights-empty').isVisible());
    await page.locator('#insights-clear').click();
    assert.equal(await page.locator('.dd-insight-card:visible').count(), blogLinks.length);
    await page.locator('#insights-topic').selectOption('python');
    assert.ok(await page.locator('.dd-insight-card:visible').count() > 0);
    assert.ok(await page.locator('.dd-insight-card:visible').count() < blogLinks.length);
    await page.goto(base + '/blog/?tag=python', { waitUntil: 'load' });
    assert.equal(await page.locator('#insights-topic').inputValue(), 'python');
    await page.setViewportSize({ width: 320, height: 568 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
    await page.goto(blogLinks[0], { waitUntil: 'load' });
    assert.ok(await page.locator('.dd-article-header h1').isVisible());
    assert.equal(await page.locator('meta[property="og:type"]').getAttribute('content'), 'article');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), blogLinks[0].replace(base, 'https://donofden.com'));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
    assert.ok((await page.request.get(base + '/robots.txt')).ok());
    const sitemap = await page.request.get(base + '/sitemap.xml');
    assert.ok(sitemap.ok());
    const sitemapXml = await sitemap.text();
    assert.match(sitemapXml, /<loc>https:\/\/donofden\.com\/blog\//);
    assert.ok(sitemapXml.includes('<loc>https://donofden.com/aviation/</loc>'));
    assert.ok((await page.request.get(base + '/blog/atom.xml')).ok());
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(base + '/gallery/', { waitUntil: 'load' });
    await page.waitForFunction(() => !!jQuery.fn.nanogallery2 && document.querySelector('#nanogallery2').children.length > 0);
    await page.goto(base + '/', { waitUntil: 'load' });
    const aviationLink = page.locator('#navbar a[href="/aviation/"]');
    assert.equal(await aviationLink.count(), 1);
    assert.equal((await aviationLink.textContent()).trim(), 'Aviation');
    assert.equal(await aviationLink.locator('.fa-plane').count(), 1);
    assert.equal(await aviationLink.getAttribute('target'), '_blank');
    assert.equal(await aviationLink.getAttribute('rel'), 'noopener noreferrer');
    const [aviationTab] = await Promise.all([
      page.context().waitForEvent('page'),
      aviationLink.click()
    ]);
    await aviationTab.waitForURL(base + '/aviation/');
    await aviationTab.locator('.topic-grid').waitFor();
    assert.equal(page.url(), base + '/');
    await aviationTab.close();
    await page.goto(base + '/aviation/', { waitUntil: 'load' });
    // Match the current public navigation rather than freeze the topic count.
    const topicIds = await page.locator('.lesson').evaluateAll(lessons => lessons.map(lesson => lesson.id).sort());
    assert.ok(topicIds.length >= 6);
    assert.equal(new Set(topicIds).size, topicIds.length);
    const cardIds = await page.locator('.topic-card').evaluateAll(cards => cards.map(card => card.hash.slice(1)).sort());
    const navIds = await page.locator('#topic-list .nav-link:not([href="#home"])').evaluateAll(links => links.map(link => link.hash.slice(1)).sort());
    assert.deepEqual(cardIds, topicIds);
    assert.deepEqual(navIds, topicIds);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://donofden.com/aviation/');
    const assets = await page.locator('figure img, .animation-view').evaluateAll(elements => elements.map(el => el.getAttribute('src') || el.dataset.animation));
    assert.ok(assets.length > 0);
    for (const asset of new Set(assets)) {
      assert.match(asset, /^assets\/[a-z0-9-]+\.(png|gif)$/);
      assert.ok((await page.request.get(new URL(asset, base + '/aviation/').href)).ok(), 'Missing aviation asset: ' + asset);
    }
    await page.locator('.primary').click();
    await page.locator('#aerofoil').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#home').isVisible(), false);
    await page.locator('#aerofoil .animation summary').first().click();
    const motion = page.locator('#aerofoil .animation-view img').first();
    await motion.waitFor();
    await motion.evaluate(img => img.decode());
    await page.locator('#aerofoil .animation summary').first().click();
    await motion.waitFor({ state: 'detached' });
    await page.locator('#search').fill('suitcase');
    assert.match(await page.locator('#search-status').innerText(), /^[1-9]\d* topics? found$/);
    await page.locator('.nav-link[href="#forces"]').click();
    await page.locator('#forces').waitFor({ state: 'visible' });
    await page.locator('#forces .quiz summary').first().click();
    assert.equal(await page.locator('#forces .quiz details[open]').count(), 1);
    await page.locator('#search').fill('');
    await page.goto(base + '/aviation/#banking', { waitUntil: 'load' });
    await page.locator('#banking').waitFor({ state: 'visible' });
    assert.ok(await page.locator('#banking figure img').count() >= 4);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.menu-toggle').click();
    await page.locator('.nav-link[href="#home"]').click();
    await page.locator('#home').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#topic-navigation').isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
    await page.locator('.aircraft-top-link').click();
    await page.locator('#aircraft').waitFor({state:'visible'});
    assert.equal(await page.locator('[data-angle]').count(), 6);
    for (const button of await page.locator('[data-angle]').all()) {
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.ok(await page.locator('#aircraft-legend button').count() > 0);
      await page.locator('#aircraft-legend button').first().click();
      assert.equal(await page.locator('.aircraft-marker.selected').count(), 1);
    }
    await page.locator('#aircraft-labels').uncheck();
    assert.equal(await page.locator('#aircraft-legend').isVisible(), false);
    assert.equal(await page.locator('#aircraft-markers').isVisible(), false);
    await page.locator('#aircraft-labels').check();
    assert.equal(await page.locator('#aircraft-legend').isVisible(), true);
    assert.ok((await page.request.get(base + '/aviation/assets/c42-six-views.png')).ok());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
    // External traffic is blocked by the existing route handler. Verify consent and queued event payloads, not delivery to Google.
    assert.equal(await page.locator('#flightdeck-google-tag').count(), 0);
    await page.locator('#analytics-decline').click();
    await page.reload();
    assert.equal(await page.locator('#flightdeck-google-tag').count(), 0);
    assert.equal(await page.locator('#analytics-choice').isVisible(), false);
    await page.locator('#analytics-preferences').click();
    await page.locator('#analytics-accept').click();
    assert.equal(await page.locator('#flightdeck-google-tag').count(), 1);
    assert.match(await page.locator('#flightdeck-google-tag').getAttribute('src'), /G-NJ1QRCSFC3$/);
    await page.locator('[data-angle]').nth(1).click();
    await page.locator('#aircraft-legend button').first().click();
    await page.locator('.topbar a[href="#home"]').click();
    assert.ok(await page.evaluate(() => window.dataLayer.some(e => e[0]==='event' && e[1]==='flightdeck_topic_view' && e[2].topic_id==='home')));
    assert.ok(await page.evaluate(() => window.dataLayer.some(e => e[0]==='event' && e[1]==='flightdeck_aircraft_angle' && e[2].aircraft_angle==='top')));
    assert.ok(await page.evaluate(() => window.dataLayer.some(e => e[0]==='event' && e[1]==='flightdeck_aircraft_part')));
    await page.locator('#analytics-preferences').click();
    await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('#analytics-decline').click()]);
    assert.equal(await page.locator('#flightdeck-google-tag').count(), 0);
    assert.deepEqual(errors, [], 'Unexpected uncaught page errors');
    console.log('Passed: homepage, updated role, static hero, navigation, mobile menu, career disclosures, hash handling, Insights search/topics, article metadata, public projects, gallery plugin, FlightDeck navigation, search, animations, recall, deep links and mobile layout.');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
