# Scheda Personaggio D&D 5e (2024)

App web installabile per tablet. La guida all’uso è nel tasto **?** dell’app.

https://tommasopasqualotto.github.io/dnd_pg/

## File
- `index.html`: la scheda (pagina, stile e codice)
- `manifest.webmanifest`: nome e icone dell’app
- `sw.js`: funzionamento offline
- `icon-*.png`: icone

## Pubblicazione
Settings → Pages → Deploy from a branch → `main`, cartella `/ (root)`.

## Aggiornamenti
Carica i file modificati. Se cambiano icone, manifest o librerie esterne, aumenta la versione di `CACHE` in `sw.js`.

## Dati
Il personaggio resta nel browser del dispositivo, non nel repository. Esporta il JSON come copia di riserva.
