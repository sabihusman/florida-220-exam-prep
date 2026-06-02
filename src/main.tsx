import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { AppStateProvider } from "./services/storage";
import { AuthProvider, useAuth } from "./services/auth";
import { Login } from "./screens/Login";
import "./index.css";

function Root() {
  const { user } = useAuth();
  if (!user) return <Login />;
  return (
    <AppStateProvider>
      <App />
    </AppStateProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </React.StrictMode>
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // PWA support is progressive; the app works normally if registration is blocked.
    });
  });
}
