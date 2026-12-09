import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { expect, it, vi } from "vitest";
import { RouteError } from "./RouteError";

it("shows a friendly screen when a route fails to load", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const router = createMemoryRouter([
    {
      path: "/",
      errorElement: <RouteError />,
      loader: () => {
        throw new Error("chunk failed to load");
      },
      Component: () => null,
    },
  ]);
  render(<RouterProvider router={router} />);

  expect(
    await screen.findByRole("heading", { name: "Something went wrong" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
  log.mockRestore();
});
