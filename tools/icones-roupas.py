"""Ícones r_<roupa> (34x34) tirados do primeiro quadro das folhas novas. Rode depois de folha-chama.py.
Enquadra do pescoço ao joelho: o que conta no ícone é a roupa, não a pessoa inteira espremida."""
import json
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parent.parent / "assets"; B, F = R / "barro", R / "floresta"
bj = json.loads((B / "barro.js").read_text(encoding="utf-8")[13:].rstrip()[:-1]); m = json.loads((F / "meta.json").read_text()); it = Image.open(F / "itens.webp").convert("RGBA")
k = bj["anims"]["golpe2"][0] + 2   # de frente, braços abaixados
corta = lambda r: Image.open(B / f"{r}.png").convert("RGBA").crop((k % 10 * 100, k // 10 * 100, k % 10 * 100 + 100, k // 10 * 100 + 100))
nu = np.asarray(corta("barro"))
for r in bj["roupas"]:
    if r == "barro": continue
    a = np.asarray(corta(r)).copy(); a[(a == nu).all(-1)] = 0; a = Image.fromarray(a); a = a.crop(a.getbbox())   # só a roupa, sem o corpo
    a = a.crop((0, 0, a.width, 34)); w = Image.new("RGBA", (34, 34)); w.paste(a.crop((max(0, a.width - 34) // 2, 0, max(0, a.width - 34) // 2 + 34, 34)) if a.width > 34 else a, (max(0, (34 - a.width) // 2), 0)); a = w
    if "r_" + r in m["itens"]: x, y = m["itens"]["r_" + r][:2]
    else: x, y = 0, it.height; n = Image.new("RGBA", (it.width, it.height + 34)); n.paste(it, (0, 0)); it = n; m["itens"]["r_" + r] = [x, y, 34, 34]
    it.paste(Image.new("RGBA", (34, 34)), (x, y)); it.paste(a, (x, y)); print(r, x, y)
it.save(F / "itens.webp", lossless=True, method=4); (F / "meta.json").write_text(json.dumps(m)); (F / "arte.js").write_text("window.ARTE2=" + json.dumps(m) + ";\n", encoding="utf-8")
