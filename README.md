# 🚪 Multivers Modal — Les Portes del Possible

Aplicació interactiva, visual i gamificada en **català** per **aprendre lògica modal des de zero absolut**, pensada per a un públic jove (web + app nativa d'iOS per a iPhone).

- 🌐 **App interactiva en viu:** https://sergicas.github.io/multivers-modal/
- 📋 **Dossier complet d'auditoria (un sol enllaç amb tot el codi font per a IA / Claude):** https://sergicas.github.io/multivers-modal/auditoria.txt
- 💻 **Repositori GitHub:** https://github.com/sergicas/multivers-modal

## ✨ Enfocament didàctic i funcionalitats

1. **Metàfora quotidiana 100% intuïtiva ("Finestres i Portes d'Escenaris Possibles")**:
   - `🌧️ p` = **Plou** *(si no plou, la targeta diu `☀️ No plou`)*
   - `☂️ q` = **Portes paraigua**
   - `🎉 r` = **Hi ha festa**
2. **Ruta guiada des de zero (9 Missions, M0–M8)**:
   - **M0–M2 (Base proposicional)**: Cert/Fals (`p`), connectors (`¬`, `∧`, `∨`) i la implicació (`p → q`) explicada amb *«Si plou, porto paraigua»*.
   - **M3–M5 (Mons possibles i operadors modals)**: Escenaris alternatius connectats per fletxes, `◇` (*"pot passar en almenys un escenari"*), `□` (*"passarà segur a tots els escenaris"*) i veritat vàcua.
   - **M6–M8 (Dualitat, Sistemes de Kripke i Aplicacions)**: Equivalències mirall (`¬◇p ↔ □¬p`), salts dobles (`□◇r`), contramodel de `□p → p` (Sistemes K vs T) i lògica epistèmica (detectius), deòntica i temporal.
3. **Pràctica guiada** (`js/practice.js`): una frase per fer certa, una sola instrucció cada vegada, només els botons que serveixen i «Ajuda'm», que assenyala què s'ha de tocar. Els símbols surten al final, i només si es volen veure.
4. **Traductor automàtic a català planer i desglossament pas a pas** de qualsevol fórmula modal.
5. **Laboratori de Kripke complet** (per a experts), **5 reptes**, **preguntes** (amb paraules i sense rellotge, o amb símbols i 60 segons) i **Grimori amb simulador d'interruptors**.
6. **Adaptada a iPhone** (`mobile/ios/MultiversModal.xcodeproj` amb `WKWebView` offline i selector `Aa` de mida de lletra).

## 🛠️ Generar i compilar

- **Web:** la pàgina només carrega `js/bundle.js`. Després de canviar qualsevol mòdul de `js/`, executa `python3 scripts/build.py` abans de publicar.
- **iPhone:** obre `mobile/ios/MultiversModal.xcodeproj` amb Xcode i compila. La fase «Genera www» posa la web dins de l'app cada vegada; no cal copiar res a mà.
