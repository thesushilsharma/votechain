import type { OnrampBuyQuoteResponse } from "@coinbase/cdp-react";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  COINBASE_ONRAMP_HOST,
  createCoinbaseOnrampJwt,
  parseCoinbaseError,
  snakeToCamelKeys,
} from "@/lib/onramp-server";

const buyQuoteBodySchema = z.object({
  purchaseCurrency: z.string().trim().min(1),
  purchaseNetwork: z.string().trim().min(1).optional(),
  paymentAmount: z.string().trim().min(1),
  paymentCurrency: z.string().trim().min(1),
  paymentMethod: z.string().trim().min(1),
  country: z.string().trim().min(2).max(2),
  subdivision: z.string().trim().optional(),
  destinationAddress: z.string().trim().optional(),
});

const BUY_QUOTE_PATH = "/onramp/v1/buy/quote";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = buyQuoteBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const {
    purchaseCurrency,
    purchaseNetwork,
    paymentAmount,
    paymentCurrency,
    paymentMethod,
    country,
    subdivision,
    destinationAddress,
  } = parsed.data;

  const payload: Record<string, string> = {
    purchase_currency: purchaseCurrency.toUpperCase(),
    payment_amount: paymentAmount,
    payment_currency: paymentCurrency.toUpperCase(),
    payment_method: paymentMethod,
    country: country.toUpperCase(),
  };

  if (purchaseNetwork) {
    payload.purchase_network = purchaseNetwork.toLowerCase();
  }
  if (subdivision) {
    payload.subdivision = subdivision.toUpperCase();
  }
  if (destinationAddress) {
    payload.destination_address = destinationAddress;
  }

  try {
    const token = await createCoinbaseOnrampJwt("POST", BUY_QUOTE_PATH);

    const upstreamRes = await fetch(
      `https://${COINBASE_ONRAMP_HOST}${BUY_QUOTE_PATH}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
      },
    );

    if (!upstreamRes.ok) {
      const message = await parseCoinbaseError(upstreamRes);
      return NextResponse.json(
        { error: message },
        { status: upstreamRes.status },
      );
    }

    const data = await upstreamRes.json();
    const normalized = snakeToCamelKeys<OnrampBuyQuoteResponse>(data);
    return NextResponse.json(normalized);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create buy quote";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
