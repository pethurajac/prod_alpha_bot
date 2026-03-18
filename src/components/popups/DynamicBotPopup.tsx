// "use client";

// import { useEffect, useState } from "react";
// import { toast } from "sonner";
// import { firstCapital } from "../../utils/firstCapital";
// import { Button } from "../ui/Button1";
// // import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
// import { Input } from "../ui/input";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "../ui/select";
// import Modal from "../ui/Modal";
// import { Info } from "lucide-react";

// interface PopupProps {
//   isOpen: boolean;
//   onClose: () => void;
//   bot: any;
//   title: string;
//   Loading?: Boolean;
//   fields: Record<
//     string,
//     {
//       label?: string;
//       type?: string;
//       required?: boolean;
//       min?: number;
//       max?: number;
//       placeholder?: string;
//       description?: string;
//       unit?: string;
//     }
//   >;
//   onSubmit: (updatedBot: any) => void;
// }

// const DynamicBotPopup = ({
//   isOpen,
//   onClose,
//   bot,
//   title,
//   fields,
//   Loading,
//   onSubmit,
// }: PopupProps) => {
//   const [formData, setFormData] = useState({
//     id: bot._id,
//     exchange: bot.exchange,
//     pair: bot.pair,
//     strategy: bot.strategy,
//     config: {} as Record<string, any>,
//   });
//   const [errors, setErrors] = useState<Record<string, string>>({});

//   useEffect(() => {
//     let cfg: Record<string, any> = {};
//     Object.keys(fields).forEach((k) => {
//       cfg[k] = bot?.config?.[k]?.toString() || "";
//     });

//     setFormData((prev) => ({
//       ...prev,
//       config: cfg,
//     }));
//   }, [bot, fields, isOpen]);

//   useEffect(() => {
//     if (!isOpen) return;

//     validateFields();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [formData.config]);
//   const grouped: Record<string, { min?: string; max?: string }> = {};

//   Object.keys(fields ?? {}).forEach((key) => {
//     if (key.endsWith("Min") || key.endsWith("Max")) {
//       const base = key.replace(/Min|Max$/, "");
//       if (!grouped[base]) grouped[base] = {};

//       if (key.endsWith("Min")) grouped[base].min = key;
//       if (key.endsWith("Max")) grouped[base].max = key;
//     }
//   });

//   const updateField = (key: string, value: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       config: {
//         ...prev.config,
//         [key]: value,
//       },
//     }));
//   };

//   const updateNumericField = (key: string, value: string) => {
//     let v = value;

//     // Allow only digits and dot
//     v = v.replace(/[^0-9.]/g, "");

//     // Allow only a single dot
//     v = v.replace(/(\..*)\./g, "$1");

//     // Limit to 6 decimals
//     if (v.includes(".")) {
//       const [int, dec] = v.split(".");
//       v = int + "." + dec.slice(0, 6);
//     }

//     // ".5" → "0.5"
//     if (v.startsWith(".")) {
//       v = "0" + v;
//     }

//     setFormData((prev) => ({
//       ...prev,
//       config: {
//         ...prev.config,
//         [key]: v,
//       },
//     }));
//   };

//   /**
//    * Validate
//    */
//   const validateFields = () => {
//     const newErrors: Record<string, string> = {};

//     Object.entries(fields).forEach(([key, meta]) => {
//       const val = formData.config[key];

//       if (key === "fixedPrice" && formData.config.priceModel !== "Fixed") {
//         return;
//       }

//       if (key === "startAt" && formData.config.launchMode !== "Delayed") {
//         return;
//       }

//       if (meta.required && !val) {
//         newErrors[key] = "This field is required";
//       }

//       if (meta.min !== undefined && Number(val) < meta.min) {
//         newErrors[key] = `Min value: ${meta.min}`;
//       }

//       if (meta.max !== undefined && Number(val) > meta.max) {
//         newErrors[key] = `Max value: ${meta.max}`;
//       }
//     });

//     Object.entries(grouped).forEach(([_, pair]) => {
//       if (pair.min && pair.max) {
//         const minVal = Number(formData.config[pair.min]);
//         const maxVal = Number(formData.config[pair.max]);

//         if (
//           formData.config[pair.min] !== "" &&
//           formData.config[pair.max] !== "" &&
//           !isNaN(minVal) &&
//           !isNaN(maxVal) &&
//           minVal > maxVal
//         ) {
//           newErrors[pair.min] =
//             "Min value cannot be greater than Max value";
//           newErrors[pair.max] =
//             "Max value must be greater than Min value";
//         }
//       }
//     });
//     setErrors(newErrors);
//     return newErrors;
//   };

//   const handleSave = () => {
//     const errs = validateFields();
//     if (Object.keys(errs).length > 0) {
//       toast.error("Please fill required fields");
//       return;
//     }
//     onSubmit(formData);
//   };

//   const handleClear = () => {
//     const cfg: Record<string, any> = {};
//     Object.keys(fields).forEach((k) => {
//       cfg[k] = "";
//     });
//     setFormData((prev) => ({
//       ...prev,
//       config: cfg,
//     }));
//     setErrors({});
//     toast.success("Form cleared", {
//       style: { backgroundColor: "#16a34a", color: "white" },
//     });
//   };

//   if (!isOpen) return null;

//   const labelInfoMap: Record<string, string> = {
//     orderSize:
//       "Minimum and maximum quantity the bot can place per order. Example: min = 5, max = 10",

//     pieces:
//       "Number of parts each order will be split into. Example min =1 to max = 2",
//     interval:
//       "Time gap (in seconds) between each order placement.  Example min =1 to max 20 ",
//     priceDiffThreshold:
//       "Minimum price difference required to place the next order. Example 0.01",
//     spreadPercent: "Percentage spread between buy and sell orders. Example = 1",
//     buyAmount:
//       "Minimum and maximum buy order quantity... Example min =5 and max =10",
//     buySheet:
//       "Number of buy orders to place at different prices.Example min =1 and max =10",
//     sellAmount:
//       "Minimum and maximum sell order quantity…Example min =5 and max =10",
//     sellSheet:
//       "Number of sell orders to place at different prices.Example min =1 and max =10",
//     duration:
//       "Time range (in seconds) the bot will keep placing orders. Example min =1 and max =10",
//     depthBuyPercent:
//       "Percentage range below market price to place buy orders. Example = 0.01 ",
//     depthSellPercent:
//       "Percentage range above market price to place sell orders.  Example = 0.03",
//     priceModel:
//       "Method used to calculate order prices. Example Current or Fixed",
//     flashTime:
//       "Time range (in seconds) for executing flash trades.  Example min =1 and max 20",
//     flashGear:
//       "Controls the speed and intensity of flash trading. min =1 and max 20 ",
//     flashAmount:
//       "Minimum and maximum order quantity per flash trade…min =0.001 and max = 0.003",
//     flashDiv:
//       "The number of rapid order splits within one flash cycle…min =1 and max =2",
//     totalMinutes: "Total running time of the bot in minutes. .Example  10",
//     moneyLimit: "Maximum amount of funds the bot can use…Example 10000",
//     targetPrice: "Price level the bot will attempt to reach… Example   2.2343",
//     range:
//       "Price range within which orders will be placed..Example Min = 1 and Max =3",
//     amount:
//       "Minimum and maximum order quantity per trade…Example Min = 5 and Max =10",
//     note: "Optional remarks or description for this AMM setup.",
//     launchMode: "Method used to start and distribute AMM liquidity.",
//     sheetNumber: "Number of liquidity layers within the price range.",
//     maxPrice: "Highest price at which Price will be placed.",
//     minPrice: "Lowest price at which Price will be placed.",
//     intervalSec: "Time interval (in seconds) between AMM updates.",
//     investToken: "Token amount used to provide Price.",
//     investFunds: "Total amount of funds allocated to this AMM bot.",

