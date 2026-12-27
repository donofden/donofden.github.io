#!/usr/bin/env python3
"""Compare rendered sitemap pages and notify IndexNow after a successful deployment."""
import argparse
import hashlib
import json
import re
import sys
import time
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

ORIGIN = "https://donofden.com"
ENDPOINT = "https://api.indexnow.org/indexnow"
KEY_URL = ORIGIN + "/indexnow-key.txt"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
HASH = re.compile(r"[0-9a-f]{64}\Z")
KEY = re.compile(r"[a-f0-9]{32}\Z")


def public_url(url):
    u = urlsplit(url)
    path = unquote(u.path)
    return (u.scheme == "https" and u.netloc == "donofden.com"
            and path.startswith("/") and not u.query and not u.fragment
            and not any(part in (".", "..") for part in path.split("/"))
            and "\\" not in path and not any(ord(c) < 32 for c in path))


def local_path(root, url):
    p = root / unquote(urlsplit(url).path).lstrip("/")
    if not p.resolve().is_relative_to(root.resolve()):
        raise ValueError("URL escapes built site")
    return p


class LocalAssets(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("img", "source", "script", "video", "audio"):
            for attribute in ("src", "data-src", "poster"):
                if a.get(attribute):
                    self.urls.add(a[attribute])
            for attribute in ("srcset", "data-srcset"):
                for entry in (a.get(attribute) or "").split(","):
                    if entry.strip():
                        self.urls.add(entry.split()[0])
        if tag == "link" and set((a.get("rel") or "").split()) & {"stylesheet", "icon"}:
            if a.get("href"):
                self.urls.add(a["href"])


def manifest(root):
    root = Path(root)
    locs = ET.parse(root / "sitemap.xml").findall("s:url/s:loc", NS)
    result, asset_hashes = {}, {}
    for loc in locs:
        url = (loc.text or "").strip()
        if not public_url(url):
            raise ValueError("Unexpected noncanonical sitemap URL")
        path = local_path(root, url)
        candidates = [path, path / "index.html", path.with_suffix(".html")] if path != root else [root / "index.html"]
        page = next((p for p in candidates if p.is_file() and p.suffix.lower() == ".html"), None)
        if page is None:
            # IndexNow is for public pages, not verification files, feeds or other assets.
            if path.is_file() and path.suffix.lower() != ".html":
                continue
            raise ValueError("Sitemap page missing from generated site: " + url)
        content = page.read_bytes()
        digest = hashlib.sha256(content)
        assets = LocalAssets()
        assets.feed(content.decode("utf-8", errors="replace"))
        for ref in sorted(assets.urls):
            resolved = urlsplit(urljoin(url, ref))
            if resolved.scheme != "https" or resolved.netloc != "donofden.com":
                continue
            asset_url = ORIGIN + resolved.path
            if not public_url(asset_url):
                continue
            asset = local_path(root, asset_url)
            if asset.is_file() and asset.suffix.lower() != ".html":
                if asset not in asset_hashes:
                    asset_hashes[asset] = hashlib.sha256(asset.read_bytes()).digest()
                digest.update(asset_url.encode() + b"\0" + asset_hashes[asset])
        result[url] = digest.hexdigest()
    if ORIGIN + "/" not in result or ORIGIN + "/aviation/" not in result:
        raise ValueError("Incomplete public sitemap")
    return result


def read_manifest(path):
    data = json.loads(Path(path).read_text())
    if (not isinstance(data, dict) or ORIGIN + "/" not in data
            or ORIGIN + "/aviation/" not in data
            or not all(isinstance(u, str) and public_url(u) and isinstance(h, str)
                       and HASH.fullmatch(h) for u, h in data.items())):
        raise ValueError("Invalid IndexNow manifest")
    return data


def changed(previous, current):
    return sorted(u for u in previous.keys() | current.keys() if previous.get(u) != current.get(u))


def live_key(key):
    for attempt in range(5):
        try:
            with urlopen(Request(KEY_URL, headers={"User-Agent": "DonOfDen-IndexNow/1.0"}), timeout=15) as response:
                if response.geturl() == KEY_URL and response.status == 200 and response.read(256).decode().strip() == key:
                    return
        except (HTTPError, URLError, TimeoutError, UnicodeError):
            pass
        if attempt < 4:
            time.sleep(10)
    raise RuntimeError("Live IndexNow verification file is not available or does not match")


def notify(current, previous, key_file, dry_run=False):
    current = read_manifest(current)
    previous = read_manifest(previous) if previous and Path(previous).is_file() else None
    key = Path(key_file).read_text().strip()
    if not KEY.fullmatch(key):
        raise ValueError("Invalid ownership verification key")
    if not dry_run:
        live_key(key)
        print("Live ownership verification file confirmed.")
    if previous is None:
        print(f"Baseline established: {len(current)} pages; no retrospective submissions.")
        return
    urls = changed(previous, current)
    if not urls:
        print(f"No changed public URLs ({len(current)} pages); no request sent.")
        return
    print(f"{len(urls)} added, changed or removed public URLs.")
    if dry_run:
        print("\n".join(urls))
        return
    for start in range(0, len(urls), 10000):
        batch = urls[start:start + 10000]
        payload = json.dumps({"host": "donofden.com", "key": key,
                              "keyLocation": KEY_URL, "urlList": batch}).encode()
        request = Request(ENDPOINT, data=payload, method="POST",
                          headers={"Content-Type": "application/json; charset=utf-8",
                                   "User-Agent": "DonOfDen-IndexNow/1.0"})
        try:
            with urlopen(request, timeout=30) as response:
                status = response.status
                if response.geturl() != ENDPOINT or status not in (200, 202):
                    raise RuntimeError(f"Unexpected IndexNow response: HTTP {status}")
        except HTTPError as error:
            raise RuntimeError(f"IndexNow HTTP {error.code}; retain previous baseline and retry on a later authorised deployment") from None
        print(f"IndexNow HTTP {status}: {len(batch)} URLs received"
              + (" (key validation pending)." if status == 202 else ".")
              + " This does not confirm indexing.")


def self_test():
    import tempfile
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        (root / "aviation").mkdir()
        (root / "aviation" / "stall").mkdir()
        (root / "assets").mkdir()
        (root / "assets" / "pic.png").write_bytes(b"first")
        (root / "index.html").write_text('<img src="/assets/pic.png">')
        (root / "aviation" / "index.html").write_text("Overview")
        (root / "aviation" / "stall" / "index.html").write_text("Stall")
        (root / "article.html").write_text("Article")
        paths = ["/", "/aviation/", "/aviation/stall/", "/article"]
        def sitemap():
            (root / "sitemap.xml").write_text(
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                + "".join(f"<url><loc>{ORIGIN}{p}</loc></url>" for p in paths) + "</urlset>")
        sitemap()
        before = manifest(root)
        assert len(before) == 4 and not changed(before, manifest(root))
        (root / "aviation" / "stall" / "index.html").write_text("Updated")
        (root / "assets" / "pic.png").write_bytes(b"second")
        paths.remove("/article")
        paths.append("/new")
        (root / "new.html").write_text("New")
        sitemap()
        after = manifest(root)
        assert changed(before, after) == sorted(ORIGIN + p for p in ["/", "/aviation/stall/", "/article", "/new"])
        assert not public_url("https://example.com/") and not public_url(ORIGIN + "/%2e%2e/secret")
        assert not public_url(ORIGIN + "/aviation/?q=private")
        # Exercise the actual notification code without external traffic.
        from unittest.mock import patch, MagicMock
        prior_file, next_file, key_file = (root / n for n in ("before.json", "after.json", "key.txt"))
        prior_file.write_text(json.dumps(before))
        next_file.write_text(json.dumps(after))
        key_file.write_text("a" * 32)
        def mock_open(request, timeout):
            response = MagicMock()
            response.__enter__.return_value = response
            response.geturl.return_value = request.full_url
            response.status = 200 if request.full_url == KEY_URL else 202
            response.read.return_value = b"a" * 32
            return response
        with patch(__name__ + ".urlopen", side_effect=mock_open) as opened:
            notify(next_file, None, key_file)
            assert opened.call_count == 1  # ownership only on initial baseline
            opened.reset_mock()
            notify(next_file, next_file, key_file)
            assert opened.call_count == 1  # unchanged, no API request
            opened.reset_mock()
            notify(next_file, prior_file, key_file)
            assert opened.call_count == 2
            payload = json.loads(opened.call_args.args[0].data)
            assert payload["urlList"] == changed(before, after)
            assert payload["keyLocation"] == KEY_URL and payload["host"] == "donofden.com"
        def rate_limited(request, timeout):
            if request.full_url == KEY_URL:
                return mock_open(request, timeout)
            raise HTTPError(ENDPOINT, 429, "rate limited", {}, None)
        with patch(__name__ + ".urlopen", side_effect=rate_limited) as opened:
            try:
                notify(next_file, prior_file, key_file)
            except RuntimeError as error:
                assert "429" in str(error) and opened.call_count == 2
            else:
                raise AssertionError("Rate-limit error was not reported")
        paths.append("/missing")
        sitemap()
        try:
            manifest(root)
        except ValueError:
            pass
        else:
            raise AssertionError("Missing page was not rejected")
    print("IndexNow self-test passed: unchanged, added, changed, removed, asset, canonical and missing-page checks.")


def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="command", required=True)
    m = sub.add_parser("manifest")
    m.add_argument("site")
    n = sub.add_parser("notify")
    n.add_argument("--current", required=True)
    n.add_argument("--previous")
    n.add_argument("--key-file", required=True)
    n.add_argument("--dry-run", action="store_true")
    sub.add_parser("self-test")
    args = parser.parse_args()
    if args.command == "manifest":
        print(json.dumps(manifest(args.site), sort_keys=True, separators=(",", ":")))
    elif args.command == "notify":
        notify(args.current, args.previous, args.key_file, args.dry_run)
    else:
        self_test()


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, RuntimeError, ET.ParseError) as error:
        print(f"IndexNow: {error}", file=sys.stderr)
        sys.exit(1)
