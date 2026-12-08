import { setupServer } from "msw/node";
import { createHandlers } from "./handlers";

export const TEST_API_BASE = "http://localhost/api";

export const server = setupServer(...createHandlers(TEST_API_BASE));
