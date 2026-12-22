"""The presentation and the READMEs must say exactly what docs/facts.json says, and facts.json what the notebooks say.

    python -m pytest tests          needs: pytest. The browser test also needs playwright and Microsoft Edge.
"""
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

import pytest

ROOT = Path(__file__).resolve().parents[1]
DECK = ROOT / "docs" / "presentation"
FACTS = json.loads((ROOT / "docs" / "facts.json").read_text(encoding="utf-8"))
P = FACTS["projects"]
HTML = (DECK / "index.html").read_text(encoding="utf-8")
READMES = [ROOT / "README.md", *(ROOT / p["folder"] / "README.md" for p in P.values())]


def value(key):
    project, fact = key.split(".")
    return P[project]["facts"][fact]["value"]


def shown(key):
    """The text that the page must show for data-n='project.fact|format'."""
    name, _, f = key.partition("|")
    v = value(name)
    if isinstance(v, str):
        return v
    return f"{v:.{f[1]}f}%" if f.startswith("%") else f"{v:.{f}f}" if f else f"{v:,}"


def source_text(s):
    if "commit" in s:
        r = subprocess.run(["git", "show", f"{s['commit']}:{s['file']}"], cwd=ROOT, capture_output=True)
        if r.returncode:
            pytest.skip("this copy of the repository has no full git history")
        raw = r.stdout.decode("utf-8")
    else:
        raw = (ROOT / s["file"]).read_text(encoding="utf-8")
    if s["file"].endswith(".md"):
        return raw
    cell = json.loads(raw)["cells"][s["cell"]]
    if s.get("where") == "code":
        return "".join(cell["source"])
    return "".join("".join(o.get("text", [])) + "".join(v if isinstance(v, str) else "".join(map(str, v)) for v in o.get("data", {}).values()) for o in cell["outputs"])


SOURCES = [(f"{k}.{n}", f["source"]) for k, p in P.items() for n, f in p["facts"].items() if "source" in f]


@pytest.mark.parametrize("name,source", SOURCES, ids=[n for n, _ in SOURCES])
def test_fact_is_in_its_source(name, source):
    if source.get("where") == "image":                     # read by eye, so only the file can be checked
        assert (ROOT / source["file"]).is_file()
    else:
        assert source["evidence"] in source_text(source)


def test_derived_facts():
    assert value("mnist.wrong") == round(value("mnist.test_n") * (100 - value("mnist.accuracy")) / 100)
    assert value("cbir.slots") == 5 * value("cbir.query_n")
    assert value("cbir.precision5") == round(100 * (1 - value("cbir.wrong") / value("cbir.slots")), 2)
    for m in ("roberta", "qwen"):
        wrong = value(f"sentiment.{m}_fp") + value(f"sentiment.{m}_fn")
        assert value(f"sentiment.{m}_wrong") == wrong
        assert value(f"sentiment.{m}_acc") == pytest.approx(100 - wrong / 10)
    assert value("sentiment.gap") == pytest.approx(value("sentiment.qwen_acc") - value("sentiment.roberta_acc"))
    assert value("llm.ratio") == round(value("llm.llama_s") / value("llm.t5_s"), 1)


def test_readme_numbers_are_facts():
    """Every decimal, percentage and number with a comma must be a fact, maybe rounded."""
    known = [float(x.replace(",", "")) for x in re.findall(r"\d[\d,]*(?:\.\d+)?", json.dumps(FACTS, ensure_ascii=False)) if x.replace(",", "")]
    known += [v * 100 for v in known if v < 1] + [v / 1e6 for v in known if v > 1e6] + [v / 1e9 for v in known if v > 1e9]
    settings = {"0.1307", "0.3081", "2.6", "3.0", "2.0", "13,000"}       # normalization, download size, versions and licenses
    for path in READMES:
        text = path.read_text(encoding="utf-8").split("<details>")[0]
        text = re.sub(r"```.*?```|`[^`]*`|\]\([^)]*\)|<[^>]*>|Qwen2\.5|2\.6\.0|5\.5\.4", " ", text, flags=re.S)
        for t in re.findall(r"\d[\d,]*\.\d+|\d{1,3}(?:,\d{3})+|\d+(?=%)", text):
            digits = len(t.partition(".")[2])
            assert t in settings or any(round(k, digits) == float(t.replace(",", "")) for k in known), f"{path.parent.name}: {t}"


def test_readme_main_results():
    main = READMES[0].read_text(encoding="utf-8")
    for key in ["mnist.accuracy|%2", "mnist.test_n", "cbir.precision5|%2", "sentiment.roberta_acc|%1", "sentiment.qwen_acc|%1", "sentiment.roberta_wrong", "sentiment.qwen_wrong", "llm.t5_s|2", "llm.llama_s|2"]:
        assert shown(key) in main, key


def test_readme_links_and_pictures():
    for path in READMES:
        text = path.read_text(encoding="utf-8")
        assert not re.search(r"!\[\]|<img(?![^>]*alt=\"\w)", text), path
        for a, b in re.findall(r'\]\(([^)]+)\)|(?:src|href)="([^"]+)"', text):
            link = a or b
            if not link.startswith("http"):
                assert (path.parent / unquote(link)).exists(), f"{path}: {link}"


