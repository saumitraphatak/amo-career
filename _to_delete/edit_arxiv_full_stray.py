# -*- coding: ascii -*-
import io, sys

PATH = "pages/arxiv-digest.html"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

def replace_once(content, old, new, label):
    n = content.count(old)
    if n != 1:
        print("FAILED (%d matches, need 1): %s" % (n, label))
        sys.exit(1)
    return content.replace(old, new, 1)

MDOT = u"\u00b7"
STAR = u"\u2605"
STARO = u"\u2606"
LINK = u"\U0001f517"
ARROW = u"\u2192"
SAT = u"\U0001f4e1"

edits = []

# 1. RSS autodiscovery link in <head>
edits.append((
    '  <link rel="canonical" href="https://amotoolkit.com/pages/arxiv-digest.html">\n',
    '  <link rel="canonical" href="https://amotoolkit.com/pages/arxiv-digest.html">\n'
    '  <link rel="alternate" type="application/rss+xml" title="AMO Daily ' + ARROW + ' RSS feed" href="https://amotoolkit.com/feed-amo-daily.xml">\n',
    "head rss link"
))

# 2. CSS: pick card + sparkline, before </style>
old_css = (
    "    @media (max-width: 600px) {\n"
    "      .dg-view-toggle { margin-left: 0; }\n"
    "      .dg-list { grid-template-columns: 1fr; }\n"
    "      .dg-bar { padding: .75rem .8rem; }\n"
    "    }\n"
    "  </style>\n"
)
new_css = (
    "    @media (max-width: 600px) {\n"
    "      .dg-view-toggle { margin-left: 0; }\n"
    "      .dg-list { grid-template-columns: 1fr; }\n"
    "      .dg-bar { padding: .75rem .8rem; }\n"
    "    }\n"
    "\n"
    "    /* \"Pick of the day\" hero card */\n"
    "    .dg-card.pick { border-color: var(--dg); box-shadow: 0 0 0 2px var(--dg) inset; }\n"
    "    .dg-card.pick .dg-h { font-size: 1.14rem; }\n"
    "    .dg-pick-label { font-family: var(--font-mono); font-size: .68rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--dg-ink); background: var(--dg); display: inline-block; padding: .18rem .55rem; border-radius: 999px; margin-bottom: .5rem; }\n"
    "\n"
    "    /* Busiest-themes sparkline (This Week view) */\n"
    "    .dg-spark { margin-top: .9rem; padding-top: .8rem; border-top: 1px dashed var(--border); }\n"
    "    .dg-spark-title { font-family: var(--font-mono); font-size: .68rem; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--text-muted); margin-bottom: .5rem; }\n"
    "    .dg-spark-row { display: flex; align-items: center; gap: .5rem; width: 100%; background: none; border: none; padding: .22rem 0; cursor: pointer; font: inherit; color: inherit; text-align: left; }\n"
    "    .dg-spark-row:hover .dg-spark-label { color: var(--dg); }\n"
    "    .dg-spark-label { flex: 0 0 150px; font-size: .78rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n"
    "    .dg-spark-bar-track { flex: 1 1 auto; height: 8px; border-radius: 4px; background: var(--bg-surface); overflow: hidden; }\n"
    "    .dg-spark-bar { display: block; height: 100%; background: var(--dg); border-radius: 4px; }\n"
    "    .dg-spark-count { flex: 0 0 auto; font-family: var(--font-mono); font-size: .74rem; color: var(--text-muted); min-width: 1.4em; text-align: right; }\n"
    "    @media (max-width: 600px) {\n"
    "      .dg-spark-label { flex-basis: 110px; }\n"
    "    }\n"
    "  </style>\n"
)
edits.append((old_css, new_css, "css tail"))

print("script loaded ok, edits so far: %d" % len(edits))

