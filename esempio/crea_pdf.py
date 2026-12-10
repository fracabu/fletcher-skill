"""The example quiver: esempio/dati.json -> HTML (Jinja2) -> A4 PDF (Playwright, Chromium).

Usage, from the repository root:  python esempio/crea_pdf.py [out.pdf]
Default output: landing/esempio/faretra-esempio-barista-bologna.pdf (served by the landing).
Needs: pip install jinja2 playwright && playwright install chromium
"""
import json
import sys
import tempfile
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from playwright.sync_api import sync_playwright

QUI = Path(__file__).resolve().parent
RADICE = QUI.parent
MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto",
        "settembre", "ottobre", "novembre", "dicembre"]


def data_it(iso: str) -> str:
    if not iso:
        return ""
    a, m, g = iso.split("-")
    return f"{int(g)} {MESI[int(m) - 1]} {a}"


def main() -> None:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else RADICE / "landing" / "esempio" / "faretra-esempio-barista-bologna.pdf"
    dati = json.loads((QUI / "dati.json").read_text(encoding="utf-8"))

    per_id, n = {}, 0
    for f in dati["fasce"]:
        for v in f["voci"]:
            n += 1
            v.update(n=n, data_it=data_it(v.get("data", "")), fascia=f["lettera"], colore=f["colore"])
            per_id[v["id"]] = v
    for t in dati["top"]["voci"]:
        t["d"] = per_id[t["id"]]

    env = Environment(loader=FileSystemLoader(QUI), autoescape=select_autoescape(["html", "j2"]))
    html = env.get_template("faretra.html.j2").render(
        **dati, totale=n, data_lunga=data_it(dati["data_ricerca"]),
        # static weights: Chromium would embed the variable font as Type 3 (poor copy and search)
        font_dir=(QUI / "fonts").as_uri(),
    )
    piede = ('<div style="width:100%;font-size:7.5px;color:#6b7470;padding:0 14mm;display:flex;justify-content:space-between;'
             'font-family:Arial,sans-serif"><span>Esempio inventato · generato con Fletcher</span>'
             '<span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "faretra.html"
        src.write_text(html, encoding="utf-8")
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page()
            pg.goto(src.as_uri(), wait_until="networkidle")
            pg.evaluate("document.fonts.ready")
            pg.pdf(path=str(out), format="A4", print_background=True, prefer_css_page_size=True,
                   display_header_footer=True, header_template="<span></span>", footer_template=piede)
            b.close()
    print(f"PDF: {out} ({n} contatti)")


if __name__ == "__main__":
    main()
