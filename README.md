# 🚪 Lògica per a jugar — Les Portes del Possible

Aplicació interactiva, visual i gamificada en **català** per **aprendre lògica modal des de zero absolut**, pensada per a un públic jove (web + apps per a iPhone, iPad i Android).

- 🌐 **App interactiva en viu:** https://sergicas.github.io/multivers-modal/
- 📋 **Dossier complet d'auditoria (un sol enllaç amb tot el codi font per a IA / Claude):** https://sergicas.github.io/multivers-modal/auditoria.txt
- 💻 **Repositori GitHub:** https://github.com/sergicas/multivers-modal

## ✨ Enfocament didàctic i funcionalitats

1. **Metàfora quotidiana 100% intuïtiva ("Finestres i Portes d'Escenaris Possibles")**:
   - `🌧️ p` = **Plou** *(si no plou, la targeta diu `☀️ No plou`)*
   - `☂️ q` = **Portes paraigua**
   - `🎉 r` = **Hi ha festa**
2. **Ruta guiada des de zero (10 Missions, M0–M9)**:
   - **M0–M3 (Base proposicional)**: Cert/Fals (`p`), connectors (`¬`, `∧`), una missió pròpia per a la `O` inclusiva (`∨`) i la promesa (`p → q`) explicada amb *«Si plou, porto paraigua»*.
   - **M4–M6 (Mons possibles i operadors modals)**: Targetes alternatives connectades per fletxes, `◇` (*"pot passar"*), `□` (*"segur"*) i veritat vàcua.
   - **M7–M9 (Salts dobles, Sistemes de Kripke i Aplicacions)**: Combinació d'operadors (`□◇r`), la fletxa que fa la volta `↺` (`□p → p`, Sistemes K vs T) i lògica epistèmica (estar segur o tenir dubtes).
3. **Pràctica guiada amb exploració lliure** (`js/practice.js`): una frase per fer certa, ajuda sota demanda i símbols explicats tros a tros al final. Un cop superada, el tauler queda obert per experimentar què canvia si es toquen els botons.
4. **Traductor automàtic a català planer i desglossament pas a pas** de qualsevol fórmula modal (també dins de `□` i `◇`).
5. **Laboratori amb constructor de frases amb paraules** (més regles T, D, B, 4, Euclidiana 5 i S5), **9 reptes de construir**, **8 casos de detectiu («Té raó en Krip?»)**, **49 preguntes** (amb dibuixos visuals i marcadors separats) i **Grimori amb Guia fàcil i vista d'experts**.
6. **Adaptada a iPhone** (`mobile/ios/MultiversModal.xcodeproj` amb `WKWebView` offline i selector `Aa` de mida de lletra).
7. **Sense connexions a tercers:** les lletres (Fredoka, Nunito i JetBrains Mono, llicència OFL) són a `assets/fonts/`. `scripts/build.py` falla si la pàgina torna a carregar res d'internet.

## 🛠️ Generar i compilar

- **Web:** la pàgina només carrega `js/bundle.js`. Després de canviar res, executa `python3 scripts/build.py`: refà `js/bundle.js`, la marca de versió i el dossier d'auditoria.
- **Proves, abans de publicar:** `python3 scripts/proves.py` (cal Node i Xcode; menys d'un minut). Comprova el motor lògic, que totes les missions, reptes, casos i preguntes siguin coherents, i juga l'app sencera amb el motor de Safari en quatre mides de pantalla i tres mides de lletra.
- **Android:** `cd mobile/android && ./gradlew assembleDebug` (cal Java 17 i l'SDK d'Android 36). La web s'hi posa sola, com a l'iPhone.
- **iPhone:** obre `mobile/ios/MultiversModal.xcodeproj` amb Xcode i compila. La fase «Genera www» posa la web dins de l'app cada vegada; no cal copiar res a mà.
