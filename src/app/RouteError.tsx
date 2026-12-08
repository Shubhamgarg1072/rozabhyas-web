import { useRouteError } from "react-router";
import { Button } from "@/shared/components/Button";

// mostly catches failed lazy chunk loads after a deploy
export function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  return (
    <main id="main" className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-slate-900">Something went wrong</h1>
      <p className="mt-2 text-slate-600">
        Please reload the page and try again.
      </p>
      <Button className="mt-4" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </main>
  );
}

export function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
      <a href="/" className="mt-3 inline-block text-blue-700 underline">
        Go to dashboard
      </a>
    </div>
  );
}
