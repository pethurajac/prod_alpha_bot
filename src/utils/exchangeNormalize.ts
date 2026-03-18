import { ExchangeName } from "./pairFormatter";

export const normalizeExchange = (
  exchange?: ExchangeName
): ExchangeName | undefined => {
  if (exchange === "gate") return "gateio";
  return exchange;
};
