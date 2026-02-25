import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./styles/dark-theme-improvements.css";
import App from "./App";
import { showUpgradeProgress, hideUpgradeProgress } from "./utils";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import Parse from "parse";
import "./polyfills";
import { serverUrl_fn } from "./constant/appinfo";
import "./i18n";

// Show uncaught runtime errors directly in the UI (prevents "blank white screen" debugging loops)
function attachFatalErrorOverlay() {
  const render = (title, err) => {
    try {
      const root = document.getElementById("root");
      if (!root) return;
      const message =
        err?.stack ||
        err?.message ||
        (typeof err === "string" ? err : JSON.stringify(err, null, 2));
      root.innerHTML = `
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace; padding: 24px;">
          <div style="font-weight: 800; font-size: 18px; margin-bottom: 8px;">${title}</div>
          <pre style="white-space: pre-wrap; background: #0b1220; color: #e5e7eb; padding: 16px; border-radius: 8px; overflow: auto;">${String(
            message
          )
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")}</pre>
          <div style="margin-top: 12px; color: #475569; font-size: 12px;">
            If this persists, paste this error panel back into chat.
          </div>
        </div>
      `;
    } catch {
      // ignore
    }
  };

  window.addEventListener("error", (e) => render("Application Error", e?.error || e?.message));
  window.addEventListener("unhandledrejection", (e) =>
    render("Unhandled Promise Rejection", e?.reason)
  );
}

attachFatalErrorOverlay();

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    // eslint-disable-next-line no-console
    console.error("App render error:", error);
  }
  render() {
    if (this.state.error) {
      const msg =
        this.state.error?.stack ||
        this.state.error?.message ||
        String(this.state.error);
      return (
        <div
          style={{
            fontFamily:
              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
            padding: 24,
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 8 }}>
            Frontend crashed during render
          </div>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              background: "#0b1220",
              color: "#e5e7eb",
              padding: 16,
              borderRadius: 8,
              overflow: "auto",
            }}
          >
            {msg}
          </pre>
          <div style={{ marginTop: 12, color: "#475569", fontSize: 12 }}>
            Copy/paste this error into chat.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const appId =
  import.meta.env.VITE_APPID || process.env.REACT_APP_APPID || "opensign";
const serverUrl = serverUrl_fn();
Parse.initialize(appId);
Parse.serverURL = serverUrl;

if (localStorage.getItem("showUpgradeProgress")) {
  showUpgradeProgress();
}

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", "opensigndark");
}


const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </Provider>
);

hideUpgradeProgress();
localStorage.removeItem("showUpgradeProgress");

// Mark successful mount (used by index.html watchdog)
window.__DS_APP_MOUNTED = true;
