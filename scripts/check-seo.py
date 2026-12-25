"""Check public SEO contracts without cookies, JavaScript or bot impersonation."""

import argparse
import concurrent.futures
from html.parser import HTMLParser
import json
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET


ORIGIN = "https://www.memereel.io"
MISSING = "/seo-audit-no-such-page-20261201"
TEMPLATES = {
    "/templates/aura-farming-ai-template": "Aura Farming",
    "/templates/gta-6-jet-ski-dog-ai-template": "GTA 6",
}
PUBLIC = [
    "/", "/templates", *TEMPLATES, "/trends", "/pricing", "/privacy-policy",
    "/terms-of-service", "/ai-video-generator", "/ai-image-generator", "/docs",
    "/blog", "/blog/plan-a-short-ai-scene", "/updates",
    "/tools/gilla-pfp-maker", "/blog/how-to-make-gilla-pfp",
    "/blog/why-gilla-pfp-maker-went-viral",
]
NOINDEX = ["/subscribe", "/ai-influencer", "/reference-studio", "/ai-music-generator"]
SITEMAP = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
XHTML = "{http://www.w3.org/1999/xhtml}"
RESTRICTED = re.compile(
    r"\b(?:none|noindex|nosnippet|unavailable_after)\b|max-snippet:\s*0\b", re.I
)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def get(url, headers=None, data=None):
    try:
        response = build_opener(NoRedirect()).open(
            Request(url, data=data, headers={"User-Agent": "MemeReel-SEO-Check/1.0", **(headers or {})}),
            timeout=15,
        )
    except HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()


def checked(url):
    try:
        return get(url)
    except (TimeoutError, URLError) as error:
        raise AssertionError(f"{url} failed: {error}") from error


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.lang = ""
        self.main_snippet_restricted = False
        self.canonicals = []
        self.alternates = {}
        self.robots = []
        self.main = []
        self.title = []
        self.schemas = []
        self.links = set()
        self.headings = []
        self.named_links = {}
        self.in_title = self.in_main = self.in_heading = self.skip = False
        self.in_schema = False
        self.link = None
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag == "title":
            self.in_title = True
        if tag == "main":
            self.in_main = True
        if self.in_main and "data-nosnippet" in attrs:
            self.main_snippet_restricted = True
        if tag == "h1":
            self.in_heading = True
        if tag in ("script", "style"):
            self.skip = True
            self.in_schema = attrs.get("type") == "application/ld+json"
        if tag == "meta" and attrs.get("name") in ("robots", "googlebot", "OAI-SearchBot"):
            self.robots.append(attrs.get("content", ""))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs["href"])
        if tag == "link" and attrs.get("rel") == "alternate" and "hreflang" in attrs:
            self.alternates[attrs["hreflang"]] = attrs["href"]
        if tag == "a" and "href" in attrs:
            self.link = attrs["href"]
            self.links.add(self.link)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "main":
            self.in_main = False
        if tag == "h1":
            self.in_heading = False
        if tag in ("script", "style"):
            self.skip = self.in_schema = False
        if tag == "a":
            self.link = None

    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if self.in_main and not self.skip:
            self.main.append(data)
        if self.in_heading:
            self.headings.append(data)
        if self.in_schema:
            self.schemas.append(json.loads(data))
        if self.link and not self.skip and data.strip():
            self.named_links.setdefault(self.link, []).append(data.strip())


LANGUAGES = ('en', 'zh', 'ja', 'ko', 'it', 'fr', 'pt', 'ar', 'id')
MULTILINGUAL = ('/', '/templates', '/trends', '/pricing')


def locale_path(path, locale):
    return path if locale == "en" else "/" + locale + ("" if path == "/" else path)


def indexable_page(base, url, expected_alternates=None):
    path = urlsplit(url).path
    status, headers, body = checked(base + path)
    assert status == 200, f"{path} returned {status}"
    assert not headers.get("cf-mitigated"), f"{path} presents a Cloudflare challenge"
    source = body.decode()
    page = Page(source)
    assert page.canonicals == [url], f"{path} canonical: {page.canonicals}"
    if expected_alternates:
        assert page.alternates == expected_alternates, f"{path} hreflang: {page.alternates}"
    assert not any(
        RESTRICTED.search(value) for value in page.robots + headers.get_all("X-Robots-Tag", [])
    ), f"{path} has indexing or snippet restrictions"
    assert not page.main_snippet_restricted, f"{path} limits main content snippets"
    assert page.title and page.headings and len(" ".join(page.main).strip()) >= 40, (
        f"{path} lacks server-rendered title, heading or body"
    )
    prefix = path.split("/")[1]
    assert page.lang == (prefix if prefix in LANGUAGES else "en"), path
    assert not any(
        "/api/storage/reference/" in link or re.search(r"[?&](?:sig|token|x-amz-signature)=", link, re.I)
        for link in page.links
    ), f"{path} exposes a private or signed link"
    return page


