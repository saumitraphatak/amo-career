#!/usr/bin/env node
/*
 * Builds the static RSS feed for the AMO Daily page (pages/arxiv-digest.html).
 *
 * The page's `EDITIONS` data lives as a JS array literal embedded in the HTML
 * (not JSON — unquoted keys, single-quoted strings, Unicode escapes), so we
 * extract the literal text and evaluate it with `Function(...)` rather than
 * JSON.parse. This script never touches the EDITIONS literal or the rest of
 * the page; it only reads the page and writes a separate feed-amo-daily.xml
 * at the repo root.
 *
 * Run after any edit to EDITIONS in pages/arxiv-digest.html:
 *   node scripts/build_feed.js
 */
'use strict';

var fs = require('fs');
var path = require('path');

var ROOT = path.resolve(__dirname, '..');
var PAGE_PATH = path.join(ROOT, 'pages', 'arxiv-digest.html');
var FEED_PATH = path.join(ROOT, 'feed-amo-daily.xml');
var SITE_URL = 'https://amotoolkit.com';
var PAGE_URL = SITE_URL + '/pages/arxiv-digest.html';
var FEED_URL = SITE_URL + '/feed-amo-daily.xml';

function readEditions(html) {
  var marker = 'var EDITIONS = ';
  var start = html.indexOf(marker);
  if (start === -1) throw new Error('Could not find "var EDITIONS = " in ' + PAGE_PATH);
  var end = html.indexOf('\n\n(function', start);
  if (end === -1) throw new Error('Could not find end of EDITIONS literal (expected "\\n\\n(function" after it)');
  var literal = html.slice(start, end);
  // eslint-disable-next-line no-new-func
  return Function('"use strict"; ' + literal + '; return EDITIONS;')();
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cdata(s) {
  return '<![CDATA[' + String(s == null ? '' : s).replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
}

// RFC 822 date at a fixed morning time (09:00 America/Denver = 15:00 or 16:00 UTC
// depending on DST; we use a fixed UTC offset of -07:00 for simplicity and
// consistency across the year, which is accurate enough for a daily digest feed).
function rfc822(dateStr) {
  // dateStr like '2026-12-30'
  var d = new Date(dateStr + 'T16:00:00Z');
  return d.toUTCString();
}

function itemKey(it) {
  if (it.id) return 'arxiv-' + it.id;
  if (it.doi) return 'doi-' + it.doi.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return 'news-' + String(it.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
}

function itemLink(it) {
  if (it.kind === 'news') return it.url;
  if (it.doi) return 'https://doi.org/' + it.doi;
  if (it.id) return 'https://arxiv.org/abs/' + it.id;
  return PAGE_URL;
}

function buildDescription(it) {
  var parts = [];
  parts.push('<p><strong>' + esc(it.kind === 'news' ? 'What happened.' : 'What they did.') + '</strong> ' + esc(it.did) + '</p>');
  if (it.num) parts.push('<p><strong>Key numbers.</strong> ' + esc(it.num) + '</p>');
  parts.push('<p><strong>Why it matters.</strong> ' + esc(it.why) + '</p>');
  return parts.join('');
}

function buildItemXML(it, edition) {
  var title = esc(it.title);
  var link = itemLink(it);
  var guid = itemKey(it) + '-' + edition.id;
  var pubDate = rfc822(edition.id);
  var categories = (it.tags || []).map(function (t) {
    return '    <category>' + esc(t) + '</category>';
  }).join('\n');
  return (
    '  <item>\n' +
    '    <title>' + title + '</title>\n' +
    '    <link>' + esc(link) + '</link>\n' +
    '    <guid isPermaLink="false">' + esc(guid) + '</guid>\n' +
    '    <pubDate>' + pubDate + '</pubDate>\n' +
    (categories ? categories + '\n' : '') +
    '    <description>' + cdata(buildDescription(it)) + '</description>\n' +
    '  </item>\n'
  );
}

function buildFeedXML(editions) {
  var now = new Date().toUTCString();
  var itemsXML = [];
  editions.forEach(function (edition) {
    (edition.items || []).forEach(function (it) {
      itemsXML.push(buildItemXML(it, edition));
    });
  });
  // Newest edition's items first (EDITIONS[0] is already the newest; preserve that order).
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n' +
    '<channel>\n' +
    '  <title>AMO Daily &#8212; AMO Toolkit</title>\n' +
    '  <link>' + PAGE_URL + '</link>\n' +
    '  <atom:link href="' + FEED_URL + '" rel="self" type="application/rss+xml" />\n' +
    '  <description>Daily digest of neutral-atom and AMO-physics papers and industry news, from AMO Toolkit.</description>\n' +
    '  <language>en-us</language>\n' +
    '  <lastBuildDate>' + now + '</lastBuildDate>\n' +
    itemsXML.join('') +
    '</channel>\n' +
    '</rss>\n'
  );
}

function main() {
  var html = fs.readFileSync(PAGE_PATH, 'utf8');
  var editions = readEditions(html);
  var xml = buildFeedXML(editions);
  fs.writeFileSync(FEED_PATH, xml, 'utf8');
  var itemCount = editions.reduce(function (n, e) { return n + (e.items || []).length; }, 0);
  console.log('Wrote ' + FEED_PATH + ' (' + editions.length + ' editions, ' + itemCount + ' items)');
}

main();
