// DealVerdict dev server: serves app/ on http://localhost:8080 so the site
// can be opened in a desktop browser and screenshotted. Standard library
// only; `node serve.ts --port <n>` picks another port. Development
// convenience, not a production server.

import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = resolve(fileURLToPath(new URL("./app", import.meta.url)));
const args = process.argv.slice(2);
const portFlag = args.indexOf("--port");
const wanted = portFlag === -1 ? 8080 : Number(args[portFlag + 1]);
const port = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

createServer((request, response) => {
  const urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const file = resolve(join(appRoot, normalize(urlPath).replace(/^(\.\.[/\\])+/, "")));
  if (!file.startsWith(appRoot + sep) && file !== appRoot) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  const target = file === appRoot ? join(appRoot, "index.html") : file;
  let info;
  try {
    info = statSync(target);
  } catch {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  if (!info.isFile()) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  response.writeHead(200, { "content-type": MIME[extname(target)] ?? "application/octet-stream" });
  createReadStream(target).pipe(response);
}).listen(port, () => console.log(`DealVerdict dev server: http://localhost:${port}`));
