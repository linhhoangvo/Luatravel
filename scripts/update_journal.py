"""Refresh static journal metadata and rebuild the searchable card data and sitemap.

Run from the checkout with: python3 scripts/update_journal.py
"""
from datetime import date
from html import escape, unescape
import json
from pathlib import Path
import re
from urllib.parse import quote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_ORIGIN = "https://luawellnesstravel.com"
PAGES_ORIGIN = "https://linhhoangvo.github.io/Luatravel"
BRAND = "Lúa Wellness Travel"
JOURNAL = "Travel Journal"
REDIRECTS = {
    "journal-ninh-binh-attractions-what-to-combine-in-one-or-two-days.html":
        "journal-ninh-binh-travel-guide-trang-an-tam-coc-and-two-day-plans.html",
}
TOPICS = (
    "Hoi An & Central", "Northern Vietnam", "Southern & Beaches", "Wellness",
    "Honeymoon & Couples", "Planning & Practical", "Food & Culture",
)

# Categories are ordered: the first is the visible label, all are filterable.
POSTS = {
    183: ((6, 0), "Find handmade souvenirs in Hoi An, from folding lanterns to Thanh Ha pottery. Learn where to shop, what village entry costs and how to spot local work."),
    182: ((6, 0), "Plan an evening in Hoi An around local food, the night market and a riverside walk."),
    181: ((0,), "Follow the Thu Bon waterfront in Hoi An and decide where to walk or take a short boat ride."),
    180: ((0, 6), "Explore Hoi An’s countryside by bicycle or car, with village stops and a meal along the way."),
    179: ((6, 0), "Plan a morning food tour in Hoi An with time for the market, local dishes and Vietnamese coffee."),
    178: ((6, 0), "Learn how Vietnamese phin coffee is brewed and what to order in Hoi An and beyond."),
    177: ((6,), "Learn what Vietnamese calligraphy characters mean and what to expect in a hands-on workshop."),
    176: ((6, 0), "Find out what a two-hour calligraphy and tea experience in Hoi An includes and who it suits."),
    175: ((3, 5), "Plan a private Vietnam wellness trip from the US and compare where a retreat fits into your itinerary."),
    174: ((5,), "Plan a first Vietnam trip from the US, from choosing a route to arranging flights and local transfers."),
    173: ((4, 2), "Compare Vietnam beach resorts for a honeymoon by location, villa privacy and how easily they fit your route."),
    172: ((5,), "Compare 10- and 14-day Vietnam itineraries and see where four extra days can make the biggest difference."),
    171: ((5,), "Plan a Vietnam trip from Europe, with advice on flight routes, entry requirements and pacing a two-week itinerary."),
    170: ((5,), "Plan a 10- to 14-day Vietnam trip from the UK with advice on flights, hotel budgets and routing."),
    169: ((4, 5), "Plan a Vietnam honeymoon from Australia with advice on arrival routes, beach seasons and how to pace your stay."),
    168: ((3, 5), "Compare Vietnam wellness retreats for Australian travellers by programme format, inclusions and trip length."),
    167: ((4, 0), "Compare Hoi An and Da Nang for a honeymoon by beach access, evenings in town and experiences for couples."),
    166: ((6, 0), "Decide whether to visit Khe Sanh coffee country from Hue and how to build the stop into your route."),
    165: ((0, 6), "Explore Quang Tri through historic sites, local food and coffee stops that fit into a Central Vietnam route."),
    164: ((4, 0), "Plan a seven-day Central Vietnam trip for couples through Da Nang, Hoi An and Hue."),
    163: ((0, 6), "Plan a stay in Hue around imperial sites, local dishes and the right neighbourhood for your trip."),
    162: ((1,), "Plan a first visit to Pu Luong with advice on rice terrace seasons, walks and where to spend two nights."),
    161: ((1,), "Plan three days in Mu Cang Chai around rice terraces, scenic routes and the best time for your visit."),
    160: ((0,), "Plan two nights in Phong Nha and compare cave visits, lodge locations and travel times."),
    159: ((3, 0), "Build a quieter Hoi An stay around spa time, countryside outings and a base that fits your plans."),
    158: ((0, 2), "Compare private pool villas in Da Nang and Hoi An by beach access, room details and daily travel time."),
    157: ((1,), "Plan two nights in Moc Chau with time for tea hills, farms and seasonal flowers or strawberries."),
    156: ((4, 1), "Plan a seven-day northern Vietnam trip for couples through Hanoi, Ninh Binh and Ha Long Bay."),
    155: ((1,), "Find where to stay in Mu Cang Chai by comparing terrace views, room comfort and road access."),
    154: ((1, 5), "Compare Mai Chau and Pu Luong by season to find the right time for rice fields, walking and quieter stays."),
    153: ((1,), "Compare Mai Chau, Pu Luong and Sapa by travel time, walking options and how well each fits a short trip from Hanoi."),
    152: ((1,), "Compare homestays and lodges in Mai Chau and Pu Luong by comfort, setting and access to walking routes."),
    151: ((6, 0), "Plan a visit to Thanh Ha Pottery Village, from seeing clay shaped by hand to deciding whether to add the pottery park."),
    150: ((0,), "Compare Cam Thanh basket boat rides by route, noise and what to ask before booking a family outing."),
    149: ((0,), "Spend two days in Hue with time for the Imperial City, a royal tomb and local food."),
    148: ((2,), "Plan a Nha Trang stay around city beaches, island boat trips and the right area for your hotel."),
    147: ((0, 2), "Plan two days in Da Nang with beach time, city sights and ideas for nearby day trips."),
    146: ((1,), "Plan a Ha Giang mountain road trip with advice on the route, transport and where to allow more time."),
    144: ((1,), "Plan one or two days in Ninh Binh with a comparison of Trang An and Tam Coc, ticket prices, countryside hotels and routes from Hanoi."),
    143: ((1,), "Plan your first two days in Hanoi around the Old Quarter, cultural sights and time to explore on foot."),
    142: ((1,), "Compare overnight cruises in Ha Long, Lan Ha and Bai Tu Long by route, activities and time on the water."),
    140: ((0,), "Find the right Hoi An base by comparing the Ancient Town, riverside hotels and beach stays."),
    133: ((1, 5), "Compare luxury Ha Long Bay cruises by cabin, boat size, route and what the fare includes."),
    128: ((4,), "Explore Vietnam honeymoon routes that balance time together, private experiences and a slower beach stay."),
    127: ((3, 0), "Compare Hoi An boutique hotels and wellness resorts by location, spa facilities and how you want to spend your days."),
    119: ((3,), "Compare Vietnam wellness resorts by spa facilities, programme inclusions and what is worth paying for."),
    120: ((0, 5), "Plan a first Hoi An visit with time for the Ancient Town, the countryside and the beach."),
    118: ((3, 0), "Plan a slower Hoi An stay with a tea stop, a spa visit and easy countryside outings."),
    117: ((3, 1), "Compare northern Vietnam wellness getaways for mountain views, rice fields and time to rest."),
    116: ((3,), "Compare a Vietnam hotel spa stay with a structured wellness programme and see what to look for in a quote."),
}
GUIDES = {
    "vietnam-visa-guide.html": ("Vietnam visa and e-visa guide", (5,), "Check Vietnam visa and e-visa requirements before booking, including passport eligibility, stay length and re-entry.", "Hero page ao dai moi.png"),
    "best-time-to-visit-vietnam.html": ("Best time to visit Vietnam by region", (5,), "Compare the best months to visit northern, central and southern Vietnam, with seasonal advice for hiking, beaches and cruises.", "sapa mới.jpg"),
    "vietnam-first-trip-itineraries.html": ("Vietnam itineraries for 7, 10 or 14 days", (5,), "Compare Vietnam itineraries for 7, 10 or 14 days, with options for different regions and travel paces.", "ninh binh.jpg"),
    "hoi-an-vs-da-nang.html": ("Hoi An or Da Nang: where should you stay?", (0, 5), "Compare Hoi An and Da Nang for walkable evenings, countryside outings, city beaches and airport access.", "Đà Nẵng 1.jpg"),
}
UPDATE_DATE = "2026-12-09"