//     cancelTime:
//       "Time after which unfilled orders will be automatically cancelled.  Example = 60",
//   };

//   return (
//     <Modal
//       open={isOpen}
//       onClose={onClose}
//       title={`${title} Settings`}
//       maxWidth="max-w-[650px]"
//     >
//       <div className="space-y-4 mt-2">
//         {/* Exchange */}
//         <div>
//           <div className="flex items-center gap-1">
//             <p className="text-sm mb-1">Exchange</p>
//             <div className="relative inline-flex">
//               <Info
//                 size={16}
//                 color="#ADD8E6"
//                 className="cursor-pointer text-gray-500 ml-1 mt-0.2 peer"
//               />

//               <div
//                 className="absolute bottom-full -right-36 mb-2 max-w-[150px] w-max
//                rounded bg-black px-2 py-1 text-xs text-white
//                opacity-0 transition-opacity duration-200
//                pointer-events-none
//                peer-hover:opacity-100"
//               >
//                 Select the exchange where the bot will place trades.
//               </div>
//             </div>
//           </div>
//           <Input
//             disabled
//             value={formData.exchange}
//             className="bg-[#2B3139] opacity-60 text-xs mt-1"
//           />
//         </div>

//         {/* Pair */}
//         <div>
//           <div className="flex gap-1">
//             <p className="text-sm mb-1">Pair</p>
//             <div className="relative inline-flex">
//               <Info
//                 color="#ADD8E6"
//                 size={16}
//                 className="cursor-pointer text-gray-500 ml-1 mt-0.5 peer"
//               />

//               <div
//                 className="absolute bottom-full -right-36 mb-2 max-w-[150px] w-max
//                rounded bg-black px-2 py-1 text-xs text-white
//                opacity-0 transition-opacity duration-200
//                pointer-events-none
//                peer-hover:opacity-100"
//               >
//                 Trading pair the bot will trade
//               </div>
//             </div>
//           </div>
//           <Input
//             type="text"
//             disabled
//             value={formData.pair}
//             className="bg-[#2B3139] text-xs"
//           />
//         </div>

//         {/* Strategy */}
//         <div>
//           <div className="flex gap-1">
//             <p className="text-sm mb-1">Strategy</p>
//             <div className="relative inline-flex">
//               <Info
//                 color="#ADD8E6"
//                 size={16}
//                 className="text-gray-500 cursor-pointer hover:[&+div]:opacity-100 mt-0.5"
//               />

//               <div
//                 className="absolute bottom-full -right-52 mb-2 w-56
//                rounded bg-black px-2 py-1 text-xs text-white
//                opacity-0 transition-opacity duration-200
//                pointer-events-none"
//               >
//                 Trading strategy used by the bot for order placement.
//               </div>
//             </div>
//           </div>
//           <Input
//             disabled
//             value={formData.strategy}
//             className="bg-[#2B3139] opacity-60 text-xs"
//           />
//         </div>

//         {/* Min/Max grouped */}
//         {Object.entries(grouped).map(([base, pair]) => (

//           <div key={base}>
//             <p className="text-sm mb-1 flex items-center">
//               {firstCapital(base)}

//               {["intervalMin", "intervalMax"].includes(base) && (
//                 <span className="ml-1 text-gray-400">(%)</span>
//               )}
//               {["duration", "flashTime", "interval"].includes(base) && (
//                 <span className="ml-1 text-gray-400">(Sec)</span>
//               )}
//               {pair?.required !== false && (
//                 <span className="text-red-500 ml-1">*</span>
//               )}
//               {labelInfoMap[base] && (
//                 <span className="relative inline-flex">
//                   <Info
//                     color="#ADD8E6"
//                     size={16}
//                     className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                   />

//                   <span
//                     className="absolute bottom-full -right-52 mb-2 w-56
//                                          rounded bg-black px-2 py-1 text-xs text-white
//                                          opacity-0 transition pointer-events-none"
//                   >
//                     {labelInfoMap[base]}
//                   </span>
//                 </span>
//               )}
//             </p>
//             <div className="flex gap-2">
//               {pair.min && (
//                 <Input
//                   type={fields[pair.min]?.type || "number"}
//                   placeholder={fields[pair.min]?.placeholder || "Min"}
//                   value={formData.config[pair.min] || ""}
//                   onChange={(e) =>
//                     updateNumericField(pair.min!, e.target.value)
//                   }
//                   className="bg-[#2B3139] text-xs"
//                 />
//               )}
//               {pair.max && (
//                 <Input
//                   type={fields[pair.max]?.type || "number"}
//                   placeholder={fields[pair.max]?.placeholder || "Max"}
//                   value={formData.config[pair.max] || ""}
//                   onChange={(e) =>
//                     updateNumericField(pair.max!, e.target.value)
//                   }
//                   className="bg-[#2B3139] text-xs"
//                 />
//               )}
//             </div>

//             {errors[pair.min!] && (
//               <p className="text-red-400 text-xs">{errors[pair.min!]}</p>
//             )}
//             {errors[pair.max!] && (
//               <p className="text-red-400 text-xs">{errors[pair.max!]}</p>
//             )}
//           </div>
//         ))}

//         {Object.entries(fields ?? {})
//           .filter(([key]) => {
//             const isGrouped = Object.values(grouped).some(
//               (g) => g.min === key || g.max === key
//             );
//             return !isGrouped;
//           })
//           .map(([key, meta]) => {
//             // 🚫 Hide fixedPrice until priceModel = "Fixed"
//             if (
//               key === "fixedPrice" &&
//               formData.config.priceModel !== "Fixed"
//             ) {
//               return null;
//             }

//             return (
//               <div key={key}>
//                 {key === "priceModel" ? (
//                   <>
//                     <p className="text-sm mb-1">
//                       {meta.label || firstCapital(key)}
//                       {meta.required !== false && (
//                         <span className="text-red-500 ml-1">*</span>
//                       )}
//                     </p>
//                     {/* <Select
//                         value={formData.config[key] || ""}
//                         onValueChange={(value: any) => {
//                           updateField(key, value);
//                           if (value !== "Fixed") updateField("fixedPrice", "");
//                         }}
//                       >
//                         <SelectTrigger className="bg-[#2B3139] w-full h-[40px]">
//                           <SelectValue placeholder="Select Price Mode" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="Current">Current</SelectItem>
//                           <SelectItem value="Fixed">Fixed</SelectItem>
//                         </SelectContent>
//                       </Select> */}
//                     <select
//                       value={formData.config[key] || ""}
//                       onChange={(e) => {
//                         const value = e.target.value;
//                         updateField(key, value);
//                         if (value !== "Fixed") updateField("fixedPrice", "");
//                       }}
//                       className="bg-[#2B3139] w-full h-[40px] rounded px-3 text-sm text-white
//              border border-[rgba(155,165,183,0.2)]
//              focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                     >
//                       <option value="" disabled>
//                         Select Price Mode
//                       </option>
//                       <option value="Current">Current</option>
//                       <option value="Fixed">Fixed</option>
//                     </select>
//                   </>
//                 ) : key === "launchMode" ? (
//                   <>
//                     <p className="text-sm mb-1 flex items-center">
//                       {meta.label || firstCapital(key)}
//                       {meta.required !== false && (
//                         <span className="text-red-500 ml-1">*</span>
//                       )}
//                       {labelInfoMap[key] && (
//                         <span className="relative inline-flex">
//                           <Info
//                             color="#ADD8E6"
//                             size={16}
//                             className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                           />

