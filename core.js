function strip(s) { return String(s || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function meta(html, name) { var a = new RegExp('<meta[^>]+(?:name|property)=["\']' + name + '["\'][^>]*content=["\']([^"\']*)["\']', 'i').exec(html) || new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:name|property)=["\']' + name + '["\']', 'i').exec(html); return a ? a[1] : null; }
function audit(html) {
  var out = [], add = function (sev, rule, msg) { out.push({ sev: sev, rule: rule, msg: msg }); }, body = strip(html);
  var robots = meta(html, 'robots'); if (robots && /noindex/i.test(robots)) add('high', 'Hidden from search', 'A robots meta tag says "' + robots + '". Remove it or Google will never list the site.');
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) add('high', 'Mobile', 'No viewport meta tag, so phones will show a shrunken desktop page.');
  var title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1]; title = title ? strip(title) : '';
  if (!title) add('high', 'Title', 'No page title.'); else if (/^(untitled|home|document|new page)$/i.test(title)) add('medium', 'Title', 'The title is the default "' + title + '".');
  if (!meta(html, 'description')) add('medium', 'Description', 'No meta description, so search results will show random page text.');
  if (!meta(html, 'og:title') || !meta(html, 'og:image')) add('low', 'Sharing', 'Missing og:title or og:image, so links shared on WhatsApp or social show up bare.');
  if (!/<link[^>]+rel=["'](?:shortcut )?icon["']/i.test(html)) add('low', 'Favicon', 'No favicon link.');
  if (!/<html[^>]+lang=/i.test(html)) add('low', 'Language', 'No lang attribute on the html element.');
  if (/lorem ipsum|your (?:text|title|company|name) here|insert (?:text|image)|coming soon|\btodo\b|placeholder text/i.test(body)) add('high', 'Placeholder text', 'The page still contains placeholder copy.');
  if (/example\.com|yourdomain\.|yourcompany|test@test/i.test(html)) add('medium', 'Placeholder links', 'Found example.com or a placeholder email or domain.');
  if (!/href=["'](?:mailto:|tel:)/i.test(html) && !/<form\b/i.test(html) && !/wa\.me\/|api\.whatsapp\.com/i.test(html)) add('high', 'Contact', 'No email link, phone link, WhatsApp link or form. Visitors cannot reach the business.');
  var dead = (html.match(/<a\b[^>]*href=["']#["'][^>]*>/gi) || []).length; if (dead) add('medium', 'Dead links', dead + ' link(s) point to "#" and go nowhere.');
  var mixed = (html.match(/(?:src|href)=["']http:\/\/[^"']+["']/gi) || []).filter(function (x) { return !/localhost|xmlns/.test(x); }); if (mixed.length) add('medium', 'Mixed content', mixed.length + ' resource(s) load over http and will be blocked on https.');
  var h1 = (html.match(/<h1\b/gi) || []).length; if (h1 !== 1) add('low', 'Headings', h1 ? h1 + ' H1 tags. Use one.' : 'No H1 heading.');
  var imgs = html.match(/<img\b[^>]*>/gi) || [], noAlt = imgs.filter(function (i) { return !/\balt=/i.test(i); }).length; if (noAlt) add('low', 'Images', noAlt + ' image(s) have no alt text.');
  var w = { high: 3, medium: 2, low: 1 }, pts = 0; out.forEach(function (o) { pts += w[o.sev]; });
  var high = out.filter(function (o) { return o.sev === 'high'; }).length;
  return { findings: out, verdict: high ? 'Not ready' : out.length > 3 ? 'Almost ready' : 'Ready', high: high };
}
function run(inputs) {
  if (!inputs[0].trim()) return { error: 'Paste the page HTML.' };
  var a = audit(inputs[0]), c = { high: 0, medium: 0, low: 0 }; a.findings.forEach(function (f) { c[f.sev]++; });
  return { stats: [['verdict', a.verdict], ['must fix', c.high], ['should fix', c.medium], ['nice to fix', c.low]], items: a.findings.length ? a.findings.map(function (f) { return { sev: f.sev, title: f.rule, text: f.msg }; }) : [{ sev: 'ok', title: 'Nothing found', text: 'The launch basics are in place.' }] };
}
var SAMPLE_INPUTS = ['<html><head><title>Home</title><meta name="robots" content="noindex, nofollow"><link rel="stylesheet" href="http://cdn.example.com/site.css"></head><body><h1>Sharma Interiors</h1><h1>Welcome</h1><p>Lorem ipsum dolor sit amet.</p><a href="#">Our work</a><a href="#">Pricing</a><img src="hero.jpg"><footer>Coming soon: contact details</footer></body></html>'];
