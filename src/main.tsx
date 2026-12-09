import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import "./index.css";
import { App } from "@/app/App";
import { createQueryClient } from "@/app/queryClient";
import { routes } from "@/app/routes";
import { connectAuth } from "@/features/auth/session";

async function enableMocks() {
  // literal check + dynamic import so msw is dropped from the production bundle
  if (import.meta.env.VITE_ENABLE_MOCKS === "true") {
    const { worker } = await import("./mocks/browser");
    await worker.start({ onUnhandledFrame: "bypass", quiet: true });
  }
}

const queryClient = createQueryClient();
connectAuth(queryClient);
const router = createBrowserRouter(routes);

enableMocks().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App queryClient={queryClient} router={router} />
    </StrictMode>,
  );
});
