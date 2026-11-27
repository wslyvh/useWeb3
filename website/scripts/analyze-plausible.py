"""Build a small, reproducible popularity snapshot from the archived CSV export.

Only aggregate counts are saved; the original export stays outside the repository.
Outbound events and custom_props describe the same clicks, so use events only.
"""
import argparse
import collections
import csv
import datetime
import json
import pathlib
import re
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
LEGACY = ROOT.parent / "archive/legacy-site"
parser = argparse.ArgumentParser()
parser.add_argument("--source", type=pathlib.Path, default=pathlib.Path("/home/w/Storage/Projects/Plausible/useweb3_xyz_20260918"))
args = parser.parse_args()
end = datetime.date(2026, 9, 18)
windows = {
    "last90": {"start": str(end - datetime.timedelta(days=89)), "end": str(end)},
    "last365": {"start": str(end - datetime.timedelta(days=364)), "end": str(end)},
    "lifetime": {"start": "2021-08-25", "end": str(end)},
}

def normalized_url(value):
    parsed = urllib.parse.urlsplit(value)
    return urllib.parse.urlunsplit((parsed.scheme.lower(), parsed.netloc.lower().removeprefix("www."), parsed.path.rstrip("/"), parsed.query, ""))

def counts(filename, key, metric, outbound=False):
    result = {name: collections.Counter() for name in windows}
    with (args.source / filename).open(newline="") as handle:
        for row in csv.DictReader(handle):
            if outbound and row["name"] != "Outbound Link: Click":
                continue
            value = normalized_url(row[key]) if outbound else row[key]
            if not value:
                continue
            for name, window in windows.items():
                if window["start"] <= row["date"] <= window["end"]:
                    result[name][value] += int(row[metric])
    return result

pageviews = counts("imported_pages_20210825_20260918.csv", "page", "pageviews")
entrances = counts("imported_entry_pages_20210825_20260918.csv", "entry_page", "entrances")
outbound = counts("imported_custom_events_20210825_20260918.csv", "link_url", "events", outbound=True)
resources = json.loads((ROOT / "content/resources.json").read_text())
metrics = {}
for resource in resources:
    route = f"/{resource['category']}/{resource['slug']}"
    aliases = {normalized_url(resource["url"])}
    original = LEGACY / "content" / resource["category"] / (resource["slug"] + ".md")
    original_routes = {route}
    if resource["category"] == "books":
        movie = LEGACY / "content/movies" / (resource["slug"] + ".md")
        if movie.exists():
            original = movie
            original_routes.add(f"/movies/{resource['slug']}")
    if original.exists():
        raw_url = re.search(r"^url:\s*(.*?)\s*$", original.read_text(), re.MULTILINE)
        if raw_url:
            aliases.add(normalized_url(raw_url[1].strip("\"'")))
    metrics[route] = {
        name: {
            "pageviews": sum(pageviews[name][path] for path in original_routes),
            "entrances": sum(entrances[name][path] for path in original_routes),
            "outboundClicks": sum(outbound[name][alias] for alias in aliases),
        } for name in windows
    }

guides = {}
for document in (ROOT / "content/guides").glob("*.md"):
    route = f"/guides/{document.stem}"
    guides[route] = {name: {"pageviews": pageviews[name][route], "entrances": entrances[name][route]} for name in windows}

snapshot = {
    "source": "Plausible useweb3_xyz_20260918 export",
    "windows": windows,
    "selectionRule": "Available curated resources ranked by final-year outbound clicks, then final-year pageviews; historical popularity never overrides closure or maintenance review.",
    "caveats": [
        "These are archived all-source pageviews, entrances, and outbound clicks, not current traffic or GSC organic clicks.",
        "Outbound events and custom_props are duplicate views of the same signal; only Outbound Link: Click events are counted.",
        "A resource's original URL and current destination are combined where an original Markdown record is available. URL paths and case-sensitive shortlink IDs are preserved.",
        "Resources absent from the historical export have zero recorded popularity, which does not imply low quality.",
    ],
    "resources": metrics,
    "guides": guides,
    "categoryPageviews": {
        name: [{"path": route, "pageviews": count} for route, count in counter.most_common()
               if route.strip('/') in {"courses", "code-challenges", "starter-kits", "websites", "books", "movies", "podcasts", "tutorials", "videos", "earn", "grants", "guides"}]
        for name, counter in pageviews.items()
    },
    "topHistoricalContentPages": {
        name: [{"path": route, "pageviews": count} for route, count in counter.most_common()
               if re.match(r"^/(courses|code-challenges|starter-kits|websites|books|movies|podcasts|tutorials|videos|earn|grants|guides)/[^/]+$", route)][:25]
        for name, counter in pageviews.items()
    },
    "topHistoricalOutbound": {
        name: [{"url": url, "clicks": count} for url, count in counter.most_common(25)]
        for name, counter in outbound.items()
    },
}
output = ROOT / "content/popularity.json"
output.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n")
ranked = sorted(resources, key=lambda item: (
    metrics[f"/{item['category']}/{item['slug']}"]["last365"]["outboundClicks"],
    metrics[f"/{item['category']}/{item['slug']}"]["last365"]["pageviews"],
), reverse=True)
for item in ranked[:10]:
    key = f"/{item['category']}/{item['slug']}"
    print(item["title"], metrics[key]["last365"])
print("Wrote", output)
