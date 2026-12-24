# 🚪 Multivers Modal — Les Portes del Possible

Aplicació interactiva, visual i gamificada en **català** per **aprendre lògica modal des de zero absolut**, pensada per a un públic jove (web + app nativa d'iOS per a iPhone).

- 🌐 **App interactiva en viu:** https://sergicas.github.io/multivers-modal/
- 📋 **Dossier complet d'auditoria (un sol enllaç amb tot el codi font per a IA / Claude):** https://sergicas.github.io/multivers-modal/auditoria.txt
- 💻 **Repositori GitHub:** https://github.com/sergicas/multivers-modal

## ✨ Enfocament didàctic i funcionalitats

1. **Metàfora quotidiana 100% intuïtiva ("Finestres i Portes d'Escenaris Possibles")**:
   - `🌧️ p` = **Plou** *(si és `NO`, la finestra mostra sol `☀️`)*
   - `☂️ q` = **Portes paraigua**
   - `🎉 r` = **Fem festa**
2. **Ruta guiada des de zero (9 Missions, M0–M8)**:
   - **M0–M2 (Base proposicional)**: Cert/Fals (`p`), connectors (`¬`, `∧`, `∨`) i la implicació (`p → q`) explicada amb *«Si plou, agafo el paraigua»*.
   - **M3–M5 (Mons possibles i operadors modals)**: Escenaris alternatius connectats per fletxes, `◇` (*"pot passar en almenys un escenari"*), `□` (*"passarà segur a tots els escenaris"*) i veritat vàcua.
   - **M6–M8 (Dualitat, Sistemes de Kripke i Aplicacions)**: Equivalències mirall (`¬◇p ↔ □¬p`), salts dobles (`□◇r`), contramodel de `□p → p` (Sistemes K vs T) i lògica epistèmica (detectius), deòntica i temporal.
3. **Traductor automàtic a català planer i desglossament pas a pas** de qualsevol fórmula modal.
4. **Laboratori de Kripke complet**, **Constructor d'Escenaris** (5 reptes), **Quiz Quàntic Arcade** (contra-rellotge o Zen) i **Grimori amb simulador d'interruptors**.
5. **Adaptada a iPhone** (`mobile/ios/MultiversModal.xcodeproj` amb `WKWebView` offline, zoom intel·ligent de targetes i selector `Aa` de mida de lletra).

## 🛠️ Generar i compilar

- **Web:** la pàgina només carrega `js/bundle.js`. Després de canviar qualsevol mòdul de `js/`, executa `python3 scripts/build.py` abans de publicar.
- **iPhone:** obre `mobile/ios/MultiversModal.xcodeproj` amb Xcode i compila. La fase «Genera www» posa la web dins de l'app cada vegada; no cal copiar res a mà.
