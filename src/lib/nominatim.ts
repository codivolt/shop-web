const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org";
const NOMINATIM_TIMEOUT_MS = 8_000;

export class NominatimTimeoutError extends Error {
  constructor() {
    super("زمان پاسخ سرویس نقشه به پایان رسید");
    this.name = "NominatimTimeoutError";
  }
}

type NominatimParams = Record<string, string | number>;

/**
 * درخواست به Nominatim با تایم‌اوت ۸ ثانیه.
 * مرورگرها اجازه‌ی ست‌کردن User-Agent را ندارند؛ در عوض (در صورت وجود)
 * ایمیل از env خوانده و زبان پاسخ فارسی درخواست می‌شود.
 */
export async function fetchNominatim<T>(
  path: "search" | "reverse",
  params: NominatimParams,
): Promise<T> {
  const url = new URL(`${NOMINATIM_BASE_URL}/${path}`);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("accept-language", "fa");

  const email = process.env.NEXT_PUBLIC_NOMINATIM_EMAIL;
  if (email) url.searchParams.set("email", email);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NOMINATIM_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { "Accept-Language": "fa" },
    });
    if (!response.ok) {
      throw new Error(`سرویس نقشه پاسخ نداد (${response.status})`);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new NominatimTimeoutError();
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new NominatimTimeoutError();
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