//                           <span
//                             className="absolute bottom-full -right-52 mb-2 w-56
//                                          rounded bg-black px-2 py-1 text-xs text-white
//                                          opacity-0 transition pointer-events-none"
//                           >
//                             {labelInfoMap[key]}
//                           </span>
//                         </span>
//                       )}
//                     </p>
//                     <select
//                       value={formData.config[key] || ""}
//                       onChange={(e) => {
//                         const value = e.target.value;
//                         updateField(key, value);
//                         if (value === "Immediate") updateField("startAt", "");
//                       }}
//                       className="bg-[#2B3139] w-full h-[40px] rounded px-3 text-sm text-white
//              border border-[rgba(155,165,183,0.2)]
//              focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                     >
//                       <option value="" disabled>
//                         Select Launch Mode
//                       </option>
//                       <option value="Immediate">Immediate</option>
//                       <option value="Delayed">Delayed</option>
//                     </select>
//                   </>
//                 ) : key === "startAt" ? (
//                   formData.config.launchMode === "Delayed" && (
//                     <>
//                       <p className="text-sm mb-1">
//                         {meta.label || firstCapital(key)}
//                         {meta.required !== false && (
//                           <span className="text-red-500 ml-1">*</span>
//                         )}
//                       </p>
//                       <Input
//                         type="datetime-local"
//                         placeholder={meta.label || key}
//                         value={formData.config[key] || ""}
//                         onChange={(e) => updateField(key, e.target.value)}
//                         onWheel={(e) => {
//                           e.preventDefault();
//                           e.stopPropagation();
//                           (e.target as HTMLElement).blur();
//                         }}
//                         className="bg-[#2B3139] w-full h-[40px] text-xs"
//                       />
//                       {errors[key] && (
//                         <p className="text-red-400 text-xs">{errors[key]}</p>
//                       )}
//                     </>
//                   )
//                 ) : key === "note" ? (
//                   <>
//                     <p className="text-sm mb-1 flex items-center">
//                       {meta.label || firstCapital(key)}
//                       {meta.required !== false && (
//                         <span className="text-red-500 ml-1">*</span>
//                       )}
//                       {labelInfoMap[key] && (
//                         <span className="relative inline-flex">
//                           <Info
//                             color="#ADD8E6"
//                             size={16}
//                             className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                           />

//                           <span
//                             className="absolute bottom-full -right-52 mb-2 w-56
//                                          rounded bg-black px-2 py-1 text-xs text-white
//                                          opacity-0 transition pointer-events-none"
//                           >
//                             {labelInfoMap[key]}
//                           </span>
//                         </span>
//                       )}
//                     </p>
//                     <textarea
//                       value={formData.config[key] || ""}
//                       onChange={(e) => updateField(key, e.target.value)}
//                       className="bg-[#2B3139] w-full rounded h-[85px] border-none focus:ring-0 focus:outline-none resize-none p-2"
//                     />
//                   </>
//                 ) : (
//                   <>
//                     <p className="text-sm mb-1 flex items-center">
//                       {meta.label || firstCapital(key)}

//                       {[
//                         "priceDiffThreshold",
//                         "spreadPercent",
//                         "depthSellPercent",
//                         "depthBuyPercent",
//                       ].includes(key) && (
//                           <span className="ml-1 text-gray-400">(%)</span>
//                         )}
//                       {["cancelTime", "intervalSec"].includes(key) && (
//                         <span className="ml-1 text-gray-400">(Sec)</span>
//                       )}
//                       {meta.required !== false && (
//                         <span className="text-red-500 ml-1">*</span>
//                       )}
//                       {labelInfoMap[key] && (
//                         <span className="relative inline-flex">
//                           <Info
//                             color="#ADD8E6"
//                             size={16}
//                             className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1 "
//                           />

//                           <span
//                             className="absolute bottom-full -right-52 mb-2 w-56
//                                          rounded bg-black px-2 py-1 text-xs text-white
//                                          opacity-0 transition pointer-events-none"
//                           >
//                             {labelInfoMap[key]}
//                           </span>
//                         </span>
//                       )}
//                     </p>
//                     <Input
//                       type="number"
//                       placeholder={meta.label || key}
//                       value={formData.config[key] || ""}
//                       onChange={(e) => updateField(key, e.target.value)}
//                       onWheel={(e) => {
//                         e.preventDefault();
//                         e.stopPropagation();
//                         (e.target as HTMLElement).blur();
//                       }}
//                       className="bg-[#2B3139] w-full h-[40px]"
//                     />
//                   </>
//                 )}
//               </div>
//             );
//           })}

//         {/* Button Group */}
//         <div className="flex gap-2">
//           <Button
//             type="button"
//             onClick={handleSave}
//             disabled={Loading || Object.keys(errors).length > 0}
//             className="flex-1 bg-indigo-600 h-[40px] text-sm
//                hover:bg-indigo-700 disabled:opacity-40"
//           >
//             {Loading ? (
//               <span className="flex items-center gap-2">
//                 <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                 Saving...
//               </span>
//             ) : (
//               "SAVE"
//             )}
//           </Button>
//           <Button
//             type="button"
//             onClick={handleClear}
//             className="flex-1 bg-gray-600 h-[40px] text-sm hover:bg-gray-700"
//           >
//             CLEAR
//           </Button>
//         </div>
//       </div>
//     </Modal>
//   );
// };

// export default DynamicBotPopup;

"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { firstCapital } from "../../utils/firstCapital";
import { Button } from "../ui/Button1";
import { Input } from "../ui/input";
import Modal from "../ui/Modal";
import { Info, Trash2, Plus } from "lucide-react";
import { minDateStr } from "../../utils/minDate";

interface PopupProps {
  isOpen: boolean;
  onClose: () => void;
  bot: any;
  title: string;
  Loading?: Boolean;
  fields: Record<
    string,
    {
      label?: string;
      type?: string;
      required?: boolean;
      min?: number;
      max?: number;
      placeholder?: string;
      description?: string;
      unit?: string;
    }
  >;
  onSubmit: (updatedBot: any) => void;
}

