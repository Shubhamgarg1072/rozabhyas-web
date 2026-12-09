import { setupWorker } from "msw/browser";
import { createHandlers } from "./handlers";
import { createDb } from "./db";

export const worker = setupWorker(
  ...createHandlers(
    import.meta.env.VITE_API_BASE_URL,
    400,
    createDb("rozabhyas-mock-db"),
  ),
);
