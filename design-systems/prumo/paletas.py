"""Paletas do Prumo: uma fonte de verdade para paletas.css e para a conferência de contraste.

Cada paleta é um matiz de acento (OKLCH) com luminosidade e croma afinados para passar no contraste:
  - sinal-tinta (texto em acento) sobre o papel: >= 4.5:1 (AA corpo), claro e escuro
  - sinal (pontos, barras, filetes) sobre o papel: >= 3:1 (AA gráfico)
  - texto sobre sinal-fundo (o destaque): tinta >= 7:1, tinta-2 >= 4.5:1
O papel e a tinta herdam o matiz com croma mínimo: a página inteira muda de temperatura, não só o acento.

uso: python paletas.py            -> confere todas e (re)gera paletas.css
     python paletas.py --so-conferir
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

# nome: (matiz, croma claro, L sinal claro, L sinal escuro, croma escuro, matiz do papel, assunto)
PALETAS = {
    "sinal":    (40, 0.19, 0.60, 0.75, 0.16, 80,  "operação, status do dia, pendências (padrão)"),
    "ciencia":  (255, 0.16, 0.55, 0.74, 0.13, 250, "ciência, pesquisa, explicação, divulgação"),
    "codigo":   (280, 0.17, 0.55, 0.75, 0.14, 275, "código, engenharia, arquitetura, revisão"),
    "jogo":     (345, 0.2, 0.58, 0.76, 0.17, 350, "jogos, cortes de live, entretenimento"),
    "dinheiro": (85, 0.15, 0.62, 0.8, 0.14, 90,   "dinheiro, custos, preços, compras"),
    "saude":    (165, 0.13, 0.58, 0.77, 0.12, 160, "saúde, corpo, rotina, natureza"),
    "alerta":   (28, 0.2, 0.57, 0.72, 0.17, 30,   "incidente, falha, diagnóstico de problema"),
    "rede":     (215, 0.13, 0.58, 0.77, 0.12, 220, "rede, internet, infraestrutura, hardware"),
}


def oklch_srgb(L, C, h):
    a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    rgb = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    dentro = all(-0.002 <= c <= 1.002 for c in rgb)
    cod = [12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055 for c in (min(1, max(0, x)) for x in rgb)]
    return cod, dentro  # sRGB codificado (o que a tela mostra), e se coube no gamut


_cru = oklch_srgb


def oklch_srgb(L, C, h):  # noqa: F811 - como o navegador mostra numa tela sRGB: reduz o croma até caber (CSS Color 4)
    rgb, dentro = _cru(L, C, h)
    if dentro:
        return rgb, True
    lo, hi = 0.0, C
    for _ in range(24):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if _cru(L, mid, h)[1] else (lo, mid)
    return _cru(L, lo, h)[0], False


def lum(rgb):
    return sum(k * (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
               for k, c in zip((0.2126, 0.7152, 0.0722), rgb))


def misturar(fg, bg, alfa):
    return [f * alfa + b * (1 - alfa) for f, b in zip(fg, bg)]


def contraste(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)


def cores(p):
    h, c, ls, lse, ce, hp, _ = p
    lt, lte = ls - 0.1, min(0.86, lse + 0.05)  # sinal-tinta: mais escuro no claro, mais claro no escuro
    claro = dict(papel=oklch_srgb(0.985, 0.005, hp), tinta=oklch_srgb(0.22, 0.012, hp), tinta2=oklch_srgb(0.46, 0.012, hp),
                 sinal=oklch_srgb(ls, c, h), stinta=oklch_srgb(lt, c * 0.9, h))
    escuro = dict(papel=oklch_srgb(0.165, 0.007, hp), tinta=oklch_srgb(0.95, 0.006, hp), tinta2=oklch_srgb(0.74, 0.008, hp),
                  sinal=oklch_srgb(lse, ce, h), stinta=oklch_srgb(lte, ce * 0.8, h))
    return (lt, lte), claro, escuro


def conferir(nome, p):
    _, claro, escuro = cores(p)
    linhas, ok = [], True
    for modo, k, alfa in (("claro", claro, 0.09), ("escuro", escuro, 0.12)):
        papel = k["papel"][0]
        fundo = misturar(k["sinal"][0], papel, alfa)
        medidas = {
            "texto acento": (contraste(k["stinta"][0], papel), 4.5),
            "gráfico": (contraste(k["sinal"][0], papel), 3.0),
            "tinta/destaque": (contraste(k["tinta"][0], fundo), 7.0),
            "apoio/destaque": (contraste(k["tinta2"][0], fundo), 4.5),
            "acento/destaque": (contraste(k["stinta"][0], fundo), 4.5),
        }
        fora = [n for n, cor in (("sinal", k["sinal"]), ("sinal-tinta", k["stinta"])) if not cor[1]]
        falhas = [f"{n} {v:.2f}<{m}" for n, (v, m) in medidas.items() if v < m]
        ok &= not falhas
        linhas.append(f"  {modo:6} " + "  ".join(f"{n} {v:.2f}" for n, (v, m) in medidas.items())
                      + (f"  FALHA: {', '.join(falhas)}" if falhas else "") + (f"  (fora do sRGB: {', '.join(fora)})" if fora else ""))
    print(("ok    " if ok else "FALHA ") + nome + "\n" + "\n".join(linhas))
    return ok


def css():
    out = ["/* Prumo · paletas. GERADO por paletas.py: edite lá e rode de novo (a conferência de contraste vai junto).",
           "   Uso: <html data-paleta=\"ciencia\">, ou numa seção para comparar dois assuntos. Sem atributo = sinal. */"]
    for nome, p in PALETAS.items():
        h, c, ls, lse, ce, hp, assunto = p
        (lt, lte), _, _ = cores(p)
        sel = ':root, [data-paleta="sinal"]' if nome == "sinal" else f'[data-paleta="{nome}"]'
        out.append(f"/* {assunto} */\n{sel}{{ --matiz:{h}; --croma:{c}; --sinal-l:{ls}; --sinal-tinta-l:{lt:.2f}; "
                   f"--sinal-l-escuro:{lse}; --sinal-tinta-l-escuro:{lte:.2f}; --croma-escuro:{ce}; --matiz-papel:{hp}; }}")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    tudo = all([conferir(n, p) for n, p in PALETAS.items()])
    if "--so-conferir" not in sys.argv:
        if not tudo:
            sys.exit("paletas.css NÃO gerado: corrija as falhas acima")
        (Path(__file__).resolve().parent / "paletas.css").write_text(css(), encoding="utf-8")
        print("paletas.css gerado")
