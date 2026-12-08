import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { I18nProvider } from "./lib/i18n.jsx";
import { AuthProvider } from "./context/AuthProvider.jsx";
import { ToastProvider } from "./context/ToastProvider.jsx";

import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "@fontsource/noto-sans-sinhala/sinhala-400.css";
import "@fontsource/noto-sans-sinhala/sinhala-600.css";
import "@fontsource/noto-sans-sinhala/sinhala-700.css";
import "./styles/tokens.css";
import "./styles/components.css";
import "./styles/portal.css";
import "./styles/auth.css";
import "./styles/landing.css";
import "./styles/pages.css";
import "./styles/tailwind.css";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
