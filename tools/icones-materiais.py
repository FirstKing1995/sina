"""Desenha os ícones que nunca existiram: cantil, trouxa e os materiais do Ato 2 e da caça (24x24, no itens.webp)."""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
F = Path(__file__).resolve().parent.parent / "assets" / "floresta"; m = json.loads((F / "meta.json").read_text()); it = Image.open(F / "itens.webp").convert("RGBA")
Y, X = np.mgrid[0:24, 0:24] + .5
C = lambda *h: np.array([[int(x[i:i + 2], 16) for i in (0, 2, 4)] for x in h])
COURO, CORDA, PELO = C("38231a", "5a3a28", "80563a", "ab7c52", "d0a274"), C("4a3414", "75581f", "a38234", "d0b25c", "f0dc90"), C("3a3840", "66626a", "8a858c", "b0abad", "e0dad0")
def pinta(a, masc, luz, cor): a[masc, :3] = cor[np.clip((luz * 5).astype(int), 0, 4)[masc]]; a[masc, 3] = 255
def elip(cx, cy, rx, ry): u, v = (X - cx) / rx, (Y - cy) / ry; return u * u + v * v <= 1, .55 - .3 * u - .35 * v
def fecha(a): b = ndimage.binary_dilation(a[..., 3] > 0) & (a[..., 3] == 0); a[b] = (20, 12, 12, 255); return Image.fromarray(a.astype(np.uint8))
c = np.zeros((24, 24, 4), int)
q, l = elip(11, 15, 7.5, 7); pinta(c, q, l, COURO); q = (abs(X - 15.5 + (Y - 7) * .5) < 2.4) & (Y > 4) & (Y < 10); pinta(c, q, .6 - (X - 15) * .1, COURO); q = (abs(X - 16.8) < 1.8) & (Y > 2) & (Y < 5); pinta(c, q, .8 + 0 * X, CORDA)
q = (abs(np.hypot(X - 10, Y - 11) - 8.6) < .7) & (Y < 10) & (X < 14); pinta(c, q, .5 + 0 * X, CORDA); q = elip(11, 15, 7.5, 7)[0] & (abs(X - 11 + (Y - 15) * .2) < .6) & (Y.astype(int) % 2 == 0); pinta(c, q, .9 + 0 * X, CORDA)
a = np.zeros((24, 24, 4), int)
q = (Y > 8) & (Y < 20) & (X > 3) & (X < 21); pinta(a, q, .85 - (Y - 8) / 16 + ((X * 3 + Y * 7).astype(int) % 5 == 0) * .15, COURO); q, l = elip(4.5, 14, 3, 6); pinta(a, q, l, PELO); q = q & (abs(np.hypot((X - 4.5) * 2, Y - 14) - 3) < .7); pinta(a, q, .1 + 0 * X, PELO)
for x in (10, 17): pinta(a, (abs(X - x) < 1.1) & (Y > 7.5) & (Y < 20.5), .9 - (Y - 8) / 18, CORDA)
pinta(a, (abs(np.hypot(X - 13.5, (Y - 8) * 1.2) - 4.2) < .7) & (Y < 8), .6 + 0 * X, CORDA)
nova = lambda: np.zeros((24, 24, 4), int)
CASCA, CACO, MAQ, LUZ, OVO, MEL = C("4a1810", "7c2a16", "b44420", "dc6c30", "f8a868"), C("4a200e", "7c3c1e", "aa5a30", "d08450", "f4bc88"), C("1a3e4a", "2a5c68", "488c98", "7cbcc4", "d0f4f0"), C("18a0a0", "30c8c0", "60e8dc", "a8fff4", "ffffff"), C("7c6c54", "a89474", "cfbf9c", "eae0c6", "fffaf0"), C("7c3c08", "b46410", "e0941c", "f8c23c", "fff098")
def poli(*p):
    r = np.zeros((24, 24), bool); j = p[-1]
    for i in p:
        if i[1] != j[1]: r ^= ((i[1] > Y) != (j[1] > Y)) & (X < (j[0] - i[0]) * (Y - i[1]) / (j[1] - i[1]) + i[0])
        j = i
    return r
casca = nova(); q, l = elip(12, 14, 10, 8.5); q &= Y < 18; pinta(casca, q, l + .1 - (np.hypot(X - 12, Y - 18) % 4 < 1) * .35, CASCA)
for x in (4, 8, 12, 16, 20): pinta(casca, poli((x - 1.6, 18), (x + 1.6, 18), (x, 21)), .5 + 0 * X, CASCA)
caco = nova(); pinta(caco, poli((3, 9), (10, 3), (14, 9), (9, 14)), .8 - (X + Y) / 60, CACO); pinta(caco, poli((12, 12), (20, 8), (21, 17), (13, 21)), .85 - (Y - 8) / 22, CACO); pinta(caco, poli((3, 16), (9, 16), (8, 21), (4, 21)), .5 + 0 * X, CACO)
placa = nova(); q = poli((3, 7), (7, 3), (21, 3), (21, 17), (17, 21), (3, 21)); pinta(placa, q, .8 - (X + Y) / 70 - ((X.astype(int) == 12) | (Y.astype(int) == 12)) * .3, MAQ); pinta(placa, np.hypot(X - 12.5, Y - 12.5) < 3.4, .8 - np.hypot(X - 11, Y - 11) / 7, LUZ)
for x, y in ((6, 8), (18, 6), (6, 18), (17, 17)): pinta(placa, np.hypot(X - x, Y - y) < 1.1, .95 + 0 * X, MAQ)
lasca = nova(); q = poli((12, 1), (17, 10), (13, 23), (7, 13)); pinta(lasca, q, np.where(X < 12 + (Y - 12) * .05, .85, .4) + (Y < 9) * .12, LUZ)
ovo = nova(); q, l = elip(12, 13, 7, 9); pinta(ovo, q, l + .25 - (((X * 5 + Y * 3).astype(int) % 11) == 0) * .4, OVO)
mel = nova()
for j, (x, y) in enumerate(((8, 7), (15.5, 7), (4.6, 13.2), (12, 13.2), (19.2, 13.2), (8, 19.2), (15.5, 19.2))): d = np.maximum(abs(X - x), abs(X - x) * .5 + abs(Y - y) * .9); pinta(mel, d < 3.9, .35 + 0 * X, MEL); pinta(mel, d < 2.7, .8 - (Y - y) * .08 - (j in (2, 5)) * .4, MEL)
for n, i in (("cantil", fecha(c)), ("acampa", fecha(a)), ("casca", fecha(casca)), ("caco", fecha(caco)), ("placa", fecha(placa)), ("lasca", fecha(lasca)), ("ovo", fecha(ovo)), ("mel", fecha(mel))):
    if n in m["itens"]: x, y = m["itens"][n][:2]; it.paste(i, (x, y)); continue
    px = max([v[0] + 24 for k, v in m["itens"].items() if k in ("cantil", "acampa", "casca", "caco", "placa", "lasca", "ovo", "mel") and v[1] == it.height - 24], default=0)
    if px == 0 or px + 24 > it.width: t = Image.new("RGBA", (it.width, it.height + 24)); t.paste(it, (0, 0)); it = t; px = 0
    it.paste(i, (px, it.height - 24)); m["itens"][n] = [px, it.height - 24, 24, 24]
it.save(F / "itens.webp", lossless=True, method=4); (F / "meta.json").write_text(json.dumps(m)); (F / "arte.js").write_text("window.ARTE2=" + json.dumps(m) + ";\n", encoding="utf-8")
