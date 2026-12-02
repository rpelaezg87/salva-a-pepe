#!/usr/bin/env python3
"""Calcula la dificultad real de cada palabra y la guarda en data/words.<idioma>.json.

En el ahorcado, una palabra no es difícil por ser larga: las cortas o con letras raras
cuestan más. Por eso cada palabra se juega con dos jugadores simulados:
  1. Uno que razona: en cada turno elige la letra más común entre las palabras del idioma
     que todavía encajan con lo descubierto (como una persona que piensa en palabras posibles).
     Sus errores son la medida principal.
  2. Uno que prueba letras por frecuencia del idioma, sin pensar. Sirve para desempatar.
Con ese puntaje se ordenan las palabras y se reparten en tres grupos (fácil, media, difícil),
con la misma proporción que tenían antes por largo: 28 % / 52 % / 20 %.

El resultado queda como cuarto dato de cada línea: PALABRA|Categoría|Pista|0, 1 o 2.
Si una línea no tiene ese dato, el juego usa el largo como antes.

Uso: python3 tools/dificultad.py            (todos los idiomas)
     python3 tools/dificultad.py es-MX      (uno solo)
Volvé a correrlo cada vez que agregues o cambies palabras.
"""
import json, sys, unicodedata, pathlib

DATA = pathlib.Path(__file__).resolve().parent.parent / 'data'
LANGS = ['en', 'es-UY', 'es-AR', 'es-MX', 'es-ES', 'es-VE', 'es-CU', 'es-419']
FREQ = {'en': 'ETAOINSHRDLCUMWFGYPBVKJXQZ', 'es': 'EAOSRNIDLCTUMPBGVYQHFZJÑXKW'}
SHARE = (.28, .52, .20)
MAXERR = 6

def norm(w):   # igual que el juego: sin tildes, pero la Ñ se mantiene
    return ''.join(c if c == 'Ñ' else unicodedata.normalize('NFD', c)[0] for c in w)

def smart_errors(w, words):
    got, err, cands = set(), 0, [x for x in words if len(x) == len(w)]
    while not all(c in got for c in w):
        cands = [x for x in cands if all((x[i] in got) == (w[i] in got) and (w[i] not in got or x[i] == w[i]) for i in range(len(w)))
                 and not any(c in got and c not in w for c in x)]
        cnt = {}
        for x in cands:
            for c in set(x) - got: cnt[c] = cnt.get(c, 0) + 1
        k = max(sorted(cnt), key=cnt.get)
        got.add(k)
        if k not in w: err += 1
    return err

def freq_misses(w, order):   # letras comunes que hay que gastar antes de completar la palabra
    need, miss = set(w), 0
    for c in order:
        if not need: break
        if c in need: need.discard(c)
        else: miss += 1
    return miss

for lang in (sys.argv[1:] or LANGS):
    path = DATA / f'words.{lang}.json'
    lines = json.load(open(path, encoding='utf-8'))
    words = [norm(l.split('|')[0]) for l in lines]
    order = FREQ['en' if lang == 'en' else 'es']
    score = [smart_errors(w, words) + freq_misses(w, order) / 30 for w in words]
    rank = sorted(range(len(lines)), key=lambda i: score[i])
    cut1, cut2 = round(len(lines) * SHARE[0]), round(len(lines) * (SHARE[0] + SHARE[1]))
    tier = {}
    for pos, i in enumerate(rank): tier[i] = 0 if pos < cut1 else 1 if pos < cut2 else 2
    out = ['|'.join(l.split('|')[:3] + [str(tier[i])]) for i, l in enumerate(lines)]
    json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    easiest = [lines[i].split('|')[0] for i in rank[:6]]
    hardest = [lines[i].split('|')[0] for i in rank[::-1][:6]]
    print(f'{lang}: las más fáciles {", ".join(easiest)} … | las más difíciles {", ".join(hardest)} …')
