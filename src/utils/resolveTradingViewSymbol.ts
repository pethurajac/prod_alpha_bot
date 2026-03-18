import { ExchangeName } from "./pairFormatter";

export function resolveTradingViewSymbol(
  exchange: ExchangeName,
  pair: string
): { symbol: string; exchange: string; displayPair: string } {
  const normalizedExchange = exchange.toLowerCase() as ExchangeName;

  const [baseRaw, quoteRaw] = pair.toUpperCase().trim().split("/");
  if (!baseRaw || !quoteRaw) {
    throw new Error(`Invalid pair: ${pair}`);
  }

  const base = baseRaw;
  const quote = quoteRaw;

  // Default TradingView format: BASEQUOTE (BTCUSDT)
  const cleanSymbol = `${base}${quote}`;


  switch (normalizedExchange) {
    /**
     * ✅ UPBIT
     * TradingView uses KRW first for KRW markets:
     * USDT/KRW -> KRWUSDT
     * BTC/KRW  -> KRWBTC
     */
    case "upbit": {
      const tvSymbol = quote === "KRW" ? `${base}${quote}` : cleanSymbol;
      return {
        symbol: `UPBIT:${tvSymbol}`,
        exchange: "UPBIT",
        displayPair: pair,
      };
    }

    /**
     * ✅ BITHUMB
     * TradingView uses standard BASEQUOTE format:
     * USDT/KRW -> USDTKRW
     *
     * Fallback to BINANCE for non-KRW pairs (e.g. BTC/USDT)
     * because TradingView only supports KRW pairs for Bithumb.
     */
    case "bithumb": {
      if (quote === "KRW") {
        return {
          symbol: `BITHUMB:${cleanSymbol}`,
          exchange: "BITHUMB",
          displayPair: pair,
        };
      }

      return {
        symbol: `BINANCE:${cleanSymbol}`,
        exchange: "BINANCE",
        displayPair: pair,
      };
    }

    /**
     * ✅ BINANCE
     * Normal BASEQUOTE format
     */
    case "binance":
      return {
        symbol: `BINANCE:${cleanSymbol}`,
        exchange: "BINANCE",
        displayPair: pair,
      };

    /**
     * ✅ BYBIT
     */
    case "bybit":
      return {
        symbol: `BYBIT:${cleanSymbol}`,
        exchange: "BYBIT",
        displayPair: pair,
      };

    /**
     * ✅ BITGET
     */
    case "bitget":
      return {
        symbol: `BITGET:${cleanSymbol}`,
        exchange: "BITGET",
        displayPair: pair,
      };

    /**
     * ✅ OKX
     */
    case "okx":
      return {
        symbol: `OKX:${cleanSymbol}`,
        exchange: "OKX",
        displayPair: pair,
      };

    /**
     * ✅ KUCOIN
     * TradingView format: KUCOIN:BTCUSDT
     */
    case "kucoin":
      return {
        symbol: `KUCOIN:${cleanSymbol}`,
        exchange: "KUCOIN",
        displayPair: pair,
      };

    /**
     * ✅ GATEIO / GATE
     * TradingView format: GATE:BTCUSDT
     */
    case "gate":
    case "gateio": {
      const gateSymbol = `${base}${quote}`;
      return {
        symbol: `GATEIO:${gateSymbol}`,
        exchange: "GATEIO",
        displayPair: pair,
      };
    }

    /**
     * ✅ COINBASE + KRAKEN (optional USDT->USD fallback)
     * TradingView often lists BTCUSD but not BTCUSDT on these
     */
    case "coinbase":
    case "kraken": {
      const q = quote === "USDT" ? "USD" : quote;
      const tvSymbol = `${base}${q}`;
      return {
        symbol: `${normalizedExchange.toUpperCase()}:${tvSymbol}`,
        exchange: normalizedExchange.toUpperCase(),
        displayPair: pair,
      };
    }

    /**
     * ✅ MEXC
     */
    case "mexc":
      return {
        symbol: `MEXC:${base}${quote}`,
        exchange: "MEXC",
        displayPair: pair,
      };

    /**
     * ✅ BITMART
     */
    case "bitmart":
      return {
        symbol: `BITMART:${cleanSymbol}`,
        exchange: "BITMART",
        displayPair: pair,
      };

    /**
     * ✅ HALLAEX
     */
    case "hallaex":
      return {
        symbol: `HALLAEX:${cleanSymbol}`,
        exchange: "HALLAEX",
        displayPair: pair,
      };

    /**
     * ✅ COINONE
     */
    case "coinone": {
      if (quote !== "KRW") {
        throw new Error("TradingView supports COINONE KRW pairs only");
      }
      return {
        symbol: `COINONE:${base}${quote}`,
        exchange: "COINONE",
        displayPair: pair,
      };
    }

    default: {
      // General fallback that tries to handle USDT -> USD if needed
      const tvSymbol = quote === "USDT" ? `${base}USD` : cleanSymbol;
      return {
        symbol: `${(normalizedExchange as string).toUpperCase()}:${tvSymbol}`,
        exchange: (normalizedExchange as string).toUpperCase(),
        displayPair: pair,
      };
    }
  }
}

