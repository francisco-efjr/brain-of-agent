"""Monta uma página Prumo autocontida (um único .html, sem rede).

A página-fonte é HTML comum com dois marcadores:
    <!-- prumo:head -->   dentro do <head>: vira a fonte (base64), tokens.css e prumo.css
    <!-- prumo:js -->     antes de </body>: vira prumo.js

uso:
    python montar.py pagina.html -o saida.html
    python montar.py paginas/*.html --pasta exemplos/
    python montar.py pagina.html -o saida.html --paleta ciencia
Só usa a biblioteca padrão, então roda em qualquer Python 3.9+.
"""
from __future__ import annotations

import argparse
import base64
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent


def ler(nome: str) -> str:
    return (AQUI / nome).read_text(encoding="utf-8")


def bloco_head() -> str:
    fonte = base64.b64encode((AQUI / "fontes" / "inter-latin.woff2").read_bytes()).decode("ascii")
    face = ("@font-face{font-family:'Inter Prumo';font-style:normal;font-weight:100 900;font-display:swap;"
            f"src:url(data:font/woff2;base64,{fonte}) format('woff2')}}")
    return f"<style>{face}\n{ler('paletas.css')}\n{ler('tokens.css')}\n{ler('prumo.css')}</style>"


def paletas() -> list[str]:
    return re.findall(r'\[data-paleta="([a-z]+)"\]', ler("paletas.css"))


def aplicar_paleta(html: str, nome: str, origem: Path) -> str:
    if nome not in paletas():
        raise SystemExit(f"paleta '{nome}' não existe; há: {', '.join(paletas())}")
    m = re.search(r"<html\b[^>]*>", html, flags=re.I)
    if not m:
        raise SystemExit(f"{origem}: sem <html>")
    tag = re.sub(r'\s+data-paleta="[^"]*"', "", m.group(0))
    return html[:m.start()] + tag[:-1] + f' data-paleta="{nome}">' + html[m.end():]


def bloco_js() -> str:
    return f"<script>{ler('prumo.js')}</script>"


def montar(origem: Path, paleta: str | None = None) -> str:
    html = origem.read_text(encoding="utf-8")
    if paleta:
        html = aplicar_paleta(html, paleta, origem)
    for marcador in ("<!-- prumo:head -->", "<!-- prumo:js -->"):
        if html.count(marcador) != 1:
            raise SystemExit(f"{origem}: o marcador {marcador} precisa aparecer exatamente uma vez")
    return html.replace("<!-- prumo:head -->", bloco_head()).replace("<!-- prumo:js -->", bloco_js())


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paginas", nargs="+", type=Path)
    ap.add_argument("-o", "--saida", type=Path, help="arquivo de saída (só com uma página)")
    ap.add_argument("--pasta", type=Path, help="pasta de saída (mesmo nome de arquivo)")
    ap.add_argument("--paleta", help="põe data-paleta no <html> (veja paletas.css; sem isto vale o que a página tiver, ou sinal)")
    a = ap.parse_args()
    if a.saida and len(a.paginas) != 1:
        sys.exit("-o aceita uma página só; use --pasta para várias")
    for p in a.paginas:
        destino = a.saida or ((a.pasta or p.parent) / p.name)
        if destino.resolve() == p.resolve():
            sys.exit(f"{p}: a saída sobrescreveria a página-fonte")
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(montar(p, a.paleta), encoding="utf-8")
        print(f"{destino}  {destino.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
