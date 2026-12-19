import { generateJwt } from "@coinbase/cdp-sdk/auth";

export const COINBASE_ONRAMP_HOST = "api.developer.coinbase.com";

export function snakeToCamelKeys<T>(value: unknown): T {
  if (Array.isArray(value)) {
    return value.map((item) => snakeToCamelKeys(item)) as T;
  }

  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      const camelKey = key.replace(/_([a-z])/g, (_, char: string) =>
        char.toUpperCase(),
      );
      result[camelKey] = snakeToCamelKeys(entry);
    }
    return result as T;
  }

  return value as T;
}

export async function createCoinbaseOnrampJwt(
  method: "GET" | "POST",
  path: string,
): Promise<string> {
  const apiKeyId = process.env.CDP_API_KEY_ID;
  const rawSecret = process.env.CDP_API_KEY_SECRET;

  if (!apiKeyId || !rawSecret) {
    throw new Error("CDP_API_KEY_ID and CDP_API_KEY_SECRET must be configured");
  }

  const apiKeySecret = rawSecret.replace(/\\n/g, "\n");

  return generateJwt({
    apiKeyId,
    apiKeySecret,
    requestMethod: method,
    requestHost: COINBASE_ONRAMP_HOST,
    requestPath: path,
    expiresIn: 120,
  });
}

export async function parseCoinbaseError(response: Response): Promise<string> {
  const text = await response.text().catch(() => "");
  if (!text) {
    return `Coinbase Onramp API error (${response.status})`;
  }
  try {
    const json = JSON.parse(text) as { message?: string; error?: string };
    return (
      json.message ||
      json.error ||
      `Coinbase Onramp API error (${response.status})`
    );
  } catch {
    return text;
  }
}
