import type {
  FetchBuyOptions,
  FetchBuyQuote,
  OnrampBuyOptionsResponse,
  OnrampBuyQuoteResponse,
} from "@coinbase/cdp-react";

/**
 * Fetches available Coinbase Onramp payment methods and purchase currencies
 * for a given country/subdivision via our server-side proxy route.
 */
export const getBuyOptions: FetchBuyOptions = async (params) => {
  const searchParams = new URLSearchParams({ country: params.country });
  if (params.subdivision) {
    searchParams.set("subdivision", params.subdivision);
  }

  const response = await fetch(
    `/api/onramp/buy-options?${searchParams.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || "Failed to fetch buy options");
  }

  return (await response.json()) as OnrampBuyOptionsResponse;
};

/**
 * Creates a Coinbase Onramp buy quote (and one-click onrampUrl when
 * destinationAddress is provided) via our server-side proxy route.
 */
export const createBuyQuote: FetchBuyQuote = async (params) => {
  const response = await fetch("/api/onramp/buy-quote", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || "Failed to create buy quote");
  }

  return (await response.json()) as OnrampBuyQuoteResponse;
};
