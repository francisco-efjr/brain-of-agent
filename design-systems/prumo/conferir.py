"""Confere uma página Prumo: capturas de página inteira em desktop e celular, claro e escuro,
com erros de console e estouro horizontal. Precisa do Playwright (Edge instalado ou o Chromium do Playwright).
uso: python conferir.py arquivo.html prefixo_saida [espera_ms]"""
import sys, pathlib
from playwright.sync_api import sync_playwright

arq = pathlib.Path(sys.argv[1]).resolve()
pref = sys.argv[2]
espera = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
casos = [("desk-dark", 1440, 900, "dark"), ("desk-light", 1440, 900, "light"), ("mob-dark", 390, 844, "dark"), ("mob-light", 390, 844, "light")]
with sync_playwright() as p:
    try:
        b = p.chromium.launch(channel="msedge", headless=True)
    except Exception:
        b = p.chromium.launch(headless=True)
    for nome, w, h, cs in casos:
        ctx = b.new_context(viewport={"width": w, "height": h}, color_scheme=cs, device_scale_factor=1 if w > 800 else 2)
        pg = ctx.new_page()
        erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.on("console", lambda m: erros.append(m.text) if m.type == "error" else None)
        pg.goto(arq.as_uri())
        pg.wait_for_timeout(espera)
        pg.screenshot(path=f"{pref}-{nome}.png", full_page=True)
        print(nome, "erros:", erros or "nenhum", "altura:", pg.evaluate("document.documentElement.scrollHeight"),
              "overflow-x:", pg.evaluate("document.documentElement.scrollWidth > innerWidth"))
        ctx.close()
    b.close()
