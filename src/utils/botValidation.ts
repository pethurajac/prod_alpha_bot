// ---------------------------------------------
// 🔹 Common Bot Validation
// ---------------------------------------------
// export const validateCommon = (data: any) => {
//   const errors: Record<string, string> = {};

//   if (!data.pair) errors.pair = "Pair is required.";
//   if (!data.strategy) errors.strategy = "Strategy is required.";
//   if (!data.config.priceDiffThreshold)
//     errors.priceDiffThreshold = "PriceDiffThreshold is required.";

//   // Order size range
//   if (!data.config.orderSizeMin || !data.config.orderSizeMax) {
//     errors.orderSize = "Order size range is required.";
//   } else if (Number(data.config.orderSizeMin) >= Number(data.config.orderSizeMax)) {
//     errors.orderSize = "Min should be less than Max for Order Size.";
//   }

//   // Pieces range
//   if (!data.config.piecesMin || !data.config.piecesMax) {
//     errors.pieces = "Pieces range is required.";
//   } else if (Number(data.config.piecesMin) >= Number(data.config.piecesMax)) {
//     errors.pieces = "Min should be less than Max for Pieces.";
//   }

//   // Interval range
//   if (!data.config.intervalMin || !data.config.intervalMax) {
//     errors.interval = "Interval range is required.";
//   } else if (Number(data.config.intervalMin) >= Number(data.config.intervalMax)) {
//     errors.interval = "Min should be less than Max for Interval.";
//   }

//   return errors;
// };

export const validateCommon = (form: any) => {
  const errors: any = {};
  const cfg = form.config || {};

  const numericPairs = [
    ["flashTimeMin", "flashTimeMax"],
    ["flashGearMin", "flashGearMax"],
    ["flashAmountMin", "flashAmountMax"],
    ["flashDivMin", "flashDivMax"],

    ["buyAmountMin", "buyAmountMax"],
    ["buySheetMin", "buySheetMax"],
    ["sellAmountMin", "sellAmountMax"],
    ["sellSheetMin", "sellSheetMax"],
    ["durationMin", "durationMax"],
  ];

  numericPairs.forEach(([min, max]) => {
    if (cfg[min] && cfg[max] && Number(cfg[min]) > Number(cfg[max])) {
      errors[min] = "Min must be ≤ Max";
      errors[max] = "Max must be ≥ Min";
    }
  });

  // 🔥 Depth Brush rule: fixedPrice required only when priceModel = fixed
  if (cfg.priceModel === "fixed" && !cfg.fixedPrice) {
    errors.fixedPrice = "fixedPrice required when priceModel is fixed";
  }

  // ❗ description is OPTIONAL — removed from validation
  return errors;
};

// ---------------------------------------------
// 🔹 Strategic Bot Validation
// ---------------------------------------------
export const validateStrategic = (data: any) => {
  const errors: Record<string, string> = {};

  if (!data.pair) errors.pair = "Pair is required.";
  if (!data.strategy) errors.strategy = "Strategy is required.";
  if (!data.config.orderType) errors.orderType = "Order Type is required.";
  if (!data.config.targetPrice) errors.targetPrice = "Target Price is required.";
  if (!data.config.moneyLimit) errors.moneyLimit = "Money Limit is required.";
  if (!data.config.totalMinutes) errors.totalMinutes = "Total Minutes is required.";

  // Amount range
  if (!data.config.amountMin || !data.config.amountMax) {
    errors.amount = "Amount range is required.";
  } else if (Number(data.config.amountMin) >= Number(data.config.amountMax)) {
    errors.amount = "Min should be less than Max for Amount.";
  }

  return errors;
};


// ---------------------------------------------
// 🔹 AI Bot Validation
// ---------------------------------------------
export const validateAI = (data: any) => {
  const errors: Record<string, string> = {};

  if (!data.pair) errors.pair = "Pair is required.";
  if (!data.strategy) errors.strategy = "Strategy is required.";
  if (!data.config.investFunds) errors.investFunds = "Invest Funds is required.";
  if (!data.config.launchMode) errors.launchMode = "Launch Mode is required.";
  if (!data.config.sheetNumber) errors.sheetNumber = "Sheet Number is required.";
  if (!data.config.note) errors.note = "Note is required.";

  // Price range
  if (!data.config.minPrice || !data.config.maxPrice) {
    errors.priceRange = "Price range is required.";
  } else if (Number(data.config.minPrice) >= Number(data.config.maxPrice)) {
    errors.priceRange = "Min should be less than Max for Price.";
  }

  return errors;
};
