import SwiftUI
import WebKit

@main
struct MultiversModalApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 244.0 / 255.0, green: 247.0 / 255.0, blue: 1.0)
                    .ignoresSafeArea()
                // Fins a la vora de baix: la barra de navegació ja deixa l'espai de l'indicador d'inici
                MultiversWebView()
                    .ignoresSafeArea(.container, edges: .bottom)
            }
            .preferredColorScheme(.light)
        }
    }
}

struct MultiversWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: CGRect(x: 0, y: 0, width: 430, height: 932), configuration: config)
        let bg = UIColor(red: 244.0 / 255.0, green: 247.0 / 255.0, blue: 1.0, alpha: 1.0)
        webView.isOpaque = false
        webView.backgroundColor = bg
        webView.scrollView.backgroundColor = bg
        webView.scrollView.bounces = true
        webView.scrollView.showsHorizontalScrollIndicator = false

        if let wwwURL = Bundle.main.url(forResource: "www", withExtension: nil) {
            let indexURL = wwwURL.appendingPathComponent("index.html")
            webView.loadFileURL(indexURL, allowingReadAccessTo: wwwURL)
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