def test_no_result_is_typed_into_the_page():
    body = re.sub(r'<p class="note">.*?</p>|<script.*?</script>', "", HTML[HTML.index("<body"):], flags=re.S)
    for text in re.findall(r">([^<>]*\d[^<>]*)<", body):
        for allowed in ["28 × 28", "784", "0 to 255", "8 times faster", "T5", "L2", "STL-10", "this 9"]:
            text = text.replace(allowed, "")
        assert not re.search(r"\d", text), text


def test_the_page_is_local_and_small():
    for f in [DECK / "index.html", *DECK.glob("css/*.css"), DECK / "js" / "grid.js", DECK / "js" / "deck.js", DECK / "js" / "scenes.js"]:
        assert not re.search(r"""(src|@import|url\(|fetch\()\s*=?\s*["']?\s*(https?:)?//""", f.read_text(encoding="utf-8")), f.name
    assert sum(p.stat().st_size for p in DECK.rglob("*") if p.is_file()) < 10e6
    built = (DECK / "js" / "data.js").read_text(encoding="utf-8")
    assert json.loads(built[built.index("{"):built.rindex(";")])["facts"] == FACTS, "run scripts/build_presentation.py"
    for f in [*DECK.rglob("*.js"), DECK / "index.html", ROOT / "docs" / "facts.json", ROOT / "docs" / "NOTES.md", *READMES]:
        assert not re.search(r"[A-Z]:[\\/]\w|/home/\w|hf_\w{20}|gh[pousr]_\w{20}", f.read_text(encoding="utf-8")), f


SAME = """() => { const a = GRID.now, b = DECK.now.layout(DECK.step, DECK.area);
  return a.length === 784 && a.every((q, i) => ['x', 'y', 's'].every(k => Math.abs(q[k] - b[i][k]) < .01) && q.c.every((v, k) => Math.abs(v - b[i].c[k]) < .01) && !!q.o === !!b[i].o); }"""


def test_the_page_in_a_browser(tmp_path):
    api = pytest.importorskip("playwright.sync_api")
    with api.sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="msedge")
        except api.Error:
            pytest.skip("Microsoft Edge is not installed")
        page = browser.new_context(offline=True, viewport={"width": 1366, "height": 768}).new_page()
        bad = []
        page.on("pageerror", lambda e: bad.append(str(e)))
        page.on("console", lambda m: bad.append(m.text) if m.type == "error" else None)
        page.on("request", lambda r: None if r.url.startswith(("file:", "data:")) else bad.append(r.url))
        page.goto((DECK / "index.html").as_uri())
        page.wait_for_function("window.DECK && DECK.ready")

        got = page.evaluate("[...document.querySelectorAll('[data-n]')].map(e => [e.dataset.n, e.textContent])")
        assert len(got) > 25
        for key, text in got:
            assert text == shown(key), key

        steps = page.evaluate("DECK.scenes.reduce((n, s) => n + s.steps, 0)")
        where = [page.evaluate("location.hash")]
        for _ in range(steps - 1):                           # the second key press cuts the animation short
            page.keyboard.press("ArrowRight")
            if page.evaluate("GRID.busy"):
                page.keyboard.press("Space")
            where.append(page.evaluate("location.hash"))
            assert page.evaluate(SAME), where[-1]
        assert len(set(where)) == steps and where[-1].startswith("#10")
        for h in reversed(where[:-1]):
            page.keyboard.press("PageUp")
            page.evaluate("GRID.finish()")
            assert page.evaluate("location.hash") == h and page.evaluate(SAME), h
        page.evaluate("location.hash = '#5'")
        page.wait_for_function("DECK.now.id === 5 && DECK.step === DECK.now.steps - 1")

        page.evaluate("location.hash = '#3.2'")              # this step talks about the 9, so another digit must leave it
        page.wait_for_function("DECK.now.id === 3")
        page.click("#digits button:nth-child(1)")
        assert page.evaluate("location.hash") == "#3.1"

        page.evaluate("location.hash = '#8'")
        page.wait_for_function("DECK.now.id === 8")
        page.click("#spots button:nth-child(4)")
        assert shown("cbir.precision5|%2") in page.inner_text("article.on")
        for w, h in [(390, 844), (1920, 1080)]:
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_timeout(100)
            assert page.evaluate(SAME)

        for w, h in [(1920, 1080), (390, 844)]:
            page.set_viewport_size({"width": w, "height": h})
            page.evaluate("location.hash = '#10.0'")
            page.wait_for_function("DECK.now.id === 10")
            page.wait_for_timeout(100)
            page.screenshot(path=str(tmp_path / f"qr{w}.png"))
        browser.close()
    assert not bad
    cv2 = pytest.importorskip("cv2")
    for w in (1920, 390):
        assert cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(tmp_path / f"qr{w}.png")))[0] == FACTS["repo"]["url"], w
