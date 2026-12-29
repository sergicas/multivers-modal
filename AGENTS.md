# Lògica per a jugar (abans «Multivers Modal»): instruccions per als assistents de codi

Publicar la web és fer `push` a `main`. Abans de fer-ho, sempre:

```bash
python3 scripts/build.py
python3 scripts/proves.py
```

- `build.py` refà `js/bundle.js` (la pàgina només carrega aquest), la marca de versió d'`index.html` i el dossier d'auditoria.
- `proves.py` triga menys d'un minut. **Si falla, no publiquis**: arregla el que assenyala.
- No treguis ni afluixis una prova perquè passi. Si creus que la prova s'equivoca, digues-ho abans al propietari del projecte.
- En acabat, l'app d'iPhone s'ha de tornar a instal·lar: publicar la web no l'actualitza. A la pantalla d'inici, a baix, hi diu la versió.

## Botigues

- Android és a `mobile/android/` (compila amb `./gradlew bundleRelease`); porta la mateixa web que l'iPhone, generada per `build.py`. Cada versió nova que es pugi a una botiga necessita un número de compilació més alt (`versionCode` a Android, `CURRENT_PROJECT_VERSION` a Xcode).
- L'app no demana cap permís ni recull cap dada, i les fitxes de les botigues ho declaren. Abans d'afegir res que ho canviï (internet, estadístiques, enllaços cap enfora), digues-ho al propietari del projecte: caldria canviar `privacitat.html` i les dues declaracions.
- No pugis mai al repositori cap clau de signar.
