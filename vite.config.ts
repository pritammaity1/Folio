import type { IncomingMessage, ServerResponse } from "node:http";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";

const apiRoutes: Record<string, string> = {
  "/api/posts": "/api/posts.ts",
  "/api/media": "/api/media.ts",
  "/api/uploadthing": "/api/uploadthing.ts",
};

interface FetchHandlerModule {
  default?: {
    fetch?: (request: Request) => Promise<Response> | Response;
  };
}

async function readRequestBody(req: IncomingMessage): Promise<Buffer | undefined> {
  const method = req.method?.toUpperCase() ?? "GET";
  if (method === "GET" || method === "HEAD") {
    return undefined;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  return chunks.length > 0 ? Buffer.concat(chunks) : undefined;
}

function toWebHeaders(req: IncomingMessage): Headers {
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        headers.append(key, item);
      }
    } else {
      headers.set(key, value);
    }
  }

  return headers;
}

async function sendWebResponse(res: ServerResponse, webResponse: Response) {
  res.statusCode = webResponse.status;

  webResponse.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  const arrayBuffer = await webResponse.arrayBuffer();
  res.end(Buffer.from(arrayBuffer));
}

function localApiPlugin(): Plugin {
  return {
    name: "folio-local-api",
    configureServer(server: ViteDevServer) {
      const env = loadEnv(server.config.mode, process.cwd(), "");
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value;
        }
      }

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? "";
        const pathname = rawUrl.split("?")[0] ?? "";
        const modulePath = apiRoutes[pathname];

        if (!modulePath) {
          next();
          return;
        }

        try {
          const mod = (await server.ssrLoadModule(
            modulePath,
          )) as FetchHandlerModule;
          const fetchHandler = mod.default?.fetch;

          if (typeof fetchHandler !== "function") {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: `API handler ${modulePath} is missing a default.fetch export.`,
              }),
            );
            return;
          }

          const host = req.headers.host ?? "localhost:5173";
          const requestUrl = `http://${host}${rawUrl}`;
          const body = await readRequestBody(req);
          const init: RequestInit = {
            method: req.method ?? "GET",
            headers: toWebHeaders(req),
          };

          if (body !== undefined) {
            init.body = new Uint8Array(body);
          }

          const webRequest = new Request(requestUrl, init);
          const webResponse = await fetchHandler(webRequest);
          await sendWebResponse(res, webResponse);
        } catch (error) {
          console.error(`Local API error handling ${pathname}:`, error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error:
                  error instanceof Error
                    ? error.message
                    : "Internal server error.",
              }),
            );
          }
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return undefined;
          }
          if (
            id.includes("firebase/firestore") ||
            id.includes("@firebase/firestore")
          ) {
            return "firebase-firestore";
          }
          if (
            id.includes("firebase/auth") ||
            id.includes("@firebase/auth") ||
            id.includes("firebase/app") ||
            id.includes("@firebase/app")
          ) {
            return "firebase-auth";
          }
          return undefined;
        },
      },
    },
  },
});
