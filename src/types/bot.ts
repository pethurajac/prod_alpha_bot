// src/types/bot.ts

// ---- BOT CATEGORY ----
export type BotCategory = "commonbot" | "strategybot" | "aibot";

// ---- BOT STATUS ----
export type BotStatus = "Running" | "Paused" | "Stopped" | string;


// =====================================================================
// COMMON BOT
// Supports Natural, Random, Steady, Flash & Depth Brush in ONE config
// =====================================================================
export interface CommonBotForm {
  id: string;
  exchange: string;
  pair: string;
  strategy: string;
  config: {
    // Natural / Steady / Random
    priceDiffThreshold?: string | number;
    orderSizeMin?: string | number;
    orderSizeMax?: string | number;
    piecesMin?: string | number;
    piecesMax?: string | number;
    intervalMin?: string | number;
    intervalMax?: string | number;

    // FLASH BOT
    flashTimeMin?: string | number;
    flashTimeMax?: string | number;
    flashGearMin?: string | number;
    flashGearMax?: string | number;
    flashAmountMin?: string | number;
    flashAmountMax?: string | number;
    flashDivMin?: string | number;
    flashDivMax?: string | number;

    // DEPTH BRUSH
    buyAmountMin?: string | number;
    buyAmountMax?: string | number;
    buySheetMin?: string | number;
    buySheetMax?: string | number;
    sellAmountMin?: string | number;
    sellAmountMax?: string | number;
    sellSheetMin?: string | number;
    sellSheetMax?: string | number;
    depthBuyPercent?: string | number;
    depthSellPercent?: string | number;
    priceModel?: "current" | "fixed";
    fixedPrice?: string | number;
    durationMin?: string | number;
    durationMax?: string | number;

    description?: string;
  };
}


// =====================================================================
// STRATEGIC BOT
// =====================================================================
export interface StrategicBotConfigForm {
  orderType: string;
  targetPrice: string;
  moneyLimit: string;
  totalMinutes: string;
  amountMin: string;
  amountMax: string;
}

export interface StrategicBotForm {
  id: string;
  exchange: string;
  pair: string;
  strategy: string;
  config: StrategicBotConfigForm;
}


// =====================================================================
// AI BOT
// =====================================================================
export interface AIBotConfigForm {
  investFunds: string;
  launchMode: string;
  sheetNumber: string;
  investToken: string;
  minPrice: string;
  maxPrice: string;
  note: string;
}

export interface AIBotForm {
  id: string;
  exchange: string;
  pair: string;
  strategy: string;
  config: AIBotConfigForm;
}


// =====================================================================
// UNION — used in validation / forms
// =====================================================================
export type AnyBotForm = CommonBotForm | StrategicBotForm | AIBotForm;


// =====================================================================
// API BOT SHAPE (returned from backend)
// =====================================================================
export interface Bot<TConfig = any> {
  _id: string;
  category: BotCategory;
  exchange: string;
  pair: string;
  strategy: string;
  status: BotStatus;
  config: TConfig;
  runtime?: number;
  stopReason?: string;
}
