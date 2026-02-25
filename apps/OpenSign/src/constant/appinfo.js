import defaultLogo from "../assets/images/digital-sign-logo.svg";
import { getEnv } from "./Utils";

export function serverUrl_fn() {
  const env = getEnv();
  const serverurl = env?.REACT_APP_SERVERURL
    ? env.REACT_APP_SERVERURL // env.REACT_APP_SERVERURL is used for prod
    : process.env.REACT_APP_SERVERURL; //  process.env.REACT_APP_SERVERURL is used for dev (locally)
  let baseUrl = serverurl ? serverurl : window.location.origin + "/api/app";
  // Local-dev convenience: if running frontend on localhost, default API to localhost:8080/app
  // This avoids a common "blank page" scenario where the UI points to /api/app (proxy) but no proxy is running.
  try {
    const loc = new URL(window.location.href);
    const isLocalhost = loc.hostname === "localhost" || loc.hostname === "127.0.0.1";
    if (!serverurl && isLocalhost) {
      baseUrl = "http://localhost:8080/app";
    }
  } catch {
    // ignore
  }
  return baseUrl;
}
export const appInfo = {
  appName: process.env.REACT_APP_APPNAME ? process.env.REACT_APP_APPNAME : "Digital-Sign",
  // Default logo fallback (can be overridden via env or tenant settings)
  applogo:
    process.env.REACT_APP_LOGO_URL ||
    (getEnv()?.REACT_APP_LOGO_URL ? getEnv().REACT_APP_LOGO_URL : "") ||
    defaultLogo,
  // Default favicon fallback (can be overridden via env)
  fev_Icon:
    process.env.REACT_APP_FAVICON_URL ||
    (getEnv()?.REACT_APP_FAVICON_URL ? getEnv().REACT_APP_FAVICON_URL : "") ||
    "/favicon.svg",
  appId: process.env.REACT_APP_APPID ? process.env.REACT_APP_APPID : "opensign",
  baseUrl: serverUrl_fn(),
  defaultRole: "contracts_User",
  googleClietId: process.env.REACT_APP_GOOGLECLIENTID
    ? `${process.env.REACT_APP_GOOGLECLIENTID}`
    : "",
  metaDescription: "Internal document signing and approval system.",
  settings: [
    {
      role: "contracts_Admin",
      menuId: "VPh91h0ZHk",
      pageType: "dashboard",
      pageId: "35KBoSgoAK",
      extended_class: "contracts_Users"
    },
    {
      role: "contracts_OrgAdmin",
      menuId: "VPh91h0ZHk",
      pageType: "dashboard",
      pageId: "35KBoSgoAK",
      extended_class: "contracts_Users"
    },
    {
      role: "contracts_Editor",
      menuId: "H9vRfEYKhT",
      pageType: "dashboard",
      pageId: "35KBoSgoAK",
      extended_class: "contracts_Users"
    },
    {
      role: "contracts_User",
      menuId: "H9vRfEYKhT",
      pageType: "dashboard",
      pageId: "35KBoSgoAK",
      extended_class: "contracts_Users"
    }
  ]
};