# 3. cardHTML(it) -> cardHTML(it, isPick)
old_card = (
    "  function cardHTML(it) {\n"
    "    var isNews = it.kind === 'news';\n"
    "    var key = itemKey(it);\n"
    "    var isSaved = savedSet.has(key);\n"
    "    var href = isNews ? it.url : (it.doi ? 'https://doi.org/' + it.doi : 'https://arxiv.org/abs/' + it.id);\n"
    "    var badge = isNews\n"
    "      ? '<span class=\"dg-st news\">news</span>'\n"
    "      : '<span class=\"dg-st ' + it.st + '\">' + (it.st === 'peer' ? 'peer-reviewed' : 'preprint') + '</span>';\n"
    "    var method = inferMethod(it);\n"
    "    var methodBadge = method ? '<span class=\"dg-st ' + method.cls + '\">' + esc(method.label) + '</span>' : '';\n"
    "    var src = isNews\n"
    "      ? '<a class=\"src\" href=\"' + it.url + '\" target=\"_blank\" rel=\"noopener\">' + esc(it.source || 'Source') + ' " + ARROW + "</a>'\n"
    "      : ((it.doi ? '<a class=\"src\" href=\"https://doi.org/' + it.doi + '\" target=\"_blank\" rel=\"noopener\">Journal " + ARROW + "</a>' : '') +\n"
    "         (it.id ? '<a class=\"src\" href=\"https://arxiv.org/abs/' + it.id + '\" target=\"_blank\" rel=\"noopener\">arXiv:' + it.id + ' " + ARROW + "</a>' : ''));\n"
    "    var pages = (it.pages || []).map(function (k) {\n"
    "      var n = NAMES[k] || { name: k, icon: '' };\n"
    "      return '<a href=\"' + k + '.html\">' + n.icon + ' ' + esc(n.name) + '</a>';\n"
    "    }).join('');\n"
    "    var stats = extractStats(it);\n"
    "    var statsHTML = stats.length ? '<div class=\"dg-stats\">' + stats.map(function (st) { return '<span class=\"dg-stat-pill\">' + esc(st) + '</span>'; }).join('') + '</div>' : '';\n"
    "    var numBlock = it.num ? '<div class=\"dg-num\"><b>Key numbers.</b> ' + esc(it.num) + '</div>' : '';\n"
    "    var tagsLine = (it.tags || []).length ? '<div class=\"dg-card-tags\">' + (it.tags || []).map(function (t) { return '#' + esc(t); }).join(' " + MDOT + " ') + '</div>' : '';\n"
    "    var bodyInner = '<div class=\"dg-body\">' +\n"
    "      '<p><b>' + (isNews ? 'What happened.' : 'What they did.') + '</b> ' + esc(it.did) + '</p>' +\n"
    "      numBlock +\n"
    "      '<p><b>Why it matters.</b> ' + esc(it.why) + '</p>' +\n"
    "      tagsLine + '</div>';\n"
    "    var bodyHTML = (mode === 'compact')\n"
    "      ? '<details class=\"dg-details\"><summary>Read summary &amp; why it matters</summary>' + bodyInner + '</details>'\n"
    "      : bodyInner;\n"
    "    var bgLinks = pages ? '<span class=\"dg-bg-label\">Background:</span>' + pages : '';\n"
    "\n"
    "    return '<article class=\"dg-card ' + (isNews ? 'news' : it.st) + '\" id=\"' + esc(key) + '\">' +\n"
    "      '<div class=\"dg-meta-row\">' +\n"
    "        '<div class=\"dg-meta\">' + badge + methodBadge + '<span>' + esc(it.when) + '</span></div>' +\n"
    "        '<div class=\"dg-actions\">' +\n"
    "          '<button type=\"button\" class=\"dg-act\" data-copy=\"' + esc(key) + '\" title=\"Copy direct link\">" + LINK + "</button>' +\n"
    "          '<button type=\"button\" class=\"dg-act\" data-save=\"' + esc(key) + '\" aria-pressed=\"' + isSaved + '\" title=\"Save to local reading list\">' + (isSaved ? '" + STAR + " Saved' : '" + STARO + " Save') + '</button>' +\n"
    "        '</div>' +\n"
    "      '</div>' +\n"
    "      '<div class=\"dg-h\" role=\"heading\" aria-level=\"3\"><a href=\"' + href + '\" target=\"_blank\" rel=\"noopener\">' + esc(it.title) + '</a></div>' +\n"
    "      '<div class=\"dg-who\">' + esc(it.who) + '</div>' +\n"
    "      statsHTML +\n"
    "      bodyHTML +\n"
    "      '<div class=\"dg-links\">' + src + bgLinks + '</div>' +\n"
    "      '</article>';\n"
    "  }\n"
)
new_card = (
    "  function cardHTML(it, isPick) {\n"
    "    var isNews = it.kind === 'news';\n"
    "    var key = itemKey(it);\n"
    "    var isSaved = savedSet.has(key);\n"
    "    var href = isNews ? it.url : (it.doi ? 'https://doi.org/' + it.doi : 'https://arxiv.org/abs/' + it.id);\n"
    "    var badge = isNews\n"
    "      ? '<span class=\"dg-st news\">news</span>'\n"
    "      : '<span class=\"dg-st ' + it.st + '\">' + (it.st === 'peer' ? 'peer-reviewed' : 'preprint') + '</span>';\n"
    "    var method = inferMethod(it);\n"
    "    var methodBadge = method ? '<span class=\"dg-st ' + method.cls + '\">' + esc(method.label) + '</span>' : '';\n"
    "    var src = isNews\n"
    "      ? '<a class=\"src\" href=\"' + it.url + '\" target=\"_blank\" rel=\"noopener\">' + esc(it.source || 'Source') + ' " + ARROW + "</a>'\n"
    "      : ((it.doi ? '<a class=\"src\" href=\"https://doi.org/' + it.doi + '\" target=\"_blank\" rel=\"noopener\">Journal " + ARROW + "</a>' : '') +\n"
    "         (it.id ? '<a class=\"src\" href=\"https://arxiv.org/abs/' + it.id + '\" target=\"_blank\" rel=\"noopener\">arXiv:' + it.id + ' " + ARROW + "</a>' : ''));\n"
    "    var pages = (it.pages || []).map(function (k) {\n"
    "      var n = NAMES[k] || { name: k, icon: '' };\n"
    "      return '<a href=\"' + k + '.html\">' + n.icon + ' ' + esc(n.name) + '</a>';\n"
    "    }).join('');\n"
    "    var stats = extractStats(it);\n"
    "    var statsHTML = stats.length ? '<div class=\"dg-stats\">' + stats.map(function (st) { return '<span class=\"dg-stat-pill\">' + esc(st) + '</span>'; }).join('') + '</div>' : '';\n"
    "    var numBlock = it.num ? '<div class=\"dg-num\"><b>Key numbers.</b> ' + esc(it.num) + '</div>' : '';\n"
    "    var tagsLine = (it.tags || []).length ? '<div class=\"dg-card-tags\">' + (it.tags || []).map(function (t) { return '#' + esc(t); }).join(' " + MDOT + " ') + '</div>' : '';\n"
    "    var bodyInner = '<div class=\"dg-body\">' +\n"
    "      '<p><b>' + (isNews ? 'What happened.' : 'What they did.') + '</b> ' + esc(it.did) + '</p>' +\n"
    "      numBlock +\n"
    "      '<p><b>Why it matters.</b> ' + esc(it.why) + '</p>' +\n"
    "      tagsLine + '</div>';\n"
    "    var bodyHTML = (mode === 'compact')\n"
    "      ? '<details class=\"dg-details\"><summary>Read summary &amp; why it matters</summary>' + bodyInner + '</details>'\n"
    "      : bodyInner;\n"
    "    var bgLinks = pages ? '<span class=\"dg-bg-label\">Background:</span>' + pages : '';\n"
    "    var pickLabel = isPick ? '<div class=\"dg-pick-label\">" + STAR + " Today" + chr(0x27) + "s pick</div>' : '';\n"
    "\n"
    "    return '<article class=\"dg-card ' + (isNews ? 'news' : it.st) + (isPick ? ' pick' : '') + '\" id=\"' + esc(key) + '\">' +\n"
    "      pickLabel +\n"
    "      '<div class=\"dg-meta-row\">' +\n"
    "        '<div class=\"dg-meta\">' + badge + methodBadge + '<span>' + esc(it.when) + '</span></div>' +\n"
    "        '<div class=\"dg-actions\">' +\n"
    "          '<button type=\"button\" class=\"dg-act\" data-copy=\"' + esc(key) + '\" title=\"Copy direct link\">" + LINK + "</button>' +\n"
    "          '<button type=\"button\" class=\"dg-act\" data-save=\"' + esc(key) + '\" aria-pressed=\"' + isSaved + '\" title=\"Save to local reading list\">' + (isSaved ? '" + STAR + " Saved' : '" + STARO + " Save') + '</button>' +\n"
    "        '</div>' +\n"
    "      '</div>' +\n"
    "      '<div class=\"dg-h\" role=\"heading\" aria-level=\"3\"><a href=\"' + href + '\" target=\"_blank\" rel=\"noopener\">' + esc(it.title) + '</a></div>' +\n"
    "      '<div class=\"dg-who\">' + esc(it.who) + '</div>' +\n"
    "      statsHTML +\n"
    "      bodyHTML +\n"
    "      '<div class=\"dg-links\">' + src + bgLinks + '</div>' +\n"
    "      '</article>';\n"
    "  }\n"
)
edits.append((old_card, new_card, "cardHTML"))

