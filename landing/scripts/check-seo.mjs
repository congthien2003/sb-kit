import assert from 'node:assert/strict';

const baseUrl = (process.argv[2] || 'http://localhost:3200').replace(/\/$/, '');
const locales = ['en', 'vi'];
const EN_TITLE = 'sb-kit – Agent Skills & Workflows for AI Coding Agents';

async function getText(path) {
  const response = await fetch(`${baseUrl}${path}`);
  assert.equal(response.status, 200, `${path} returned ${response.status}`);
  return response.text();
}

function decode(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function textOf(html) {
  return decode(html.replace(/<[^>]*>/g, '')).trim();
}

function pageParts(html) {
  const title = html.match(/<title>([^<]*)<\/title>/);
  const description = html.match(/<meta name="description" content="([^"]*)"/);
  assert.ok(title, 'missing <title>');
  assert.ok(description, 'missing meta description');
  return { title: decode(title[1]), description: decode(description[1]) };
}

const pages = {};

for (const locale of locales) {
  const path = `/${locale}`;
  const html = await getText(path);
  const { title, description } = pageParts(html);
  pages[locale] = { title, description };

  assert.ok(title.length <= 60, `${path} title is ${title.length} chars`);
  assert.ok(
    description.length >= 120 && description.length <= 160,
    `${path} description is ${description.length} chars`,
  );

  const h1s = html.match(/<h1[\s>]/g) || [];
  assert.equal(h1s.length, 1, `${path} has ${h1s.length} <h1>`);
  const h1 = textOf(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]).toLowerCase();
  assert.ok(h1.includes('agent'), `${path} h1 lacks "agent": ${h1}`);
  assert.ok(
    h1.includes('workflow') || h1.includes('quy trình'),
    `${path} h1 lacks workflow keyword: ${h1}`,
  );

  const ld = [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ];
  assert.equal(ld.length, 1, `${path} has ${ld.length} JSON-LD scripts`);
  assert.ok(!ld[0][1].includes('<'), `${path} JSON-LD has a raw "<"`);
  const data = JSON.parse(ld[0][1]);
  assert.equal(data['@type'], 'SoftwareApplication');
  assert.equal(data.inLanguage, locale);
  assert.ok(
    data.url.startsWith(new URL(baseUrl).origin),
    `${path} JSON-LD url is ${data.url}`,
  );

  assert.ok(html.includes('id="faq"'), `${path} has no FAQ section`);
  const faq = html.slice(html.indexOf('id="faq"'));
  const faqEnd = faq.indexOf('</section>');
  const faqQuestions = (faq.slice(0, faqEnd).match(/<h3[\s>]/g) || []).length;
  assert.ok(faqQuestions >= 4, `${path} FAQ has ${faqQuestions} questions`);

  assert.match(html, /<link rel="canonical"/, `${path} lost canonical`);
  assert.match(
    html,
    /hrefLang="en"|hreflang="en"/i,
    `${path} lost hreflang en`,
  );
  assert.match(
    html,
    /hrefLang="vi"|hreflang="vi"/i,
    `${path} lost hreflang vi`,
  );
}

assert.equal(pages.en.title, EN_TITLE, 'en title copy');
assert.notEqual(pages.vi.title, pages.en.title, 'vi title is not localized');
assert.notEqual(
  pages.vi.description,
  pages.en.description,
  'vi description is not localized',
);
assert.match(
  pages.vi.description,
  /[à-ỹ]/i,
  'vi description has no diacritics',
);

const sitemap = await getText('/sitemap.xml');
assert.match(sitemap, /<lastmod>/, 'sitemap has no lastmod');
assert.match(sitemap, /hreflang="en"/, 'sitemap lost en alternate');
assert.match(sitemap, /hreflang="vi"/, 'sitemap lost vi alternate');

const robots = await getText('/robots.txt');
assert.match(robots, /Disallow: \/api\//, 'robots does not block /api/');
assert.match(robots, /Sitemap: /, 'robots has no Sitemap line');

console.log('SEO checks passed for', baseUrl);
