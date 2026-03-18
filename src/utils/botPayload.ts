// src/utils/botPayload.ts
import { CommonBotForm, StrategicBotForm, AIBotForm } from "../types/bot";

const cleanConfig = (obj: any) => {
  const result: any = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== "" && v !== undefined && v !== null) result[k] = v;
  });
  return result;
};

export function buildBotPayload(
  formData: CommonBotForm | StrategicBotForm | AIBotForm,
  category: string
) {
  const { id, exchange, pair, strategy, config } = formData;

  const parsedConfig: any = {};
  Object.entries(config).forEach(([key, value]) => {
    if (value === "" || value === undefined || value === null) return;
    parsedConfig[key] = isNaN(Number(value)) ? value : Number(value);
  });

  if (strategy?.toLowerCase() === "flash") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: cleanConfig(parsedConfig),
    };
  }

  if (strategy?.toLowerCase() === "depthbrush") {
    return {
      id,
      category,
      exchange,
      pair,
      strategy,
      config: cleanConfig({
        ...parsedConfig,
        ...(parsedConfig.priceModel !== "fixed" ? { fixedPrice: undefined } : {}),
      }),
    };
  }

  return {
    id,
    category,
    exchange,
    pair,
    strategy,
    config: cleanConfig(parsedConfig),
  };
}


// import { CommonBotForm, StrategicBotForm, AIBotForm } from "../types/bot";

// export function buildBotPayload(
//   formData: CommonBotForm | StrategicBotForm | AIBotForm,
//   category: string
// ) {
//   const { id, exchange, pair, strategy, config } = formData;

//   // Convert string → number only when numeric
//   const parsedConfig: any = {};
//   Object.entries(config).forEach(([key, value]) => {
//     if (value === "" || value === undefined || value === null) return;
//     parsedConfig[key] = isNaN(Number(value)) ? value : Number(value);
//   });

//   // ---------- FLASH BOT MAP ----------
//   if (strategy?.toLowerCase() === "flash") {
//     return {
//       id,
//       category,
//       exchange,
//       pair,
//       strategy,
//       config: {
//         flashTimeMin: parsedConfig.flashTimeMin,
//         flashTimeMax: parsedConfig.flashTimeMax,
//         flashGearMin: parsedConfig.flashGearMin,
//         flashGearMax: parsedConfig.flashGearMax,
//         flashAmountMin: parsedConfig.flashAmountMin,
//         flashAmountMax: parsedConfig.flashAmountMax,
//         flashDivMin: parsedConfig.flashDivMin,
//         flashDivMax: parsedConfig.flashDivMax,
//         description: parsedConfig.description ?? "",
//       },
//     };
//   }

//   // ---------- DEPTH BRUSH BOT MAP ----------
//   if (strategy?.toLowerCase() === "depthbrush") {
//     return {
//       id,
//       category,
//       exchange,
//       pair,
//       strategy,
//       config: {
//         buyAmountMin: parsedConfig.buyAmountMin,
//         buyAmountMax: parsedConfig.buyAmountMax,
//         buySheetMin: parsedConfig.buySheetMin,
//         buySheetMax: parsedConfig.buySheetMax,
//         sellAmountMin: parsedConfig.sellAmountMin,
//         sellAmountMax: parsedConfig.sellAmountMax,
//         sellSheetMin: parsedConfig.sellSheetMin,
//         sellSheetMax: parsedConfig.sellSheetMax,
//         depthBuyPercent: parsedConfig.depthBuyPercent,
//         depthSellPercent: parsedConfig.depthSellPercent,
//         priceModel: parsedConfig.priceModel, // current | fixed
//         ...(parsedConfig.priceModel === "fixed"
//           ? { fixedPrice: parsedConfig.fixedPrice }
//           : {}),
//         durationMin: parsedConfig.durationMin,
//         durationMax: parsedConfig.durationMax,
//         description: parsedConfig.description ?? "",
//       },
//     };
//   }

//   // ---------- DEFAULT COMMON BOT MAP ----------
//   if (category === "commonbot") {
//     return {
//       id,
//       category,
//       exchange,
//       pair,
//       strategy,
//       config: {
//         priceDiffThreshold: parsedConfig.priceDiffThreshold,
//         orderSizeMin: parsedConfig.orderSizeMin,
//         orderSizeMax: parsedConfig.orderSizeMax,
//         piecesMin: parsedConfig.piecesMin,
//         piecesMax: parsedConfig.piecesMax,
//         intervalMin: parsedConfig.intervalMin,
//         intervalMax: parsedConfig.intervalMax,
//         description: parsedConfig.description ?? "",
//       },
//     };
//   }

//   // ---------- STRATEGIC BOT ----------
//   if (category === "strategybot") {
//     return {
//       id,
//       category,
//       exchange,
//       pair,
//       strategy,
//       config: parsedConfig,
//     };
//   }

//   // ---------- AI BOT ----------
//   if (category === "aibot") {
//     return {
//       id,
//       category,
//       exchange,
//       pair,
//       strategy,
//       config: parsedConfig,
//     };
//   }

//   throw new Error("⚠ Unknown bot category or strategy in buildBotPayload");
// }