# 4. sectionHTML(title, items) -> sectionHTML(title, items, allowPick)
old_section = (
    "  function sectionHTML(title, items) {\n"
    "    if (!items.length) return '';\n"
    "    var mins = estReadMinutes(items, '');\n"
    "    return '<div class=\"dg-section-title\" role=\"heading\" aria-level=\"2\">' + esc(title) +\n"
    "      '<span class=\"dg-count\">' + items.length + (items.length === 1 ? ' item' : ' items') + ' " + MDOT + " ~' + mins + ' min</span></div>' +\n"
    "      '<div class=\"dg-list\">' + items.map(cardHTML).join('') + '</div>';\n"
    "  }\n"
)
new_section = (
    "  function sectionHTML(title, items, allowPick) {\n"
    "    if (!items.length) return '';\n"
    "    var mins = estReadMinutes(items, '');\n"
    "    var cardsHTML = items.map(function (it, i) {\n"
    "      return cardHTML(it, !!(allowPick && i === 0));\n"
    "    }).join('');\n"
    "    return '<div class=\"dg-section-title\" role=\"heading\" aria-level=\"2\">' + esc(title) +\n"
    "      '<span class=\"dg-count\">' + items.length + (items.length === 1 ? ' item' : ' items') + ' " + MDOT + " ~' + mins + ' min</span></div>' +\n"
    "      '<div class=\"dg-list\">' + cardsHTML + '</div>';\n"
    "  }\n"
)
edits.append((old_section, new_section, "sectionHTML"))

