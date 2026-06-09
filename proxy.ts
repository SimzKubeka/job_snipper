import { updateSession, type CookieOptions, type CookieStore } from "@insforge/sdk/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/dashboard", "/profile", "/find-jobs"];

function isProtectedPath(pathname: string): boolean {
  return protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function createRequestCookieStore(request: NextRequest): CookieStore {
  function set(name: string, value: string, options?: CookieOptions): unknown;
  function set(options: { name: string; value: string } & CookieOptions): unknown;
  function set(
    nameOrOptions: string | ({ name: string; value: string } & CookieOptions),
    value?: string,
  ): unknown {
    if (typeof nameOrOptions === "string" && value) {
      request.cookies.set(nameOrOptions, value);
      return undefined;
    }

    if (typeof nameOrOptions !== "string") {
      request.cookies.set(nameOrOptions.name, nameOrOptions.value);
    }

    return undefined;
  }

  function remove(name: string): unknown;
  function remove(options: { name: string } & CookieOptions): unknown;
  function remove(nameOrOptions: string | ({ name: string } & CookieOptions)): unknown {
    request.cookies.delete(
      typeof nameOrOptions === "string" ? nameOrOptions : nameOrOptions.name,
    );
    return undefined;
  }

  return {
    get: (name: string) => request.cookies.get(name),
    set,
    delete: remove,
  };
}

function createResponseCookieStore(response: NextResponse): CookieStore {
  function set(name: string, value: string, options?: CookieOptions): unknown;
  function set(options: { name: string; value: string } & CookieOptions): unknown;
  function set(
    nameOrOptions: string | ({ name: string; value: string } & CookieOptions),
    value?: string,
    options?: CookieOptions,
  ): unknown {
    if (typeof nameOrOptions === "string" && value) {
      response.cookies.set(nameOrOptions, value, options);
      return undefined;
    }

    if (typeof nameOrOptions !== "string") {
      response.cookies.set(nameOrOptions.name, nameOrOptions.value, nameOrOptions);
    }

    return undefined;
  }

  function remove(name: string): unknown;
  function remove(options: { name: string } & CookieOptions): unknown;
  function remove(nameOrOptions: string | ({ name: string } & CookieOptions)): unknown {
    response.cookies.delete(
      typeof nameOrOptions === "string" ? nameOrOptions : nameOrOptions.name,
    );
    return undefined;
  }

  return {
    get: (name: string) => response.cookies.get(name),
    set,
    delete: remove,
  };
}

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });
  const { accessToken } = await updateSession({
    requestCookies: createRequestCookieStore(request),
    responseCookies: createResponseCookieStore(response),
  });

  if (isProtectedPath(request.nextUrl.pathname) && !accessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/find-jobs/:path*", "/login"],
};