def check_redirects():
    targets = [
        ("/", 200),
        ("/templates/aura-farming-ai-template?utm_source=seo-audit&example=a%2Fb", 200),
        ("/zh/templates/gta-6-jet-ski-dog-ai-template", 200),
        (MISSING + "?utm_source=seo-audit", 404),
    ]

    def inspect(origin, path, expected):
        url = origin + path
        target = ORIGIN + path
        status, headers, _ = checked(url)
        location = headers.get("Location")
        assert status in (301, 308) and location == target, (
            f"{url} -> {status} {location}, expected one permanent redirect to {target}"
        )
        actual, _, _ = checked(target)
        assert actual == expected, f"{target} returned {actual}, expected {expected}"
        return f"PASS {url} → {status} → {actual}"

    origins = ("http://memereel.io", "https://memereel.io", "http://www.memereel.io")
    errors = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        runs = [pool.submit(inspect, origin, *target) for origin in origins for target in targets]
        for run in runs:
            try:
                print(run.result())
            except AssertionError as error:
                errors.append(str(error))
    assert not errors, "\n".join(errors)


def check_site(base, all_sitemap):
    status, _, body = checked(base + "/robots.txt")
    assert status == 200, f"robots.txt HTTP {status}"
    robots = RobotFileParser()
    robots.parse(body.decode().splitlines())
    assert robots.site_maps() == [ORIGIN + "/sitemap.xml"], robots.site_maps()
    status, _, body = checked(base + "/sitemap.xml")
    assert status == 200, f"sitemap.xml HTTP {status}"
    entries = ET.fromstring(body).findall(SITEMAP + "url")
    urls = {}
    for entry in entries:
        url = entry.findtext(SITEMAP + "loc")
        assert url and url not in urls and url.startswith(ORIGIN + "/"), url
        location = urlsplit(url)
        assert not location.query and not location.fragment, url
        assert not re.search(r"/(?:api|admin|settings|activity|credits|checkout|sign-in|p)(?:/|$)", location.path), url
        assert entry.find(SITEMAP + "lastmod") is None, f"Review change date for {url}"
        for bot in ("Googlebot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot"):
            assert robots.can_fetch(bot, url), f"{bot} blocked from {url}"
        urls[url] = {
            node.attrib["hreflang"]: node.attrib["href"]
            for node in entry.findall(XHTML + "link")
        }
    for url, alternates in urls.items():
        public_path = urlsplit(alternates["en"]).path
        languages = LANGUAGES if public_path in MULTILINGUAL else ("en", "zh")
        assert set(alternates) == {*languages, "x-default"}, url
        assert alternates["en"] == alternates["x-default"], url
        assert url in alternates.values(), url
        for translated in alternates.values():
            assert urls.get(translated) == alternates, f"Invalid reciprocal sitemap alternate for {url}"

    paths = [locale_path(path, locale) for path in PUBLIC for locale in (LANGUAGES if path in MULTILINGUAL else ("en", "zh"))]
    assert all(ORIGIN + path in urls for path in paths), "Missing reviewed public page in sitemap"
    targets = list(urls) if all_sitemap else [ORIGIN + path for path in paths]
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        pages = dict(zip(targets, pool.map(
            lambda url: indexable_page(base, url, urls[url]), targets
        )))
    print(f"PASS {len(targets)} anonymous HTML pages, {len(urls)} sitemap URLs and reciprocal alternates")

    for locale in ("en", "zh"):
        path = lambda value: locale_path(value, locale)
        home = pages[ORIGIN + path("/")]
        directory = pages[ORIGIN + path("/templates")]
        trends = pages[ORIGIN + path("/trends")]
        assert path("/templates") in home.links
        assert any("Demo" in text for text in trends.main)
        assert not re.search(
            r"Latest viral videos|Most popular of all time|最新爆火|历史最热",
            "".join(trends.main),
            re.I,
        )
        for slug, name in TEMPLATES.items():
            assert directory.named_links.get(path(slug)), f"Missing text link to {path(slug)}"
            assert any(name.casefold() in label.casefold() for label in directory.named_links[path(slug)])
            detail = pages[ORIGIN + path(slug)]
            assert name.casefold() in "".join(detail.headings).casefold()
            assert path("/pricing") + "#credits" in detail.links
            assert any(schema.get("@graph", []) and any(
                item.get("@type") == "BreadcrumbList" for item in schema["@graph"]
            ) for schema in detail.schemas), f"Missing breadcrumb schema for {path(slug)}"
        assert any({item.get("@type") for item in schema.get("@graph", [])} >=
                   {"Organization", "WebSite"} for schema in home.schemas)
        for value in [MISSING, "/templates" + MISSING]:
            status, _, _ = checked(base + path(value))
            assert status == 404, f"{path(value)} returned {status}, expected 404"
        for value in [*NOINDEX, "/blog?page=9&pageSize=6"]:
            clean = path(value).split("?")[0]
            assert ORIGIN + clean not in urls or "?" in value
            for bot in ("Googlebot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot"):
                assert robots.can_fetch(bot, ORIGIN + path(value)), "Crawler cannot read noindex"
            status, headers, body = checked(base + path(value))
            page = Page(body.decode())
            assert status == 200 and any(
                "noindex" in item for item in page.robots + headers.get_all("X-Robots-Tag", [])
            ), f"{path(value)} should be crawlable with noindex"
            assert not page.alternates, f"{path(value)} should not advertise alternates"
    for path, language, expected in [("/", "zh-CN,zh;q=0.9", "en"), ("/zh", "en-US,en;q=0.9", "zh")]:
        status, _, body = get(base + path, {"Accept-Language": language})
        assert status == 200 and Page(body.decode()).lang == expected, path
    print("PASS core HTML links and names, localized Demo copy, JSON-LD, exclusions, and real 404s")

    status, headers, body = checked(base + "/templates?category=dance&sort=popular&q=empty&utm_source=test")
    assert status == 200 and Page(body.decode()).canonicals == [ORIGIN + "/templates"]
    for path in ("/admin", "/settings", "/activity/ai-tasks", "/zh/admin"):
        status, headers, _ = checked(base + path)
        assert status in (302, 303, 307, 308) and "/sign-in" in headers.get("Location", ""), path
    assert checked(base + "/api/proxy/file")[0] == 401
    _, _, result = get(
        base + "/api/ai/query", {"Content-Type": "application/json"},
        b'{"taskId":"seo-audit-fictional-id"}',
    )
    assert json.loads(result)["message"] == "no auth, please sign in"
    for path in ("/api/storage/reference/00000000-0000-0000-0000-000000000000.png",
                 "/api/storage/reference/00000000-0000-0000-0000-000000000000.png?expires=9999999999&sig=invalid"):
        status, headers, _ = checked(base + path)
        assert status == 404 and "no-store" in headers.get("Cache-Control", ""), path
    for name in ("aura-farming", "gta-6-jet-ski-dog"):
        status, headers, body = get(base + f"/media/templates/{name}-card.mp4", {"Range": "bytes=0-31"})
        assert "video/mp4" in headers.get("Content-Type", "") and b"ftyp" in body[:32], name
        assert (status == 206 and len(body) == 32) or (status == 200 and len(body) <= 200_000), name
        print(f"PASS /media/templates/{name}-card.mp4, HTTP {status}, {len(body)} bytes")
    print("PASS query canonical, anonymous account and task controls, and public demo delivery")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default=ORIGIN, help="Run against a local preview or live site")
    parser.add_argument("--all-sitemap", action="store_true", help="Fetch every URL in the sitemap")
    parser.add_argument("--skip-domain-redirects", action="store_true", help="Use for loopback preview")
    args = parser.parse_args()
    failed = False
    checks = [lambda: check_site(args.base_url.rstrip("/"), args.all_sitemap)]
    if not args.skip_domain_redirects:
        checks.append(check_redirects)
    for check in checks:
        try:
            check()
        except (AssertionError, OSError, ET.ParseError, ValueError) as error:
            print(f"FAIL {error}", file=sys.stderr)
            failed = True
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