def categories(keys):
    return [TOPICS[key] for key in keys]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def write(path, content):
    (ROOT / path).write_text(content, encoding="utf-8")


def absolute(path):
    return SITE_ORIGIN + "/" + quote(path.lstrip("/"), safe="/%():._-")


def launch_url(url):
    for origin in (PAGES_ORIGIN, SITE_ORIGIN):
        if url.startswith(origin + "/"):
            return absolute(url[len(origin):])
    return url if urlsplit(url).scheme else absolute(url)


def display_date(value):
    day = date.fromisoformat(value)
    return f"{day.day} {day:%b %Y}"


def plain(fragment):
    return unescape(re.sub(r"<[^>]*>", "", fragment)).strip()


def schema(kind, **properties):
    return {"@context": "https://schema.org", "@type": kind, **properties}


def breadcrumbs(path, title):
    items = [("", "Home"), ("blogs.html", JOURNAL)]
    if path != "blogs.html":
        items.append((path, title))
    return schema("BreadcrumbList", itemListElement=[
        {"@type": "ListItem", "position": i, "name": name, "item": absolute(url)}
        for i, (url, name) in enumerate(items, 1)
    ])


def script(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + "</script>"


def update_head(source, path, title, description, image, structured, og_type):
    assert len(description) <= 155 and description.endswith(".") and "…" not in description, path
    source = re.sub(r'\s*<meta property="og:[^>]+>', "", source)
    source = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{escape(description)}">', source, count=1)
    canonical = f'<link rel="canonical" href="{escape(absolute(path))}">'
    if re.search(r'<link rel="canonical"[^>]*>', source):
        source = re.sub(r'<link rel="canonical"[^>]*>', canonical, source)
    else:
        source = source.replace("</head>", canonical + "\n</head>", 1)
    tags = {"type": og_type, "title": title, "description": description, "url": absolute(path), "image": launch_url(image), "site_name": BRAND}
    graph = script({"@context": "https://schema.org", "@graph": [
        {key: value for key, value in entry.items() if key != "@context"} for entry in structured
    ]})
    lines = "\n".join(f'<meta property="og:{name}" content="{escape(value)}">' for name, value in tags.items())
    source = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', "", source, flags=re.S)
    return source.replace("</head>", lines + "\n" + graph + "\n</head>", 1)


def load_archive():
    payload = read("assets/blog-archive.js").split("=", 1)[1].strip().rstrip(";")
    return json.loads(payload)


def article_data(source):
    for payload in re.findall(r'<script type="application/ld\+json">(.*?)</script>', source, flags=re.S):
        data = json.loads(payload)
        for entry in data.get("@graph", [data]):
            if entry.get("@type") in {"Article", "BlogPosting"}:
                return entry
    raise ValueError("Missing article structured data")


def faq(source, path):
    found = re.search(r'<h2(?: id="faq")?>FAQ</h2>\s*((?:<p>.*?</p>\s*)+)', source, re.S)
    if not found:
        return source, None
    pairs = re.findall(r'<p><strong>(.*?)</strong></p>\s*<p>(.*?)</p>', found[1], re.S)
    assert pairs, path
    source = source.replace("<h2>FAQ</h2>", '<h2 id="faq">FAQ</h2>', 1)
    return source, schema("FAQPage", **{"@id": absolute(path) + "#faq"}, mainEntity=[
        {"@type": "Question", "name": plain(question),
         "acceptedAnswer": {"@type": "Answer", "text": plain(answer)}}
        for question, answer in pairs
    ])


def dates_markup(published, updated):
    return (
        f'Published <time datetime="{published}">{display_date(published)}</time> · '
        f'Updated <time datetime="{updated}">{display_date(updated)}</time>'
    )


def refresh_article(entry, labels, description, by_path):
    path = entry["url"]
    source = read(path).replace("Lua Wellness Travel", BRAND)
    article = article_data(source)
    published = article["datePublished"]
    updated = max(UPDATE_DATE, article.get("dateModified") or published)
    author = article["author"]
    if author["name"] == BRAND:
        author["@type"] = "Organization"
    image = launch_url(article["image"])
    entry.update(topic=labels[0], categories=labels, excerpt=description, image=image,
                 published=published, updated=updated, date=display_date(published), author=author["name"])
    if path == "journal-what-to-buy-in-hoi-an-handmade-souvenirs-and-local-crafts.html":
        source = re.sub(r'<p>Facts last checked .*?</p>',
                        f'<p>Facts last checked <time datetime="{updated}">{display_date(updated)}</time>.</p>', source)
    source = re.sub(r'(<span class="eyebrow">)[^<]+</span>', lambda m: m[1] + escape(labels[0]) + "</span>", source, count=1)
    source = re.sub(r'<div class="meta">.*?</div>',
                    f'<div class="meta">{dates_markup(published, updated)} · {escape(author["name"])}</div>', source, count=1)
    source = source.replace("Continue exploring.", "Continue exploring")
    source = re.sub(r'(<a class="rel-card" href="([^"]+)"><small>)[^<]*</small>',
                    lambda m: m[1] + escape(by_path[m[2]][0]) + "</small>" if m[2] in by_path else m[0], source)
    source, faq_graph = faq(source, path)
    article.update({"@type": "Article", "headline": entry["title"], "description": description, "image": image, "url": absolute(path),
                    "mainEntityOfPage": absolute(path), "dateModified": updated,
                    "publisher": {"@type": "Organization", "name": BRAND, "url": absolute("")}})
    graph = [article, breadcrumbs(path, entry["title"])]
    if faq_graph:
        graph.append(faq_graph)
    write(path, update_head(source, path, entry["title"], description, image, graph, "article"))


def refresh_guide(path, guide):
    title, keys, description, image = guide
    source = read(path).replace("Lua Wellness Travel", BRAND)
    data = re.search(r'<script type="application/ld\+json">(.*?)</script>', source, re.S)
    graphs = json.loads(data[1])["@graph"]
    faq_graph = next((item for item in graphs if item["@type"] == "FAQPage"), None)
    published = UPDATE_DATE  # The practical guides were added on 9 Dec 2026.
    day = dates_markup(published, UPDATE_DATE)
    if 'class="journal-guide-dates"' in source:
        source = re.sub(r'<p class="journal-guide-dates">.*?</p>', f'<p class="journal-guide-dates">{day}</p>', source, count=1)
    else:
        source = re.sub(r'(<article><h1>.*?</h1>)', lambda m: m[1] + f'<p class="journal-guide-dates">{day}</p>', source, count=1)
    graph = [schema("Article", headline=title, description=description, image=absolute(image),
                    url=absolute(path), mainEntityOfPage=absolute(path), inLanguage="en",
                    datePublished=published, dateModified=UPDATE_DATE,
                    author={"@type": "Organization", "name": BRAND},
                    publisher={"@type": "Organization", "name": BRAND, "url": absolute("")}),
             breadcrumbs(path, title)]
    if faq_graph:
        graph.append(faq_graph)
    write(path, update_head(source, path, title, description, image, graph, "article"))
    labels = categories(keys)
    return dict(url=path, title=title, topic=labels[0], categories=labels, excerpt=description,
                image=quote(image), published=published, updated=UPDATE_DATE, author=BRAND)


def refresh_sitemap(paths):
    source = read("sitemap.xml")
    source = re.sub(r"<loc>(.*?)</loc>", lambda m: f"<loc>{escape(launch_url(unescape(m[1])))}</loc>", source)
    for redirect in REDIRECTS:
        source = re.sub(r'^  <url><loc>' + re.escape(absolute(redirect)) + r'</loc>(?:<lastmod>[^<]+</lastmod>)?</url>\n', "", source, flags=re.M)
    existing = set(re.findall(r"<loc>(.*?)</loc>", source))
    missing = [absolute(path) for path in paths if absolute(path) not in existing]
    source = source.replace("</urlset>", "".join(f"  <url><loc>{escape(url)}</loc></url>\n" for url in missing) + "</urlset>")
    ET.fromstring(source)
    write("sitemap.xml", source)


def main():
    archive = [entry for entry in load_archive() if "id" in entry]
    assert set(POSTS) == {entry["id"] for entry in archive}
    assert {path.name for path in ROOT.glob("journal-*.html")} - REDIRECTS.keys() == {entry["url"] for entry in archive}
    by_path = {entry["url"]: categories(POSTS[entry["id"]][0]) for entry in archive}
    for entry in archive:
        refresh_article(entry, by_path[entry["url"]], POSTS[entry["id"]][1], by_path)
    archive += [refresh_guide(path, guide) for path, guide in GUIDES.items()]
    write("assets/blog-archive.js", "window.LUA_BLOG_ARCHIVE=" + json.dumps(archive, ensure_ascii=False, indent=2) + ";\n")
    source = read("blogs.html").replace("Lua Wellness Travel", BRAND)
    description = "Explore Vietnam travel guides and stories from Lúa Wellness Travel, from local food and culture to wellness escapes and private journeys."
    write("blogs.html", update_head(source, "blogs.html", JOURNAL + " | " + BRAND, description,
                                   archive[0]["image"], [breadcrumbs("blogs.html", JOURNAL)], "website"))
    for old_path, new_path in REDIRECTS.items():
        write(old_path, f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Moved to the Ninh Binh Travel Guide</title>
  <link rel="canonical" href="{escape(absolute(new_path))}">
  <meta http-equiv="refresh" content="0; url={escape(new_path)}">
</head>
<body>
  <p>This article has moved to the <a href="{escape(new_path)}">Ninh Binh Travel Guide</a>.</p>
</body>
</html>
''')
    refresh_sitemap(["blogs.html", *(entry["url"] for entry in archive)])


if __name__ == "__main__":
    main()
