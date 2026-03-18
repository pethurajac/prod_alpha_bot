import { CommonBotForm, StrategicBotForm, AIBotForm } from "../types/bot";

export function buildBotPayload(
  formData: CommonBotForm | StrategicBotForm | AIBotForm,
  category: string
) {
  const { id, exchange, pair, strategy, config } = formData;
  const strat = strategy?.toLowerCase();

  // Convert strings → numbers when numeric
  const norm = (obj: any) =>
    Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [
        k,
        v === "" ? null : isNaN(Number(v)) ? v : Number(v),
      ])
    );

  let parsed = norm(config);

  // ---------- FLASH BOT ----------
  if (strat === "flash") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: {
        flashTimeMin: parsed.flashTimeMin,
        flashTimeMax: parsed.flashTimeMax,
        flashGearMin: parsed.flashGearMin,
        flashGearMax: parsed.flashGearMax,
        flashAmountMin: parsed.flashAmountMin,
        flashAmountMax: parsed.flashAmountMax,
        flashDivMin: parsed.flashDivMin,
        flashDivMax: parsed.flashDivMax,
      },
    };
  }

  // ---------- DEPTH BRUSH BOT ----------
  if (strat === "depthbrush") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: {
        buyAmountMin: parsed.buyAmountMin,
        buyAmountMax: parsed.buyAmountMax,
        buySheetMin: parsed.buySheetMin,
        buySheetMax: parsed.buySheetMax,
        sellAmountMin: parsed.sellAmountMin,
        sellAmountMax: parsed.sellAmountMax,
        sellSheetMin: parsed.sellSheetMin,
        sellSheetMax: parsed.sellSheetMax,
        priceModel: parsed.priceModel, // current | fixed
        ...(parsed.priceModel === "fixed" && { fixedPrice: parsed.fixedPrice }),
        durationMin: parsed.durationMin,
        durationMax: parsed.durationMax,
      },
    };
  }

  // ---------- NATURAL / STEADY / RANDOM ----------
  if (category === "commonbot") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: {
        priceDiffThreshold: parsed.priceDiffThreshold,
        orderSizeMin: parsed.orderSizeMin,
        orderSizeMax: parsed.orderSizeMax,
        piecesMin: parsed.piecesMin,
        piecesMax: parsed.piecesMax,
        intervalMin: parsed.intervalMin,
        intervalMax: parsed.intervalMax,
      },
    };
  }

  // ---------- STRATEGIC BOT ----------
  if (category === "strategybot") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: parsed,
    };
  }

  // ---------- AI BOT ----------
  if (category === "aibot") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: parsed,
    };
  }

  throw new Error("❌ Unknown bot category or strategy in buildBotPayload()");
}
