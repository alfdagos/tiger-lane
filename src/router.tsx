import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();
  const basepath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const router = createRouter({
    routeTree,
    context: { queryClient },
    ...(basepath
      ? {
          rewrite: {
            input: ({ url }: { url: URL }) => {
              if (url.pathname === basepath) url.pathname = "/";
              else if (url.pathname.startsWith(`${basepath}/`)) {
                url.pathname = url.pathname.slice(basepath.length);
              }
              return url;
            },
            output: ({ url }: { url: URL }) => {
              url.pathname = `${basepath}${url.pathname}`;
              return url;
            },
          },
        }
      : {}),
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
