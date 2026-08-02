const CSRF_COOKIE_NAME = "csrf_token";

let memoryCsrfToken: string | null = null;

export function setCsrfToken(token: string | null): void {
  memoryCsrfToken = token && token.length > 0 ? token : null;
}

export function clearCsrfToken(): void {
  memoryCsrfToken = null;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1)) || null;
}

export function getCsrfToken(): string | null {
  return memoryCsrfToken || readCookie(CSRF_COOKIE_NAME);
}
