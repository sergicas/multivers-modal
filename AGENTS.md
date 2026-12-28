# Multivers Modal: instruccions per als assistents de codi

Publicar la web és fer `push` a `main`. Abans de fer-ho, sempre:

```bash
python3 scripts/build.py
python3 scripts/proves.py
```

- `build.py` refà `js/bundle.js` (la pàgina només carrega aquest), la marca de versió d'`index.html` i el dossier d'auditoria.
- `proves.py` triga menys d'un minut. **Si falla, no publiquis**: arregla el que assenyala.
- No treguis ni afluixis una prova perquè passi. Si creus que la prova s'equivoca, digues-ho abans al propietari del projecte.
- En acabat, l'app d'iPhone s'ha de tornar a instal·lar: publicar la web no l'actualitza. A la pantalla d'inici, a baix, hi diu la versió.
