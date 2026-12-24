# FIRST: origem e licença de cada peça

Conferido em 24/12/2026, para o jogo que está em first.obrasa.com.br. "Pode" quer dizer que a licença permite ganhar dinheiro com o jogo.
Este arquivo não vai para o site. O histórico das peças antigas está em `ASSETS-TERCEIROS.md`.

## Músicas (`som/musica/sina-*.mp3`), todas CC0, do OpenGameArt

Preparadas por `tools/sons-cc0.py` (corte, volume e laço). CC0 não exige crédito; fica aqui por gentileza.

| No jogo | Música | Autor | Página |
|---|---|---|---|
| primeiro (menu e abertura) | Fantasy: Lament for a Warrior's Soul | Snabisch | opengameart.org/content/fantasy-lament-for-a-warriors-soul |
| floresta | Shades of a Forest | ver página | opengameart.org/content/shades-of-a-forest |
| calma (vila à noite) | The Forest of No Memory | ver página | opengameart.org/content/the-forest-of-no-memory |
| serra | A Blizzard For Two | juega331 | opengameart.org/content/a-blizzard-for-two |
| alagado | Dark Forest Theme | josepharaoh99 (The Cynic Project) | opengameart.org/content/dark-forest-theme |
| enterrados | Cold Silence | Nukaze | opengameart.org/content/cold-silence |
| rio | Forest Exploration | ver página | opengameart.org/content/forest-exploration |
| minas | Deep Humidity | ver página | opengameart.org/content/deep-humidity |
| forno | Factory ambiance | Delirius | opengameart.org/content/factory-ambiance |
| ruinas | Ancient Temple | ver página | opengameart.org/content/ancient-temple-1 |
| mangue | Creepy Forest (F) | Brandon Morris (Augmentality) | opengameart.org/content/creepy-forest-f |
| fortim | Some Militaristic Tune | Snabisch | opengameart.org/content/some-militaristic-tune |
| batalha | Determined Pursuit | Tozan | opengameart.org/content/determined-pursuit-epic-orchestra-loop |
| cerco | War Theme (ver 2) | ver página | opengameart.org/content/war-theme |
| chefao | Epic Boss Battle | Juhani Junkala | opengameart.org/content/boss-battle-music |

## Sons

| Arquivos | Origem | Licença |
|---|---|---|
| `sfx/` latido1, rosnado1, rocha_urro1, ferro_urro1, impacto1, rastejar1, rainha1 | Montados por `tools/sons-cc0.py` com "80 CC0 creature SFX", "Monster Snarls" (Snabisch), "CC0 Deep Monster Roar", "Gorilla sounds", "75 CC0 breaking/falling/hit SFX" e "Cave in" (OpenGameArt) | CC0. Pode |
| `sfx/chiado1` | Feito por código | Obra própria |
| `amb/mina` | "Dark Cavern Ambient" (OpenGameArt) | CC0. Pode |
| Demais `sfx/` | "80 CC0 RPG SFX" e "RPG Sound Pack" (OpenGameArt) | CC0. Pode |
| `amb/` brisa, chuva, dia, fogo, noite, rio | Freesound | CC0. Pode |
| `amb/` cinzas, cripta (Nihilex) e masmorra (JaggedStone) | itch.io e OpenGameArt | CC0. Pode |
| `natureza/` | Freesound, pelo Openverse; autores em `referencias/sons/CREDITOS.md` | CC0. Pode |

## Imagens e cenas

| Arquivos | Origem | Licença |
|---|---|---|
| `assets/floresta/`, `assets/ui/`, folhas de armadura, vila, família | Gemini (conta do usuário) | O Google não reivindica o que é gerado. Pode |
| `m_goblin_*`, primeiras folhas de itens e armas | ChatGPT (conta do usuário) | O resultado é de quem gera. Pode |
| `assets/barro/` (herói e movimentos), andares de lobo, zumbi e inchado | PixelLab | Termos, item 1.3: uso comercial permitido. Pode |
| `m_guara.webp`, `m_guara_anda.webp` (companheiro) | Retro Diffusion, plano grátis | **Falta confirmar os termos** |
| `cenas/` area_floresta, area_lobos, area_mangue, chefes caboclo, carcereiro, chefe, rainha, molde, verdade1, menu_primeiro, cenas 5 e 7 da abertura | Gemini (Veo) | Pode |
| `cenas/` area_cobras, forno, goblins, ruinas, vale, minas, zumbis, chefes capataz, mutacao, alfa e cenas 1, 2, 3, 4 e 6 da abertura | Quadros do Gemini animados por `tools/cenas-codigo.py` | Obra própria sobre arte do Gemini. Pode |
| `js/pfx/` | pixelfx, Patch e Hugo Duprez | MIT, com o aviso em `js/pfx/LICENSE`. Pode |
| Fontes Cinzel e Crimson Pro | Google Fonts | SIL OFL 1.1. Pode |

## O que saiu em 24/12/2026 e por quê

| Peça | Origem | Motivo |
|---|---|---|
| 15 músicas | Suno, plano grátis | A ajuda do Suno diz que música do plano grátis é só para uso pessoal, e assinar depois não libera as antigas |
| 8 sons, o ambiente da mina e a narração da abertura | ElevenLabs, plano grátis | A ajuda deles diz que o plano grátis não inclui licença comercial |
| 2 cenas | Kling, grátis | Termos, item 4.6: sem uso comercial sem autorização por escrito |
| 7 cenas de área e chefe e 5 da abertura | Dreamina, grátis | Termos: serviço para uso privado e não comercial |
| 1 cena | Vidu, grátis | Termos: uso comercial só para assinante |
| `/cima`, `/2d-v1`, `/2d-v2`, `/antigo` e as artes só delas | Pinterest sem autor, LPC (CC-BY-SA), SpriteCook | Continuam no repositório, mas `.assetsignore` tira da publicação |

Os originais estão em `sina/arte-ia/sem-licenca-comercial/`. Não voltam para o jogo.
