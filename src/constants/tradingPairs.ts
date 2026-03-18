export const TRADING_PAIRS = [
  { symbol: "BTC/USDT", display: "BTC/USDT" },
  { symbol: "ETH/USDT", display: "ETH/USDT" },
  { symbol: "BNB/USDT", display: "BNB/USDT" },
  { symbol: "SOL/USDT", display: "SOL/USDT" },
  { symbol: "ADA/USDT", display: "ADA/USDT" },
  { symbol: "TRX/USDT", display: "TRX/USDT" },
];
export const priceData = [
  { time: "10:00", price: 0.001 },
  { time: "10:30", price: 0.0012 },
  { time: "11:00", price: 0.0011 },
  { time: "11:30", price: 0.0015 },
  { time: "12:00", price: 0.0014 },
  { time: "12:30", price: 0.0017 },
  { time: "13:00", price: 0.0016 },
  { time: "13:30", price: 0.0019 },
  { time: "14:00", price: 0.0018 },
  { time: "14:30", price: 0.0021 },
];

export const volumeData = [
  { interval: "1", volume: 120 },
  { interval: "2", volume: 98 },
  { interval: "3", volume: 145 },
  { interval: "4", volume: 87 },
  { interval: "5", volume: 163 },
  { interval: "6", volume: 134 },
];
export const numericFields = {
  commonbot: [
    "priceDiffThreshold",
    "orderSizeMin",
    "orderSizeMax",
    "piecesMin",
    "piecesMax",
    "intervalMin",
    "intervalMax",
  ],
  strategybot: [
    "targetPrice",
    "moneyLimit",
    "totalMinutes",
    "amountMin",
    "amountMax",
  ],
  aibot: ["investFunds", "investToken", "minPrice", "maxPrice", "sheetNumber"],
};
export const STRATEGY_FIELDS: any = {
  naturalbrush: [
    { type: "row", key: "priceDiffThreshold", label: "Price Diff Threshold", unit: "%"  },
    {
      type: "range",
      key: ["orderSizeMin", "orderSizeMax"],
      label: "Order Size",
    },
    { type: "range", key: ["piecesMin", "piecesMax"], label: "Pieces" },
    { type: "range", key: ["intervalMin", "intervalMax"], label: "Interval" },
  ],
  steadybrush: "naturalbrush",
  randombrush: "naturalbrush",

  flash: [
    {
      type: "range",
      key: ["flashTimeMin", "flashTimeMax"],
      label: "Flashing Time (s)",
    },
    {
      type: "range",
      key: ["flashGearMin", "flashGearMax"],
      label: "Flashing Gear",
    },
    {
      type: "range",
      key: ["flashAmountMin", "flashAmountMax"],
      label: "Blink Single Amount",
    },
    {
      type: "range",
      key: ["flashDivMin", "flashDivMax"],
      label: "Flash Divisions",
    },
  ],

  depthbrush: [
    {
      type: "range",
      key: ["buyAmountMin", "buyAmountMax"],
      label: "Buy Amount",
    },
    { type: "range", key: ["buySheetMin", "buySheetMax"], label: "Buy Sheet" },
    {
      type: "range",
      key: ["sellAmountMin", "sellAmountMax"],
      label: "Sell Amount",
    },
    {
      type: "range",
      key: ["sellSheetMin", "sellSheetMax"],
      label: "Sell Sheet",
    },
    { type: "select-priceModel" },
    {
      type: "range",
      key: ["durationMin", "durationMax"],
      label: "Duration (sec)",
    },
  ],
};
export const COMMON_POPUP_META: any = {
  naturalbrush: {
    title: "Natural Brush",
    fields: [
      "priceDiffThreshold",
      "orderSizeMin",
      "orderSizeMax",
      "piecesMin",
      "piecesMax",
      "intervalMin",
      "intervalMax",
    ],
  },

  steadybrush: { title: "Steady Brush", fields: "naturalbrush" },
  randombrush: { title: "Random Brush", fields: "naturalbrush" },

  flash: {
    title: "Flash",
    fields: [
      "flashTimeMin",
      "flashTimeMax",
      "flashGearMin",
      "flashGearMax",
      "flashAmountMin",
      "flashAmountMax",
      "flashDivMin",
      "flashDivMax",
    ],
  },

  depthbrush: {
    title: "Depth Brush",
    fields: [
      "buyAmountMin",
      "buyAmountMax",
      "buySheetMin",
      "buySheetMax",
      "sellAmountMin",
      "sellAmountMax",
      "sellSheetMin",
      "sellSheetMax",

      // single input fields
      "depthBuyPercent",
      "depthSellPercent",
      "priceModel",
      "fixedPrice",

      "durationMin",
      "durationMax",
    ],
  },
};
