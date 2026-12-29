// Obre la web de l'app amb el motor de Safari, com ho fa l'iPhone, i hi executa pantalles.js en quatre mides: telèfon dret, telèfon petit, telèfon de costat i iPad.
// No desa res: cada vegada comença sense progrés i no toca el de ningú.
import Cocoa
import WebKit

let www = URL(fileURLWithPath: CommandLine.arguments[1])
let script = try! String(contentsOfFile: CommandLine.arguments[2], encoding: .utf8)
var sizes = [NSSize(width: 393, height: 852), NSSize(width: 320, height: 640), NSSize(width: 852, height: 393), NSSize(width: 1032, height: 1376)]
var failed = false
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)

final class Runner: NSObject, WKNavigationDelegate {
  var web: WKWebView!
  var window: NSWindow!
  var size = NSSize.zero

  func next() {
    if sizes.isEmpty { exit(failed ? 1 : 0) }
    size = sizes.removeFirst()
    let cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = .nonPersistent()
    // Només per a la prova: així un error de l'app diu què ha passat i no només «Script error.»
    cfg.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
    cfg.userContentController.addUserScript(WKUserScript(source: """
      window.__errors = [];
      addEventListener('error', e => __errors.push(String(e.message)));
      addEventListener('unhandledrejection', e => __errors.push(String(e.reason)));
      const original = console.error; console.error = (...a) => { __errors.push(a.join(' ')); original(...a); };
      """, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    web = WKWebView(frame: NSRect(origin: .zero, size: size), configuration: cfg)
    window = NSWindow(contentRect: web.frame, styleMask: [.borderless], backing: .buffered, defer: false)
    window.contentView = web
    web.navigationDelegate = self
    web.loadFileURL(www.appendingPathComponent("index.html"), allowingReadAccessTo: www)
  }

  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    w.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { result in
      let label = "\(Int(self.size.width))×\(Int(self.size.height))"
      switch result {
      case .success(let value):
        let data = value as! [String: Any]
        let problems = data["problems"] as! [String]
        let seen = data["seen"] as! [String: Int]
        let summary = seen.sorted { $0.key < $1.key }.map { "\($0.value) \($0.key)" }.joined(separator: ", ")
        problems.prefix(20).forEach { print("  ✗ \(label) \($0)") }
        print("  \(label): \(summary) · \(problems.count) errors")
        if !problems.isEmpty { failed = true }
      case .failure(let error):
        let info = (error as NSError).userInfo["WKJavaScriptExceptionMessage"] as? String
        print("  ✗ \(label) la prova s'ha aturat: \(info ?? error.localizedDescription)")
        failed = true
      }
      self.next()
    }
  }
}

let runner = Runner()
runner.next()
DispatchQueue.main.asyncAfter(deadline: .now() + 150) { print("  ✗ temps esgotat"); exit(1) }
app.run()