const DynamicBotPopup = ({
  isOpen,
  onClose,
  bot,
  title,
  fields,
  Loading,
  onSubmit,
}: PopupProps) => {
  const [formData, setFormData] = useState({
    id: bot._id,
    exchange: bot.exchange,
    pair: bot.pair,
    strategy: bot.strategy,
    config: {} as Record<string, any>,
    thresholds: [] as { priceThreshold: string; tradeValue: string; executed: boolean }[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const finalFields = useMemo(() => {
    const f = { ...fields };
    if (bot?.config?.priceModel && !f.priceModel)
      f.priceModel = { label: "Price Model", type: "select" };
    if (bot?.config?.priceMode && !f.priceMode)
      f.priceMode = { label: "Price Mode", type: "select" };
    if (bot?.config?.fixedPrice && !f.fixedPrice)
      f.fixedPrice = { label: "Fixed Price", type: "number" };
    if (bot?.config?.launchMode && !f.launchMode)
      f.launchMode = { label: "Launch Mode", type: "select" };
    return f;
  }, [fields, bot]);

  useEffect(() => {
    let cfg: Record<string, any> = {};
    Object.keys(finalFields).forEach((k) => {
      let val = bot?.config?.[k]?.toString() || "";
      if (k === "orderType") {
        if (["smartBuy", "smartSell"].includes(bot?.strategy)) {
          val = val.toUpperCase();
        } else if (val) {
          val = val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
        }
      }
      cfg[k] = val;
    });

    const initialThresholds = Array.isArray(bot?.config?.thresholds)
      ? bot.config.thresholds
      : Array.isArray(bot?.thresholds)
        ? bot.thresholds
        : [{ priceThreshold: "", tradeValue: "", executed: false }];

    setFormData((prev) => ({
      ...prev,
      config: cfg,
      thresholds: initialThresholds,
    }));
  }, [bot, fields, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setHasSubmitted(false);
      setErrors({});
      return;
    }
    if (hasSubmitted) {
      validateFields();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.config, formData.thresholds, hasSubmitted, isOpen]);
  const grouped: Record<string, { min?: string; max?: string }> = {};

  Object.keys(finalFields ?? {}).forEach((key) => {
    if (key.endsWith("Min") || key.endsWith("Max")) {
      const base = key.replace(/Min|Max$/, "");
      if (!grouped[base]) grouped[base] = {};

      if (key.endsWith("Min")) grouped[base].min = key;
      if (key.endsWith("Max")) grouped[base].max = key;
    }
  });

  const updateField = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        [key]: value,
      },
    }));
  };

  const updateNumericField = (key: string, value: string) => {
    let v = value;

    // Allow only digits and dot
    v = v.replace(/[^0-9.]/g, "");

    // Allow only a single dot
    v = v.replace(/(\..*)\./g, "$1");

    // Limit to 6 decimals
    if (v.includes(".")) {
      const [int, dec] = v.split(".");
      v = int + "." + dec.slice(0, 6);
    }

    // ".5" → "0.5"
    if (v.startsWith(".")) {
      v = "0" + v;
    }

    setFormData((prev) => {
      const newConfig = { ...prev.config, [key]: v };

      setErrors((prevErr) => {
        const newErrors = { ...prevErr };
        
        Object.entries(grouped).forEach(([base, pair]) => {
          if (pair.min === key || pair.max === key) {
            const minKey = pair.min;
            const maxKey = pair.max;
            
            if (!minKey || !maxKey) return;

            delete newErrors[minKey];
            delete newErrors[maxKey];

            const minVal = newConfig[minKey] === "" || newConfig[minKey] === undefined ? null : Number(newConfig[minKey]);
            const maxVal = newConfig[maxKey] === "" || newConfig[maxKey] === undefined ? null : Number(newConfig[maxKey]);

            const noMinMaxValidationBases = ["pieces"];
            const skipMinMaxValidation = noMinMaxValidationBases.includes(base);

            if (!skipMinMaxValidation && minVal !== null && maxVal !== null && !isNaN(minVal) && !isNaN(maxVal) && minVal >= maxVal) {
              if (key === minKey) {
                newErrors[minKey] = `Min value cannot be greater than Max (${maxVal})`;
              } else {
                newErrors[maxKey] = `Max value cannot be less than Min (${minVal})`;
              }
            }

            if (minVal === 0) newErrors[minKey] = `Min value cannot be zero`;
            if (maxVal === 0) newErrors[maxKey] = `Max value cannot be zero`;
          }
        });
        
        return newErrors;
      });

      return {
        ...prev,
        config: newConfig,
      };
    });
  };

  /**
   * Validate
   */
  const validateFields = () => {
    const newErrors: Record<string, string> = {};

    Object.entries(fields).forEach(([key, meta]) => {
      const val = formData.config[key];

      // Robust fixedPrice and cancelTime check independent of fields loop
      if (key === "fixedPrice" || key === "cancelTime") return;

      // Robust scheduledTime/startAt check independent of fields loop
      if (key === "startAt" || key === "scheduledTime") return;

      // Robust checks below

      // Validate maxCostAmount if maxCostLimit is Yes
      if (String(formData.config.maxCostLimit) === "true" && key === "maxCostLimit") {
        const val = formData.config.maxCostAmount;
        if (!val) {
          newErrors["maxCostAmount"] = "Max Cost Amount is required";
        } else {
          const numVal = parseFloat(val);
          if (!isNaN(numVal) && numVal === 0) {
            newErrors["maxCostAmount"] = "Max Cost Amount cannot be zero";
          }
        }
      }

      if (meta.required && !val) {
        newErrors[key] = "This field is required";
      } else if (val !== undefined && val !== null && val !== "" && meta.type !== "select") {
        const numVal = parseFloat(val);
        if (!isNaN(numVal) && numVal === 0) {
          newErrors[key] = "This field cannot be zero";
        }
      }

      if (meta.min !== undefined && Number(val) < meta.min) {
        newErrors[key] = `Min value: ${meta.min}`;
      }

      if (meta.max !== undefined && Number(val) > meta.max) {
        newErrors[key] = `Max value: ${meta.max}`;
      }
    });

    Object.entries(grouped).forEach(([base, pair]) => {
      if (pair.min && pair.max) {
        const minVal = formData.config[pair.min] === "" || formData.config[pair.min] === undefined ? null : Number(formData.config[pair.min]);
        const maxVal = formData.config[pair.max] === "" || formData.config[pair.max] === undefined ? null : Number(formData.config[pair.max]);

        const noMinMaxValidationBases = ["pieces"];
        const skipMinMaxValidation = noMinMaxValidationBases.includes(base);

        if (
          !skipMinMaxValidation &&
          minVal !== null &&
          maxVal !== null &&
          !isNaN(minVal) &&
          !isNaN(maxVal) &&
          minVal >= maxVal
        ) {
          newErrors[pair.min] =
            `Min value cannot be greater than Max (${maxVal})`;
          newErrors[pair.max] =
            `Max value cannot be less than Min (${minVal})`;
        }

        if (minVal === 0) newErrors[pair.min] = `Min value cannot be zero`;
        if (maxVal === 0) newErrors[pair.max] = `Max value cannot be zero`;
      }
    });

    // Robust thresholds check for Smart Buy/Sell
    if (["smartBuy", "smartSell"].includes(formData.strategy)) {
      if (formData.thresholds.length === 0) {
        newErrors["thresholds"] = "At least 1 threshold is required";
      } else {
        formData.thresholds.forEach((t, i) => {
          if (!t.priceThreshold) {
            newErrors[`threshold_price_${i}`] = `Threshold #${i + 1} price is required`;
          } else if (parseFloat(t.priceThreshold) === 0) {
            newErrors[`threshold_price_${i}`] = `Threshold #${i + 1} price cannot be zero`;
          }

          if (!t.tradeValue) {
            newErrors[`threshold_value_${i}`] = `Threshold #${i + 1} trade value is required`;
          } else if (parseFloat(t.tradeValue) === 0) {
            newErrors[`threshold_value_${i}`] = `Threshold #${i + 1} trade value cannot be zero`;
          }
        });
      }
    }

    // Robust fixedPrice check
    const isFixed = formData.config.priceModel === "Fixed" || formData.config.priceMode === "Fixed";
    if (isFixed) {
      if (!formData.config.fixedPrice) {
        newErrors["fixedPrice"] = "Fixed Price is required";
      } else if (parseFloat(formData.config.fixedPrice) === 0) {
        newErrors["fixedPrice"] = "Fixed Price cannot be zero";
      }
    }

    // Robust scheduledTime check
    if (["Delayed", "Scheduled"].includes(formData.config.launchMode)) {
      const fieldKey = Object.keys(fields ?? {}).includes("scheduledTime") ? "scheduledTime" : "startAt";
      const val = formData.config[fieldKey] || "";
      const [datePart, timePart] = val.split("T");
      const [hourPart, minPart] = (timePart || "").split(":");
      if (!datePart) {
        newErrors[fieldKey] = "Scheduled date is required";
      } else if (!hourPart || !minPart) {
        newErrors[fieldKey] = "Scheduled time (hour & minute) is required";
      }
    }

    // Robust cancelTime check
    // Robust cancelTime check
    if (Object.keys(fields ?? {}).includes("cancelTime")) {
      if (!formData.config.cancelTime) {
        newErrors["cancelTime"] = "Cancel Time is required";
      } else if (parseFloat(formData.config.cancelTime) === 0) {
        newErrors["cancelTime"] = "Cancel Time cannot be zero";
      }
    }

    setErrors(newErrors);
    return newErrors;
  };

  // Computed: is every required field filled (no errors)?
  const isFormValid = useMemo(() => {
    const cfg = formData.config;

    // Check all required fields
    for (const [key, meta] of Object.entries(fields ?? {})) {
      // Skip conditionally hidden fields
      // fixedPrice and cancelTime handled robustly below
      if (key === "fixedPrice" || key === "cancelTime") continue;
      // startAt and scheduledTime handled robustly below
      if (key === "startAt" || key === "scheduledTime") continue;
      if (key === "maxCostAmount" && String(cfg.maxCostLimit) !== "true") continue;

      if (meta.required && !cfg[key]) return false;

      // Prevent zero in required numeric fields
      if (cfg[key] !== undefined && cfg[key] !== null && cfg[key] !== "" && meta.type !== "select") {
        if (parseFloat(cfg[key]) === 0) return false;
      }
    }

    // Check min/max grouping
    for (const [base, pair] of Object.entries(grouped)) {
      if (pair.min && pair.max) {
        const minVal = cfg[pair.min] === "" || cfg[pair.min] === undefined ? null : Number(cfg[pair.min]);
        const maxVal = cfg[pair.max] === "" || cfg[pair.max] === undefined ? null : Number(cfg[pair.max]);

        const noMinMaxValidationBases = ["pieces"];
        const skipMinMaxValidation = noMinMaxValidationBases.includes(base);

        if (minVal === 0 || maxVal === 0) return false;

        if (
          !skipMinMaxValidation &&
          minVal !== null &&
          maxVal !== null &&
          !isNaN(minVal) &&
          !isNaN(maxVal) &&
          minVal >= maxVal
        ) {
          return false;
        }
      }
    }

    // maxCostAmount required when maxCostLimit is true
    if (String(cfg.maxCostLimit) === "true" && !cfg.maxCostAmount) return false;

    // Validate thresholds only for Smart Buy/Sell
    if (["smartBuy", "smartSell"].includes(formData.strategy)) {
      if (formData.thresholds.length === 0) return false;
      for (const t of formData.thresholds) {
        if (!t.priceThreshold || !t.tradeValue) return false;
      }
    }

    // Robust cancelTime check for button disabling
    if (Object.keys(fields ?? {}).includes("cancelTime") && !cfg.cancelTime) return false;

    // Robust scheduledTime check for button disabling
    if (["Delayed", "Scheduled"].includes(cfg.launchMode)) {
      const fieldKey = Object.keys(fields ?? {}).includes("scheduledTime") ? "scheduledTime" : "startAt";
      const val = cfg[fieldKey] || "";
      const [datePart, timePart] = val.split("T");
      const [hourPart, minPart] = (timePart || "").split(":");
      if (!datePart || !hourPart || !minPart) return false;
    }

    // Robust fixedPrice check for button disabling
    const isFixed = cfg.priceModel === "Fixed" || cfg.priceMode === "Fixed";
    if (isFixed && !cfg.fixedPrice) return false;

    return true;
  }, [formData.config, formData.thresholds, fields]);

  const handleSave = () => {
    setHasSubmitted(true);
    const errs = validateFields();
    if (Object.keys(errs).length > 0) {
      toast.error("Please fill required fields");
      return;
    }

    const submitData: any = {
      ...formData,
      config: {
        ...formData.config,
        ...(["smartBuy", "smartSell"].includes(formData.strategy) ? { thresholds: formData.thresholds } : {}),
      },
    };

    if (submitData.config?.maxCostLimit !== undefined) {
      submitData.config.maxCostLimit = String(submitData.config.maxCostLimit) === "true";
    }
    onSubmit(submitData);
  };

  const handleClear = () => {
    const cfg: Record<string, any> = {};
    Object.keys(fields).forEach((k) => {
      cfg[k] = "";
    });
    setFormData((prev) => ({
      ...prev,
      config: cfg,
      thresholds: [{ priceThreshold: "", tradeValue: "", executed: false }],
    }));
    setErrors({});
    toast.success("Form cleared", {
      style: { backgroundColor: "#16a34a", color: "white" },
    });
  };

  const sanitizeNumber = (value: string) => {
    value = value.replace(/-/g, "");
    value = value.replace(/[^0-9.]/g, "");
    const parts = value.split(".");
    if (parts.length > 2) {
      value = parts[0] + "." + parts.slice(1).join("");
    }
    return value;
  };

  const addThreshold = () => {
    if (formData.thresholds.length >= 5) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next["thresholds"];
      return next;
    });
    setFormData((prev) => ({
      ...prev,
      thresholds: [
        ...prev.thresholds,
        { priceThreshold: "", tradeValue: "", executed: false },
      ],
    }));
  };

  const updateThreshold = (
    index: number,
    field: "priceThreshold" | "tradeValue",
    value: string
  ) => {
    setFormData((prev) => {
      const updated = [...prev.thresholds];
      updated[index] = { ...updated[index], [field]: sanitizeNumber(value) };
      return { ...prev, thresholds: updated };
    });
  };

  const removeThreshold = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      thresholds: prev.thresholds.filter((_, i) => i !== index),
    }));
  };

  if (!isOpen) return null;
  const labelInfoMap: Record<string, string> = {
    orderSize:
      "Minimum and maximum quantity the bot can place per order. Example: min = 5, max = 10",
    pieces:
      "Number of parts each order will be split into. Example min =1 to max = 2",
    interval:
      "Time gap (in seconds) between each order placement. Example min =1 to max 20 ",
    priceDiffThreshold:
      "Minimum price difference required to place the next order. Example 0.01",
    spreadPercent: "Percentage spread between buy and sell orders. Example = 1",
    buyAmount:
      "Minimum and maximum buy order quantity... Example min =5 and max =10",
    buySheet:
      "Number of buy orders to place at different prices.Example min =1 and max =10",
    sellAmount:
      "Minimum and maximum sell order quantity…Example min =5 and max =10",
    sellSheet:
      "Number of sell orders to place at different prices.Example min =1 and max =10",
    duration:
      "Time range (in seconds) the bot will keep placing orders. Example min =1 and max =10",
    depthBuyPercent:
      "Percentage range below market price to place buy orders. Example = 0.01 ",
    depthSellPercent:
      "Percentage range above market price to place sell orders. Example = 0.03",
    priceModel:
      "Method used to calculate order prices. Example Current or Fixed",
    flashTime:
      "Time range (in seconds) for executing flash trades. Example min =1 and max 20",
    flashGear:
      "Controls the speed and intensity of flash trading. min =1 and max 20 ",
    flashAmount:
      "Minimum and maximum order quantity per flash trade…min =0.001 and max = 0.003",
    flashDiv:
      "The number of rapid order splits within one flash cycle…min =1 and max =2",
    totalMinutes: "Total running time of the bot in minutes. .Example 10",
    moneyLimit: "Select Yes to enable money limit",
    maxCostLimit: "Select Yes to enable maximum cost limit",
    maxCostAmount: "Maximum amount of funds the bot can use…Example 10000",
    targetPrice: "Price level the bot will attempt to reach… Example 2.2343",
    range:
      "Price range within which orders will be placed..Example Min = 1 and Max =3",
    amount:
      "Minimum and maximum order quantity per trade…Example Min = 5 and Max =10",
    note: "Optional remarks or description for this AMM setup.",
    launchMode: "Method used to start and distribute AMM liquidity.",
    sheetNumber: "Number of liquidity layers within the price range.",
    maxPrice: "Highest price at which Price will be placed.",
    minPrice: "Lowest price at which Price will be placed.",
    intervalSec: "Time interval (in seconds) between AMM updates.",
    investToken: "Token amount used to provide Price.",
    investFunds: "Total amount of funds allocated to this AMM bot.",
    cancelTime:
      "Time after which unfilled orders will be automatically cancelled. Example = 60",
    priceMode: "Method used to calculate order prices. Select Current for live market price or Fixed to set a specific price.",
    orderType: "Order execution method. Normal places standard orders; Safe uses additional protections.",
    thresholds: "Price levels that trigger automated trades. Add up to 5 threshold conditions.",
    amountDistributionType: "Method for distributing order amounts (e.g., Long-tailed, Random).",
  };
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={`${title} Settings`}
      maxWidth="max-w-[650px]"
    >
      <div className="space-y-5 mt-4">
        {/* Exchange */}
        <div>
          <div className="flex items-center gap-1 mb-1.5">
            <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">Exchange</p>
            <div className="relative inline-flex group/info">
              <Info
                size={14}
                className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
              />
              <div
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48
                rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                pointer-events-none z-50
                group-hover/info:opacity-100"
              >
                Select the exchange where the bot will place trades.
              </div>
            </div>
          </div>
          <Input
            disabled
            value={formData.exchange}
            className="bg-[#1a1b21]/40 border-white/5 text-[13px] h-[40px] rounded-xl opacity-60"
          />
        </div>

        {/* Pair */}
        <div>
          <div className="flex items-center gap-1 mb-1.5">
            <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">Pair</p>
            <div className="relative inline-flex group/info">
              <Info
                size={14}
                className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
              />
              <div
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48
                rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                pointer-events-none z-50
                group-hover/info:opacity-100"
              >
                Trading pair the bot will trade
              </div>
            </div>
          </div>
          <Input
            type="text"
            disabled
            value={formData.pair}
            className="bg-[#1a1b21]/40 border-white/5 text-[13px] h-[40px] rounded-xl opacity-60"
          />
        </div>

        {/* Strategy */}
        <div>
          <div className="flex items-center gap-1 mb-1.5">
            <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">Strategy</p>
            <div className="relative inline-flex group/info">
              <Info
                size={14}
                className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
              />
              <div
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                pointer-events-none z-50
                group-hover/info:opacity-100"
              >
                Trading strategy used by the bot for order placement.
              </div>
            </div>
          </div>
          <Input
            disabled
            value={formData.strategy}
            className="bg-[#1a1b21]/40 border-white/5 text-[13px] h-[40px] rounded-xl text-[#B2A4FF] font-bold"
          />
        </div>

        {/* Min/Max grouped */}
        {Object.entries(grouped).map(([base, pair]: any) => (
          <div key={base}>
            <div className="flex items-center gap-1 mb-1.5">
              <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                {firstCapital(base)}
                {["intervalMin", "intervalMax"].includes(base) || (formData.strategy === "depthNear" && ["buySpread", "sellSpread"].includes(base)) ? (
                  <span className="ml-1 text-[#B2A4FF] opacity-60">(%)</span>
                ) : null}
                {["duration", "flashTime", "interval"].includes(base) && (
                  <span className="ml-1 text-[#B2A4FF] opacity-60">(SEC)</span>
                )}
                {pair?.required !== false && (
                  <span className="text-red-500 ml-1">*</span>
                )}
              </p>
              {labelInfoMap[base] && (
                <div className="relative inline-flex group/info">
                  <Info
                    size={14}
                    className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                  />
                  <div
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                    rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                    opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                    pointer-events-none z-50
                    group-hover/info:opacity-100"
                  >
                    {labelInfoMap[base]}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-4">
              {pair.min && (
                <div className="flex-1">
                  <Input
                    type={fields[pair.min]?.type || "number"}
                    placeholder={fields[pair.min]?.placeholder || "Min"}
                    value={formData.config[pair.min] || ""}
                    onChange={(e) =>
                      updateNumericField(pair.min!, e.target.value)
                    }
                    className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors[pair.min] ? "border-red-500/50" : ""}`}
                  />
                  {errors[pair.min] && (
                    <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[pair.min]}</p>
                  )}
                </div>
              )}
              {pair.max && (
                <div className="flex-1">
                  <Input
                    type={fields[pair.max]?.type || "number"}
                    placeholder={fields[pair.max]?.placeholder || "Max"}
                    value={formData.config[pair.max] || ""}
                    onChange={(e) =>
                      updateNumericField(pair.max!, e.target.value)
                    }
                    className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors[pair.max] ? "border-red-500/50" : ""}`}
                  />
                  {errors[pair.max] && (
                    <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[pair.max]}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {Object.entries(finalFields ?? {})
          .filter(([key]) => {
            const isGrouped = Object.values(grouped).some(
              (g) => g.min === key || g.max === key
            );
            // Only hide fixedPrice here if it's being handled by the priceModel/priceMode special blocks
            const isPriceHandled = finalFields.priceModel || finalFields.priceMode;
            return !isGrouped && key !== "thresholds" && (key !== "fixedPrice" || !isPriceHandled);
          })
          .map(([key, meta]) => {
            // Hide specific fields if conditions aren't met
            if (key === "launchMode") {
              const showLaunchModeStrategies = [
                "ammMode", 
                "smartBuy", 
                "smartSell", 
                "depthNear", 
                "depthSpread",
                "minimumMaintenanceBrush"
              ];
              if (!showLaunchModeStrategies.includes(formData.strategy)) return null;
            }

            if (key === "fixedPrice") {
              const isFixed = formData.config.priceModel === "Fixed" || formData.config.priceMode === "Fixed";
              if (!isFixed) return null;
            }
            if (["startAt", "scheduledTime"].includes(key) && !["Delayed", "Scheduled"].includes(formData.config.launchMode)) {
              return null;
            }
            if (key === "maxCostAmount" && String(formData.config.maxCostLimit) !== "true") {
              return null;
            }
            if (key === "maxCostAmount" && String(formData.config.maxCostLimit) === "true") {
              return null; // It's rendered inside the maxCostLimit component below
            }

            return (
              <div key={key}>
                {["priceModel", "priceMode"].includes(key) ? (
                  <>
                    <div className="flex items-center gap-1 mb-1.5">
                      <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                        {meta.label || firstCapital(key)}
                        {meta.required !== false && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </p>
                    </div>
                    <select
                      value={formData.config[key] || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        updateField(key, value);
                        if (value !== "Fixed") updateField("fixedPrice", "");
                      }}
                      className="bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium appearance-none cursor-pointer"
                    >
                      <option value="" disabled className="bg-[#1a1b21]">
                        Select {meta.label || firstCapital(key)}
                      </option>
                      {key === "priceModel" && title && title.includes("Minimum Maintenance") ? (
                        <>
                          <option value="Normal" className="bg-[#1a1b21]">Normal</option>
                          <option value="Safe" className="bg-[#1a1b21]">Safe</option>
                        </>
                      ) : (
                        <>
                          <option value="Current" className="bg-[#1a1b21]">Current</option>
                          <option value="Fixed" className="bg-[#1a1b21]">Fixed</option>
                        </>
                      )}
                    </select>

                    {/* fixedPrice sub-field */}
                    {(formData.config.priceModel === "Fixed" || formData.config.priceMode === "Fixed") && key.includes("price") && (
                      <div className="mt-3">
                        <p className="text-[10px] text-[#555] font-black uppercase tracking-widest mb-1.5 flex items-center">
                          {finalFields["fixedPrice"]?.label || "Fixed Price"}
                          <span className="text-red-500 ml-1">*</span>
                        </p>
                        <Input
                          type="number"
                          placeholder={finalFields["fixedPrice"]?.placeholder || "Enter fixed price"}
                          value={formData.config["fixedPrice"] || ""}
                          onChange={(e) => updateField("fixedPrice", e.target.value)}
                          onWheel={(e) => {
                            e.preventDefault();
                            (e.target as HTMLElement).blur();
                          }}
                          className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors["fixedPrice"] ? "border-red-500/50" : ""}`}
                        />
                        {errors["fixedPrice"] && (
                          <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors["fixedPrice"]}</p>
                        )}
                      </div>
                    )}
                  </>
                ) : ["launchMode", "orderType", "amountDistributionType", "maxCostLimit"].includes(key) ? (
                  <>
                    <div className="flex items-center gap-1 mb-1.5">
                      <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                        {meta.label || firstCapital(key)}
                        {meta.required !== false && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </p>
                      {labelInfoMap[key] && (
                        <div className="relative inline-flex group/info">
                          <Info
                            size={14}
                            className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                          />
                          <div
                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                            rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                            opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                            pointer-events-none z-50
                            group-hover/info:opacity-100"
                          >
                            {labelInfoMap[key]}
                          </div>
                        </div>
                      )}
                    </div>
                    <select
                      value={String(formData.config[key] ?? "")}
                      onChange={(e) => {
                        const value = e.target.value;
                        updateField(key, value);
                        if (key === "launchMode" && value === "Immediate") {
                          updateField("startAt", "");
                          updateField("scheduledTime", "");
                        }
                        if (key === "maxCostLimit" && value === "false") {
                          updateField("maxCostAmount", "");
                        }
                      }}
                      className="bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium appearance-none cursor-pointer"
                    >
                      <option value="" disabled className="bg-[#1a1b21]">
                        Select {firstCapital(key)}
                      </option>
                      {key === "launchMode" && (
                        <>
                          {["depthSpread", "depthNear", "smartBuy", "smartSell", "minimumMaintenanceBrush"].includes(formData.strategy) ? (
                            <>
                              <option value="Immediate" className="bg-[#1a1b21]">Immediate</option>
                              <option value="Scheduled" className="bg-[#1a1b21]">Scheduled</option>
                            </>
                          ) : (
                            <>
                              <option value="Immediate" className="bg-[#1a1b21]">Immediate</option>
                              <option value="Delayed" className="bg-[#1a1b21]">Delayed</option>
                            </>
                          )}
                        </>
                      )}
                      {key === "orderType" && (
                        <>
                          {["smartBuy", "smartSell"].includes(formData.strategy) ? (
                            <>
                              <option value="SMART" className="bg-[#1a1b21]">SMART</option>
                              <option value="FIXED" className="bg-[#1a1b21]">FIXED</option>
                            </>
                          ) : (
                            <>
                              <option value="Normal" className="bg-[#1a1b21]">Normal</option>
                              <option value="Safe" className="bg-[#1a1b21]">Safe</option>
                            </>
                          )}
                        </>
                      )}
                      {key === "amountDistributionType" && (
                        <>
                          <option value="Long-tailed" className="bg-[#1a1b21]">Long-tailed</option>
                          <option value="Random" className="bg-[#1a1b21]">Random</option>
                        </>
                      )}
                      {key === "maxCostLimit" && (
                        <>
                          <option value="true" className="bg-[#1a1b21]">Yes</option>
                          <option value="false" className="bg-[#1a1b21]">No</option>
                        </>
                      )}
                    </select>

                    {/* maxCostAmount sub-field */}
                    {key === "maxCostLimit" && String(formData.config[key]) === "true" && (
                      <div className="mt-3">
                        <div className="flex items-center gap-1 mb-1.5">
                          <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                            Max Cost Amount
                            <span className="text-red-500 ml-1">*</span>
                          </p>
                          <div className="relative inline-flex group/info">
                            <Info
                              size={14}
                              className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                            />
                            <div
                              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                              rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                              opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                              pointer-events-none z-50
                              group-hover/info:opacity-100"
                            >
                              {labelInfoMap["maxCostAmount"]}
                            </div>
                          </div>
                        </div>
                        <Input
                          type="number"
                          placeholder="Enter max cost amount"
                          value={formData.config["maxCostAmount"] || ""}
                          onChange={(e) => updateField("maxCostAmount", e.target.value)}
                          onWheel={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            (e.target as HTMLElement).blur();
                          }}
                          className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors["maxCostAmount"] ? "border-red-500/50" : ""}`}
                        />
                        {errors["maxCostAmount"] && (
                          <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors["maxCostAmount"]}</p>
                        )}
                      </div>
                    )}
                  </>
                ) : (key === "startAt" || key === "scheduledTime") ? (
                  ["Delayed", "Scheduled"].includes(formData.config.launchMode) && (
                    <>
                      <div className="flex items-center gap-1 mb-1.5">
                        <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                          Scheduled Time
                          <span className="text-red-500 ml-1">*</span>
                        </p>
                        <div className="relative inline-flex group/info">
                          <Info
                            size={14}
                            className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                          />
                          <div
                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48
                            rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                            opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                            pointer-events-none z-50
                            group-hover/info:opacity-100"
                          >
                            Date and time the bot will start running.
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        {/* Date */}
                        <div className="flex-1">
                          <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1">Date</p>
                          <Input
                            type="date"
                            value={(formData.config[key] || "").split("T")[0] || ""}
                            min={minDateStr}
                            onChange={(e) => {
                              const date = e.target.value;
                              const prev = formData.config[key] || "";
                              const timePart = prev.includes("T") ? prev.split("T")[1] : "00:00";
                              updateField(key, date ? `${date}T${timePart}` : "");
                            }}
                            onWheel={(e) => { e.preventDefault(); (e.target as HTMLElement).blur(); }}
                            className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors[key] ? "border-red-500/50" : ""}`}
                          />
                        </div>
                        {/* Hour */}
                        <div className="w-[80px]">
                          <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1">Hour</p>
                          <select
                            value={(formData.config[key] || "").split("T")[1]?.split(":")[0] || ""}
                            onChange={(e) => {
                              const hour = e.target.value;
                              const prev = formData.config[key] || "";
                              const datePart = prev.split("T")[0] || "";
                              const minPart = prev.includes("T") ? prev.split("T")[1].split(":")[1] : "00";
                              updateField(key, `${datePart}T${hour}:${minPart}`);
                            }}
                            className={`bg-[#1a1b21]/80 w-full h-[40px] rounded-xl px-2 text-sm text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 appearance-none cursor-pointer ${errors[key] ? "border-red-500/50" : ""}`}
                          >
                            <option value="" disabled className="bg-[#1a1b21]">HH</option>
                            {Array.from({ length: 24 }).map((_, i) => {
                              const v = i.toString().padStart(2, "0");
                              return <option key={v} value={v} className="bg-[#1a1b21]">{v}</option>;
                            })}
                          </select>
                        </div>
                        {/* Minute */}
                        <div className="w-[80px]">
                          <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1">Minute</p>
                          <select
                            value={(formData.config[key] || "").split("T")[1]?.split(":")[1] || ""}
                            onChange={(e) => {
                              const min = e.target.value;
                              const prev = formData.config[key] || "";
                              const datePart = prev.split("T")[0] || "";
                              const hourPart = prev.includes("T") ? prev.split("T")[1].split(":")[0] : "00";
                              updateField(key, `${datePart}T${hourPart}:${min}`);
                            }}
                            className={`bg-[#1a1b21]/80 w-full h-[40px] rounded-xl px-2 text-sm text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 appearance-none cursor-pointer ${errors[key] ? "border-red-500/50" : ""}`}
                          >
                            <option value="" disabled className="bg-[#1a1b21]">MM</option>
                            {Array.from({ length: 60 }).map((_, i) => {
                              const v = i.toString().padStart(2, "0");
                              return <option key={v} value={v} className="bg-[#1a1b21]">{v}</option>;
                            })}
                          </select>
                        </div>
                      </div>

                      {errors[key] && (
                        <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[key]}</p>
                      )}
                    </>
                  )
                ) : key === "note" ? (
                  <>
                    <div className="flex items-center gap-1 mb-1.5">
                      <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                        {meta.label || firstCapital(key)}
                        {meta.required !== false && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </p>
                      {labelInfoMap[key] && (
                        <div className="relative inline-flex group/info">
                          <Info
                            size={14}
                            className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                          />
                          <div
                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                            rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                            opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                            pointer-events-none z-50
                            group-hover/info:opacity-100"
                          >
                            {labelInfoMap[key]}
                          </div>
                        </div>
                      )}
                    </div>
                    <textarea
                      value={formData.config[key] || ""}
                      onChange={(e) => updateField(key, e.target.value)}
                      className="bg-[#1a1b21]/80 w-full rounded-xl h-[85px] border border-white/10 focus:ring-2 focus:ring-[#B2A4FF]/50 focus:outline-none resize-none p-3 text-sm text-white transition-all placeholder:text-white/20"
                      placeholder="Additional notes..."
                    />
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1 mb-1.5">
                      <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                        {meta.label || firstCapital(key)}
                        {[
                          "priceDiffThreshold",
                          "spreadPercent",
                          "depthSellPercent",
                          "depthBuyPercent",
                          "buySpreadPercent",
                          "sellSpreadPercent",
                        ].includes(key) || (formData.strategy === "depthNear" && ["buySpread", "sellSpread"].includes(key)) ? (
                            <span className="ml-1 text-[#B2A4FF] opacity-60">(%)</span>
                          ) : null}
                        {["cancelTime", "intervalSec"].includes(key) && (
                          <span className="ml-1 text-[#B2A4FF] opacity-60">(SEC)</span>
                        )}
                        {(meta.required !== false || key === "cancelTime") && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </p>
                      {labelInfoMap[key] && (
                        <div className="relative inline-flex group/info">
                          <Info
                            size={14}
                            className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                          />
                          <div
                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                            rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                            opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                            pointer-events-none z-50
                            group-hover/info:opacity-100"
                          >
                            {labelInfoMap[key]}
                          </div>
                        </div>
                      )}
                    </div>
                    <Input
                      type="number"
                      placeholder={meta.label || key}
                      value={formData.config[key] || ""}
                      onChange={(e) => updateField(key, e.target.value)}
                      onWheel={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        (e.target as HTMLElement).blur();
                      }}
                      className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors[key] ? "border-red-500/50" : ""}`}
                    />
                    {errors[key] && (
                      <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[key]}</p>
                    )}
                  </>
                )}
              </div>
            );
          })}

        {/* ── Thresholds (Only for Smart Buy/Sell) ── */}
        {["smartBuy", "smartSell"].includes(formData.strategy) && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-[#555] font-black uppercase tracking-widest flex items-center gap-1">
                  Thresholds <span className="text-red-500">*</span>
                  <span className="ml-1 text-[#B2A4FF] opacity-60">
                    ({formData.thresholds.length}/5)
                  </span>
                </p>
                {labelInfoMap["thresholds"] && (
                  <div className="relative inline-flex group/info">
                    <Info
                      size={14}
                      className="cursor-pointer text-[#B2A4FF] opacity-50 hover:opacity-100 transition-opacity"
                    />
                    <div
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
                      rounded-lg bg-[#1a1b21] border border-white/10 px-3 py-2 text-[10px] text-white/80
                      opacity-0 transition-opacity duration-200 shadow-2xl backdrop-blur-xl
                      pointer-events-none z-50
                      group-hover/info:opacity-100"
                    >
                      {labelInfoMap["thresholds"]}
                    </div>
                  </div>
                )}
              </div>
              {formData.thresholds.length < 5 && (
                <button
                  type="button"
                  onClick={addThreshold}
                  className="w-8 h-8 flex items-center justify-center bg-[#B2A4FF] text-black rounded-full shadow-[0_4px_15px_rgba(178,164,255,0.3)] hover:scale-110 active:scale-95 transition-all"
                  title="Add Threshold"
                >
                  <Plus size={16} strokeWidth={4} />
                </button>
              )}
            </div>

            {formData.thresholds.length === 0 ? (
              <div
                className={`text-[11px] border-2 border-dashed rounded-2xl p-8 text-center transition-colors uppercase font-black tracking-widest ${errors["thresholds"] ? "border-red-500/50 text-red-400 bg-red-500/5" : "border-white/5 text-[#555] bg-white/5"}`}
              >
                No thresholds added. Click "+ Add" to create one.
                {errors["thresholds"] && (
                  <p className="text-red-400 mt-2 font-black">{errors["thresholds"]}</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {formData.thresholds.map((threshold, index) => (
                  <div
                    key={index}
                    className="bg-[#1a1b21]/60 rounded-2xl p-4 border border-white/5 transition-all group/card hover:border-white/10"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                        Condition #{index + 1}
                      </span>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => removeThreshold(index)}
                          className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover/card:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1.5">
                          Price Threshold <span className="text-red-500">*</span>
                        </p>
                        <Input
                          type="text"
                          placeholder="e.g. 1.3650"
                          value={threshold.priceThreshold}
                          onChange={(e) =>
                            updateThreshold(index, "priceThreshold", e.target.value)
                          }
                          onWheel={(e) => {
                            e.preventDefault();
                            (e.target as HTMLElement).blur();
                          }}
                          className={`bg-[#1a1b21] h-[40px] text-[13px] rounded-xl border-white/10 focus:ring-[#B2A4FF]/50 ${errors[`threshold_price_${index}`] ? "border-red-500/50" : ""}`}
                        />
                        {errors[`threshold_price_${index}`] && (
                          <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">
                            {errors[`threshold_price_${index}`]}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1.5">
                          Trade Value <span className="text-red-500">*</span>
                        </p>
                        <Input
                          type="text"
                          placeholder="e.g. 5"
                          value={threshold.tradeValue}
                          onChange={(e) =>
                            updateThreshold(index, "tradeValue", e.target.value)
                          }
                          onWheel={(e) => {
                            e.preventDefault();
                            (e.target as HTMLElement).blur();
                          }}
                          className={`bg-[#1a1b21] h-[40px] text-[13px] rounded-xl border-white/10 focus:ring-[#B2A4FF]/50 ${errors[`threshold_value_${index}`] ? "border-red-500/50" : ""}`}
                        />
                        {errors[`threshold_value_${index}`] && (
                          <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">
                            {errors[`threshold_value_${index}`]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Button Group */}
        <div className="flex gap-4 pt-6">
          <Button
            type="button"
            variant="premium"
            onClick={handleSave}
            disabled={!!Loading || !isFormValid}
            className="flex-1 h-[48px]"
          >
            {Loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              "Update Intent"
            )}
          </Button>
          <button
            type="button"
            onClick={handleClear}
            className="flex-1 h-[48px] rounded-xl border border-white/10 bg-white/5 text-[11px] font-black uppercase tracking-widest text-white/40 hover:bg-white/10 hover:text-white transition-all"
          >
            Clear Data
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DynamicBotPopup;