# 5. sectionHTML call site in render()
old_call = "    var out = sectionHTML('Research', research) + sectionHTML('Industry & News', industry);\n"
new_call = "    var out = sectionHTML('Research', research, sec !== 'saved') + sectionHTML('Industry & News', industry, false);\n"
edits.append((old_call, new_call, "sectionHTML call site"))

print("script part 2 loaded ok, edits so far: %d" % len(edits))

# 6. Insert sparkHTML() function after weekLead computation, before VIEWS array
old_weeklead = (
    "  var weekLead = weekItems.length + ' items across ' + weekEds.length + ' editions: ' +\n"
    "    weekResearch.length + ' research papers (' + weekPeer + ' peer-reviewed, ' + weekPre + ' preprints) and ' +\n"
    "    weekNews + ' industry ' + (weekNews === 1 ? 'story' : 'stories') + '.' +\n"
    "    (topThemes.length ? ' Most active themes this week: ' + topThemes.join(', ') + '.' : '');\n"
    "\n"
    "  var VIEWS = [{\n"
)
new_weeklead = (
    "  var weekLead = weekItems.length + ' items across ' + weekEds.length + ' editions: ' +\n"
    "    weekResearch.length + ' research papers (' + weekPeer + ' peer-reviewed, ' + weekPre + ' preprints) and ' +\n"
    "    weekNews + ' industry ' + (weekNews === 1 ? 'story' : 'stories') + '.' +\n"
    "    (topThemes.length ? ' Most active themes this week: ' + topThemes.join(', ') + '.' : '');\n"
    "\n"
    "  function sparkHTML() {\n"
    "    var rows = BUCKETS.slice(1).map(function (b) {\n"
    "      return { key: b.key, label: b.label, count: themeCounts[b.label] || 0 };\n"
    "    }).filter(function (r) { return r.count > 0; })\n"
    "      .sort(function (a, b) { return b.count - a.count; });\n"
    "    if (!rows.length) return '';\n"
    "    var max = rows[0].count;\n"
    "    return '<div class=\"dg-spark\" role=\"group\" aria-label=\"Items per topic this week\">' +\n"
    "      '<div class=\"dg-spark-title\">Busiest themes this week</div>' +\n"
    "      rows.map(function (r) {\n"
    "        var pct = Math.max(8, Math.round((r.count / max) * 100));\n"
    "        return '<button type=\"button\" class=\"dg-spark-row\" data-bucket=\"' + esc(r.key) + '\" title=\"Filter to ' + esc(r.label) + '\">' +\n"
    "          '<span class=\"dg-spark-label\">' + esc(r.label) + '</span>' +\n"
    "          '<span class=\"dg-spark-bar-track\"><span class=\"dg-spark-bar\" style=\"width:' + pct + '%\"></span></span>' +\n"
    "          '<span class=\"dg-spark-count\">' + r.count + '</span>' +\n"
    "        '</button>';\n"
    "      }).join('') +\n"
    "    '</div>';\n"
    "  }\n"
    "\n"
    "  var VIEWS = [{\n"
)
edits.append((old_weeklead, new_weeklead, "sparkHTML function insertion"))

