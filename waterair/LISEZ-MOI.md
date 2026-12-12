# Jeu « Où est passée l'eau ? » · Waterair · 16/12/2026

Appli web du team building : téléphones des équipes, vues animateurs, écran géant.
Même parcours que le Sanctuaire : site statique sur GitHub Pages + base Supabase (tables `wa_*`, même projet).

## Adresses
- Joueurs : `/waterair/` (le QR de l'écran d'accueil y mène)
- Écran géant : `/waterair/?v=ecran`
- Animateurs : `/waterair/?v=staff` (code fixé dans Supabase, table `wa_config`)
- QR codes à imprimer : `/waterair/?v=qr` ; QR d'une table : `/waterair/?t=3`

## Fichiers
| Fichier | Rôle |
|---|---|
| `contenu.js` | **Tous les textes du jeu** (épreuves, indices, mimes, quiz, questions finales, sous-titres de la sourcière). Les lignes « ⚠ PROVISOIRE » sont à compléter. |
| `app.js` | La logique (écrans, rotation, barèmes, branchement Supabase) |
| `bibli.js` | Générateur de QR codes et images (logo, fond) |
| `sons/` | `01.mp3` à `10.mp3` pour le quiz sonore, `grondement.mp3` pour l'indice de la table 4 |
| `waterair-base.sql` | Les tables et fonctions Supabase (sans le code animateur) |

Rotation : l'équipe N commence à la table N, puis +1 à chaque manche de 15 min, lancée depuis la régie.
