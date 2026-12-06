import { NextResponse, type NextRequest } from "next/server";

/**
 * Collapses the URL shapes that point at the same page into one canonical
 * address with a permanent redirect (301):
 * - trailing slashes            /products/      -> /products
 * - default first page          /products?page=1 -> /products
 * - empty query values          /products?q=    -> /products
 * - different parameter order   /products?category=b&page=2&brand=a
 *                               -> /products?brand=a&category=b&page=2
 */
export function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const source = nextUrl.searchParams;

  let pathname = nextUrl.pathname;
  let needsRedirect = false;

  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.replace(/\/+$/, "");
    needsRedirect = true;
  }

  const params = new URLSearchParams();
  const keys = [...new Set(source.keys())].sort();

  for (const key of keys) {
    for (const value of source.getAll(key)) {
      if (!value.trim()) {
        needsRedirect = true;
        continue;
      }

      if (key === "page") {
        const page = Number(value);
        if (!Number.isInteger(page) || page <= 1) {
          needsRedirect = true;
          continue;
        }
        if (String(page) !== value) needsRedirect = true;
        params.append(key, String(page));
        continue;
      }

      params.append(key, value);
    }
  }

  const search = params.toString();
  if (search !== source.toString()) needsRedirect = true;

  if (!needsRedirect) return NextResponse.next();

  const url = new URL(nextUrl.href);
  url.pathname = pathname;
  url.search = search;

  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