# 7. render(): append sparkline to dgTheme block + wire click handlers
old_render_theme = (
    "      var latestHtml = view.isWeek\n"
    "        ? '<div class=\"dg-latest-note\"><strong>Latest (' + esc(view.latestDate) + '):</strong> ' + esc(view.latestLead) +\n"
    "          ' <button type=\"button\" id=\"dgJumpLatest\">Open full ' + esc(view.latestDate) + ' edition " + ARROW + "</button></div>'\n"
    "        : '';\n"
    "      $('dgTheme').innerHTML =\n"
    "        '<div class=\"dg-theme-head\">' +\n"
    "          '<div class=\"dg-th\" role=\"heading\" aria-level=\"2\">' + esc(view.label) + '</div>' +\n"
    "          '<div class=\"dg-theme-stats\">' + view.items.length + ' items " + MDOT + " ~' + estReadMinutes(view.items, view.lead) + ' min full read</div>' +\n"
    "        '</div>' +\n"
    "        '<p>' + esc(view.lead) + '</p>' +\n"
    "        latestHtml +\n"
    "        '<p class=\"dg-theme-foot\">Last checked ' + esc(view.checked) + '. New editions every morning. Saved bookmarks stay local in your browser.</p>';\n"
    "      var jl = $('dgJumpLatest');\n"
    "      if (jl) {\n"
    "        jl.addEventListener('click', function () {\n"
    "          view = VIEWS[1];\n"
    "          sel.value = 1;\n"
    "          bucket = 'all'; topic = 'all'; sec = 'all';\n"
    "          try { var u = new URL(location.href); u.searchParams.set('edition', view.key); history.replaceState(null, '', u); } catch (e) {}\n"
    "          render();\n"
    "        });\n"
    "      }\n"
    "    }\n"
)
new_render_theme = (
    "      var latestHtml = view.isWeek\n"
    "        ? '<div class=\"dg-latest-note\"><strong>Latest (' + esc(view.latestDate) + '):</strong> ' + esc(view.latestLead) +\n"
    "          ' <button type=\"button\" id=\"dgJumpLatest\">Open full ' + esc(view.latestDate) + ' edition " + ARROW + "</button></div>'\n"
    "        : '';\n"
    "      var sparkHtml = view.isWeek ? sparkHTML() : '';\n"
    "      $('dgTheme').innerHTML =\n"
    "        '<div class=\"dg-theme-head\">' +\n"
    "          '<div class=\"dg-th\" role=\"heading\" aria-level=\"2\">' + esc(view.label) + '</div>' +\n"
    "          '<div class=\"dg-theme-stats\">' + view.items.length + ' items " + MDOT + " ~' + estReadMinutes(view.items, view.lead) + ' min full read</div>' +\n"
    "        '</div>' +\n"
    "        '<p>' + esc(view.lead) + '</p>' +\n"
    "        latestHtml +\n"
    "        sparkHtml +\n"
    "        '<p class=\"dg-theme-foot\">Last checked ' + esc(view.checked) + '. New editions every morning. Saved bookmarks stay local in your browser.</p>';\n"
    "      var jl = $('dgJumpLatest');\n"
    "      if (jl) {\n"
    "        jl.addEventListener('click', function () {\n"
    "          view = VIEWS[1];\n"
    "          sel.value = 1;\n"
    "          bucket = 'all'; topic = 'all'; sec = 'all';\n"
    "          try { var u = new URL(location.href); u.searchParams.set('edition', view.key); history.replaceState(null, '', u); } catch (e) {}\n"
    "          render();\n"
    "        });\n"
    "      }\n"
    "      $('dgTheme').querySelectorAll('.dg-spark-row').forEach(function (b) {\n"
    "        b.addEventListener('click', function () {\n"
    "          bucket = b.getAttribute('data-bucket');\n"
    "          topic = 'all';\n"
    "          render();\n"
    "        });\n"
    "      });\n"
    "    }\n"
)
edits.append((old_render_theme, new_render_theme, "render dgTheme spark wiring"))

# 8. Visible RSS link in dgStamp
old_stamp = "  $('dgStamp').innerHTML = 'Updated every morning " + MDOT + " latest ' + esc(newest.date) + ' " + MDOT + " <a href=\"#method\">how it" + chr(0x27) + "s put together</a>';\n"
new_stamp = "  $('dgStamp').innerHTML = 'Updated every morning " + MDOT + " latest ' + esc(newest.date) + ' " + MDOT + " <a href=\"#method\">how it" + chr(0x27) + "s put together</a> " + MDOT + " <a href=\"https://amotoolkit.com/feed-amo-daily.xml\">" + SAT + " RSS</a>';\n"
edits.append((old_stamp, new_stamp, "dgStamp rss link"))

print("script part 3 loaded ok, edits so far: %d" % len(edits))

# ---- apply all edits ----
for old, new, label in edits:
    content = replace_once(content, old, new, label)

with io.open(PATH, "w", encoding="utf-8") as f:
    f.write(content)

print("ALL %d EDITS APPLIED OK" % len(edits))
