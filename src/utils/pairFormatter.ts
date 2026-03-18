/**
 * Pair Formatter Utility
 * Handles pair formatting for WebSocket connections and TradingView charts
 */

export type ExchangeName =
  | "binance"
  | "bybit"
  | "upbit"
  | "bithumb"
  | "coinbase"
  | "kraken"
  | "gate"
  | "gateio"
  | "bitmart"
  | "bitget"
  | "coinone"
  | "hallaex"
  | "okx"
  | "mexc"
  | "kucoin";

/**
 * Format pair for WebSocket connections
 * Input: "BTC/USDT" or "USDT/KRW"
 * Output: Exchange-specific format
 */
export const formatWsPair = (exchange: ExchangeName, pair: string): string => {
  const [base, quote] = pair.split("/");
  if (!base || !quote) throw new Error(`Invalid pair: ${pair}`);

  switch (exchange) {
    case "binance":
      return `${base}${quote}`.toLowerCase(); // btcusdt

    case "bybit":
      return `${base}${quote}`.toUpperCase(); // BTCUSDT

    case "coinbase":
      return `${base}-${quote === "USDT" ? "USD" : quote}`; // BTC-USD

    case "kraken":
      return `${base}/${quote === "USDT" ? "USD" : quote}`; // BTC/USD

    case "upbit":
      if (quote === "KRW") {
        return `${quote}-${base}`; // KRW-USDT
      }
      return `${base}-${quote}`;

    case "bithumb":
      return `${base}_${quote}`;

    case "coinone":
      if (quote === "KRW") {
        return `${quote}-${base}`;
      }
      return `${base}-${quote}`;

    case "gate":
    case "gateio":
    case "bitmart":
    case "hallaex":
      return `${base}_${quote}`; // BTC_USDT

    case "bitget":
      return `${base}${quote}`.toUpperCase(); // XRPUSDT

    case "okx":
      return `${base}-${quote}`; // BTC-USDT

    case "mexc":
      return `${base}${quote}`; // BTCUSDT

    case "kucoin":
      return `${base}-${quote}`; // BTC-USDT

    default:
      throw new Error(`Unsupported WS exchange: ${exchange}`);
  }
};

/**
 * TradingView Exchange Mapping
 */
const TV_EXCHANGE_MAP: Record<ExchangeName, string> = {
  binance: "BINANCE",
  bybit: "BYBIT",
  upbit: "UPBIT",
  bithumb: "BITHUMB",
  coinbase: "COINBASE",
  kraken: "KRAKEN",
  gate: "GATEIO",
  gateio: "GATEIO",
  bitmart: "BITMART",
  bitget: "BITGET",
  coinone: "COINONE",
  hallaex: "HALLAEX",
  okx: "OKX",
  mexc: "MEXC",
  kucoin: "KUCOIN",
};

/**
 * Format pair for TradingView widget
 * Input: "BTC/USDT" or "USDT/KRW"
 * Output: "EXCHANGE:SYMBOL" format
 */
export const formatTradingViewSymbol = (
  exchange: ExchangeName,
  pair: string
): string => {
  const [base, quote] = pair.split("/");
  if (!base || !quote) throw new Error(`Invalid pair: ${pair}`);

  const tvExchange = TV_EXCHANGE_MAP[exchange];
  if (!tvExchange) throw new Error(`TradingView unsupported for ${exchange}`);

  switch (exchange) {
    case "binance":
      return `${tvExchange}:${base}${quote}`;

    case "bybit":
      return `${tvExchange}:${base}${quote}`;

    case "upbit":
      if (quote !== "KRW") {
        throw new Error("TradingView supports UPBIT KRW pairs only");
      }
      return `${tvExchange}:KRW${base}`;

    case "bithumb":
      return `${tvExchange}:${base}${quote}`;

    case "coinone":
      if (quote !== "KRW") {
        throw new Error("TradingView supports COINONE KRW pairs only");
      }
      return `${tvExchange}:KRW${base}`;

    case "coinbase":
      return `${tvExchange}:${base}${quote === "USDT" ? "USD" : quote}`;

    case "kraken":
      return `${tvExchange}:${base}${quote === "USDT" ? "USD" : quote}`;

    case "gate":
    case "gateio":
      return `${tvExchange}:${base}${quote}`;

    case "bitmart":
      return `${tvExchange}:${base}${quote}`;

    case "hallaex":
      return `${tvExchange}:${base}${quote}`;

    case "bitget":
      return `${tvExchange}:${base}${quote}`;

    case "okx":
      return `${tvExchange}:${base}${quote}`;

    case "kucoin":
      return `${tvExchange}:${base}${quote}`;

    default:
      return `${tvExchange}:${base}${quote}`;
  }
};

/**
 * Validate pair format
 */
export const validatePair = (pair: string): boolean => {
  if (!pair) return false;
  const parts = pair.split("/");
  return parts.length === 2 && parts[0].length > 0 && parts[1].length > 0;
};

/**
 * Normalize pair to standard format (BASE/QUOTE)
 */
export const normalizePair = (pair: string): string => {
  if (!pair) return "";
  // Remove any special characters and convert to BASE/QUOTE format
  const cleaned = pair.replace(/[-_]/g, "/").toUpperCase();
  return cleaned;
};