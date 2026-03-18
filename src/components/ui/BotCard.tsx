// "use client";
// import { Info, Plus, ArrowRight } from "lucide-react";
// import React, { useCallback, useEffect, useState } from "react";
// import { toast } from "sonner";
// import { useAppDispatch, useAppSelector } from "../../store/hooks";
// import { createBot, exchangeList } from "../../store/slices/botSlice";
// import { firstCapital } from "../../utils/firstCapital";
// import { minDateStr } from "../../utils/minDate";
// import { Button } from "./button";
// import { Input } from "./input";
// import Modal from "./Modal";

// interface BotCardProps {
//   _id: string;
//   title: string;
//   description: string;
//   strategy: string;
//   strategyKey: string;
//   fields: Record<string, any>; // 🔥 full dynamic metadata
//   supportedExchanges: string[];
// }

// type ExchangeData = {
//   _id: string;
//   exchange: string;
//   pair: string | string[];
//   status: string;
// };

// const BotCard: React.FC<BotCardProps> = ({
//   title,
//   description,
//   strategyKey,
//   fields,
// }) => {
//   const dispatch = useAppDispatch();
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [open, setOpen] = useState(false);
//   const { user } = useAppSelector((state) => state.auth);
//   const [saveLoading, setSaveLoading] = useState(false);

//   // Exchange and pair state
//   const [exchangeData, setExchangeData] = useState<ExchangeData[]>([]);
//   const [availableExchanges, setAvailableExchanges] = useState<string[]>([]);
//   const [availablePairs, setAvailablePairs] = useState<string[]>([]);
//   const [exchangeListCreate, setExchangeListCreate] = useState<string[]>([]);

//   useEffect(() => {
//     if (user?.cenexchange && Array.isArray(user.cenexchange)) {
//       setExchangeListCreate(user.cenexchange);
//     }
//   }, [user]);

//   const [formData, setFormData] = useState({
//     exchange: "",
//     pair: "",
//     strategy: strategyKey,
//     config: {} as Record<string, any>,
//   });

//   useEffect(() => {
//     if (!formData.exchange) {
//       setAvailablePairs([]);
//       setFormData((p) => ({ ...p, pair: "" }));
//       return;
//     }

//     const pairs = getPairsForExchange(formData.exchange);
//     setAvailablePairs(pairs);
//     if (pairs.length > 0) {
//       setFormData((p) => ({ ...p, pair: pairs[0] }));
//     } else {
//       setFormData((p) => ({ ...p, pair: "" }));
//     }
//   }, [formData.exchange, exchangeData]);

//   // Fetch exchange list with pairs
//   const fetchExchangeList = async () => {
//     try {
//       const payload = {
//         page: 1,
//         limit: 100,
//       };
//       const resultAction = await dispatch(exchangeList(payload)).unwrap();
//       const exchanges = resultAction?.data || [];

//       const approvedExchanges = exchanges
//         .filter((ex: any) => ex.status?.toLowerCase() === "approved")
//         .filter((ex: any) => user?.cenexchange?.includes(ex.exchange));

//       setExchangeData(approvedExchanges);

//       // Get list of exchange names
//       const exchangeNames = approvedExchanges.map(
//         (ex: ExchangeData) => ex.exchange,
//       );
//       setAvailableExchanges(exchangeNames);

//       if (exchangeNames.length > 0) {
//         setFormData((prev) => ({
//           ...prev,
//           exchange: exchangeNames[0],
//           pair: "",
//         }));
//       }
//     } catch (error) {
//       console.error("Failed to fetch exchange list:", error);
//       toast.error("Failed to load exchanges");
//     }
//   };

//   // Get pairs for selected exchange
//   const getPairsForExchange = (exchangeName: string): string[] => {
//     const exchange = exchangeData.find(
//       (ex) => ex.exchange.toLowerCase() === exchangeName.toLowerCase(),
//     );
//     if (!exchange || !exchange.pair) return [];

//     if (typeof exchange.pair === "string") {
//       return exchange.pair.split(",").map((p) => p.trim());
//     } else if (Array.isArray(exchange.pair)) {
//       return exchange.pair;
//     }
//     return [];
//   };

//   // Fetch exchanges when modal opens
//   useEffect(() => {
//     if (open) {
//       fetchExchangeList();
//     }
//   }, [open]);

//   const resetForm = () => {
//     setErrors({});
//     setSaveLoading(false);
//     setFormData({
//       exchange: "",
//       pair: "",
//       strategy: strategyKey,
//       config: {},
//     });
//   };

//   const sanitizeNumber = (value: string) => {
//     // remove minus signs
//     value = value.replace(/-/g, "");

//     // allow only digits and dot
//     value = value.replace(/[^0-9.]/g, "");

//     // prevent multiple dots
//     const parts = value.split(".");
//     if (parts.length > 2) {
//       value = parts[0] + "." + parts.slice(1).join("");
//     }

//     return value;
//   };

//   const getRequiredErrors = () => {
//     const newErr: Record<string, string> = {};
//     if (formData.exchange === "") newErr["exchange"] = "Exchange is required";
//     if (formData.pair === "") newErr["pair"] = "Trading pair is required";

//     Object.entries(fields).forEach(([key, meta]) => {
//       const val = formData.config[key];

//       // Ignore optional fields
//       if (key === "startAt" && formData.config.launchMode !== "Delayed") return;
//       if (key === "note" && formData.config.launchMode !== "Delayed") return;
//       if (key === "fixedPrice" && formData.config.priceModel !== "Fixed")
//         return;

//       // Missing required value
//       if (
//         meta.required !== false &&
//         (val === undefined || val === null || val === "")
//       ) {
//         newErr[key] = `${meta.label || firstCapital(key)} is required`;
//       }

//       // Check for zero values in numeric fields
//       if (val !== undefined && val !== null && val !== "") {
//         const numVal = parseFloat(val);
//         if (!isNaN(numVal) && numVal === 0) {
//           newErr[key] = `${meta.label || firstCapital(key)} cannot be zero`;
//         }
//       }
//     });
//     return newErr;
//   };

//   const updateField = useCallback(
//     (key: string, rawValue: any) => {
//       let value = rawValue;
//       const intOnlyFields = [
//         "timeIntervalMin",
//         "timeIntervalMax",
//         "totalPullUpTime",
//         "piecesMin",
//         "piecesMax",
//         "intervalMin",
//         "intervalMax",
//         "cancelTime",
//         "buySheetMin",
//         "buySheetMax",
//         "sellSheetMin",
//         "sellSheetMax",
//       ];

//       if (intOnlyFields.includes(key)) {
//         value = rawValue.replace(/\..*/, "");
//       }

//       const noMinMaxValidationBases = ["pieces"];

//       setFormData((prev) => {
//         const newConfig = { ...prev.config, [key]: value };
//         const newErrors: Record<string, string> = { ...errors };

//         const base = key.replace(/Min|Max$/, "");
//         const minKey = base + "Min";
//         const maxKey = base + "Max";
//         const hasGroup = fields[minKey] && fields[maxKey];

//         const minVal =
//           newConfig[minKey] === "" ? null : parseFloat(newConfig[minKey]);
//         const maxVal =
//           newConfig[maxKey] === "" ? null : parseFloat(newConfig[maxKey]);

//         if (!hasGroup) {
//           delete newErrors[key];

//           // Check for zero values
//           if (value !== "" && parseFloat(value) === 0) {
//             newErrors[key] = `${
//               fields[key]?.label || firstCapital(key)
//             } cannot be zero`;
//           }

//           setErrors(newErrors);
//           return { ...prev, config: newConfig };
//         }

//         delete newErrors[minKey];
//         delete newErrors[maxKey];

//         const skipMinMaxValidation = noMinMaxValidationBases.includes(base);

//         if (!skipMinMaxValidation && minVal !== null && maxVal !== null) {
//           if (minVal >= maxVal) {
//             if (key === minKey) {
//               newErrors[minKey] =
//                 `Min value cannot be greater than Max (${maxVal})`;
//             } else {
//               newErrors[maxKey] =
//                 `Max value cannot be less than Min (${minVal})`;
//             }
//           }
//         }

//         // Check for zero values in min/max fields
//         if (minVal === 0) {
//           newErrors[minKey] = `Min value cannot be zero`;
//         }
//         if (maxVal === 0) {
//           newErrors[maxKey] = `Max value cannot be zero`;
//         }

//         setErrors(newErrors);
//         return { ...prev, config: newConfig };
//       });
//     },
//     [errors, fields],
//   );

//   // Group Min/Max fields correctly
//   const grouped: Record<string, { min?: string; max?: string }> = {};
//   Object.keys(fields ?? {}).forEach((key) => {
//     if (key.endsWith("Min") || key.endsWith("Max")) {
//       const base = key.replace(/Min|Max$/, "");
//       if (!grouped[base]) grouped[base] = {};
//       if (key.endsWith("Min")) grouped[base].min = key;
//       if (key.endsWith("Max")) grouped[base].max = key;
//     }
//   });

//   const saveBot = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const missingErrors = getRequiredErrors();
//     if (
//       Object.keys(errors).length > 0 ||
//       Object.keys(missingErrors).length > 0
//     ) {
//       toast.error("Please fill all required fields correctly!");
//       return;
//     }

//     try {
//       setSaveLoading(true);
//       const res = await dispatch(createBot(formData as any)).unwrap();
//       toast.success(res?.msg || "Bot created!", {
//         style: { backgroundColor: "#16a34a", color: "white" },
//       });
//       setTimeout(() => {
//         setOpen(false);
//         resetForm();
//       }, 0);
//     } catch (error: any) {
//       console.error(error);

//       const errorMsg =
//         error?.data?.response?.data?.message ||
//         error?.response?.data?.message ||
//         error?.message ||
//         error?.toString() ||
//         "Failed to create bot";

//       toast.error(errorMsg);
//     } finally {
//       setSaveLoading(false);
//     }
//   };

//   const labelInfoMap: Record<string, string> = {
//     orderSize:
//       "Minimum and maximum quantity the bot can place per order. Example: min = 5, max = 10",
//     pieces:
//       "Number of parts each order will be split into. Example min =1 to max = 2",
//     interval:
//       "Time gap (in seconds) between each order placement. Example min =1 to max 20 ",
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
//       "Percentage range above market price to place sell orders. Example = 0.03",
//     priceModel:
//       "Method used to calculate order prices. Example Current or Fixed",
//     flashTime:
//       "Time range (in seconds) for executing flash trades. Example min =1 and max 20",
//     flashGear:
//       "Controls the speed and intensity of flash trading. min =1 and max 20 ",
//     flashAmount:
//       "Minimum and maximum order quantity per flash trade…min =0.001 and max = 0.003",
//     flashDiv:
//       "The number of rapid order splits within one flash cycle…min =1 and max =2",
//     totalMinutes: "Total running time of the bot in minutes. .Example 10",
//     moneyLimit: "Maximum amount of funds the bot can use…Example 10000",
//     targetPrice: "Price level the bot will attempt to reach… Example 2.2343",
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
//       "Time after which unfilled orders will be automatically cancelled. Example = 60",
//   };

//   return (
//     <>
//       {/* CARD UI */}
//       {/* PREMIUM CARD UI */}
//       <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-xl p-6 min-h-[180px] flex flex-col justify-between transition-all duration-300 hover:border-white/10 hover:-translate-y-1">
//         {/* Subtle Card Glow */}
//         <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

//         <div className="space-y-4">
//           <div className="flex justify-between items-start">
//             <h3 className="text-white text-lg font-black tracking-tight group-hover:text-[#B2A4FF] transition-colors">
//               {title}
//             </h3>
//             <Button
//               variant="premium"
//               size="icon"
//               onClick={() => setOpen(true)}
//               className="w-10 h-10 rounded-[10px]"
//               title="Create Intelligence"
//             >
//               <Plus
//                 size={20}
//                 className="transform group-hover:rotate-90 transition-transform duration-300"
//               />
//             </Button>
//           </div>

//           <div className="space-y-2">
//             <div className="flex items-center gap-2">
//               <span className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-widest">
//                 Description :
//               </span>
//               <div className="flex-1 h-[1px] bg-white/5" />
//             </div>
//             <p className="text-white/50 text-[12px] leading-relaxed line-clamp-3 font-medium">
//               {description}
//             </p>
//           </div>
//         </div>

//         {/* <div className="pt-4 flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <div className="w-2 h-2 rounded-full bg-green-500/40 animate-pulse border border-green-500/20" />
//             <span className="text-[10px] font-bold text-[#555] uppercase tracking-widest">
//               Intelligence Ready
//             </span>
//           </div>
//           <button
//             onClick={() => setOpen(true)}
//             className="flex items-center gap-1.5 text-[10px] font-bold text-[#B2A4FF] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0"
//           >
//             Deploy Bot <ArrowRight size={12} />
//           </button>
//         </div> */}
//       </div>

//       {/* DIALOG UI */}
//       <Modal
//         open={open}
//         onClose={() => {
//           if (saveLoading) return;
//           setOpen(false);
//           resetForm();
//         }}
//         title={title}
//       >
//         <form onSubmit={saveBot} className="mt-4 space-y-5">
//           {/* Exchange Dropdown */}
//           <div className="">
//             <div className="flex gap-1">
//               <p className="text-sm mb-1">Exchange</p>
//               <div className="relative inline-flex">
//                 <Info
//                   size={16}
//                   color="#ADD8E6"
//                   className="cursor-pointer text-gray-500 ml-1 mt-0.2 peer"
//                 />
//                 <div
//                   className="absolute bottom-full -right-36 mb-2 max-w-[150px] w-max
//                   rounded bg-black px-2 py-1 text-xs text-white
//                   opacity-0 transition-opacity duration-200
//                   pointer-events-none
//                   peer-hover:opacity-100"
//                 >
//                   Select the exchange where the bot will place trades.
//                 </div>
//               </div>
//             </div>
//             <select
//               value={formData.exchange}
//               onChange={(e) => {
//                 const value = e.target.value;
//                 setFormData((p) => ({
//                   ...p,
//                   exchange: value,
//                   pair: "",
//                 }));
//               }}
//               className="bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium"
//             >
//               <option value="" disabled>
//                 Select Exchange
//               </option>
//               {exchangeListCreate.map((item) => (
//                 <option key={item} value={item}>
//                   {item.toUpperCase()}
//                 </option>
//               ))}
//             </select>
//             {availableExchanges.length === 0 && (
//               <div className="text-xs text-gray-400 mt-1">
//                 No approved exchanges found
//               </div>
//             )}
//           </div>

//           {/* Pair Dropdown */}
//           <div>
//             <div className="flex gap-1 flex items-center">
//               <p className="text-sm mb-1">Trading Pair</p>
//               <div className="relative inline-flex">
//                 <Info
//                   color="#ADD8E6"
//                   size={16}
//                   className="cursor-pointer text-gray-500 ml-1 mt-0.5 peer"
//                 />
//                 <div
//                   className="absolute bottom-full -right-36 mb-2 max-w-[150px] w-max
//                   rounded bg-black px-2 py-1 text-xs text-white
//                   opacity-0 transition-opacity duration-200
//                   pointer-events-none
//                   peer-hover:opacity-100"
//                 >
//                   Trading pair the bot will trade
//                 </div>
//               </div>
//             </div>
//             <select
//               value={formData.pair}
//               onChange={(e) =>
//                 setFormData((p) => ({ ...p, pair: e.target.value }))
//               }
//               disabled={!formData.exchange || availablePairs.length === 0}
//               className="bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium disabled:opacity-50"
//             >
//               <option value="" disabled>
//                 Select Pair
//               </option>
//               {availablePairs.map((pair) => (
//                 <option key={pair} value={pair}>
//                   {pair}
//                 </option>
//               ))}
//             </select>
//             {formData.exchange && availablePairs.length === 0 && (
//               <div className="text-xs text-gray-400 mt-1">
//                 No pairs available for this exchange
//               </div>
//             )}
//           </div>

//           {/* Strategy */}
//           <div>
//             <div className="flex gap-1">
//               <p className="text-sm mb-1">Strategy</p>
//               <div className="relative inline-flex">
//                 <Info
//                   color="#ADD8E6"
//                   size={16}
//                   className="text-gray-500 cursor-pointer hover:[&+div]:opacity-100 mt-0.5"
//                 />
//                 <div
//                   className="absolute bottom-full -right-52 mb-2 w-56
//                   rounded bg-black px-2 py-1 text-xs text-white
//                   opacity-0 transition-opacity duration-200
//                   pointer-events-none"
//                 >
//                   Trading strategy used by the bot for order placement.
//                 </div>
//               </div>
//             </div>
//             <Input
//               disabled
//               value={firstCapital(strategyKey)}
//               className="bg-[#1a1b21]/40 border-white/5 opacity-60 text-[#B2A4FF] font-black uppercase tracking-widest"
//             />
//           </div>

//           {/* MIN/MAX Fields */}
//           {Object.entries(grouped).map(([base, pair]: any) => (
//             <div key={base}>
//               <p className="text-sm mb-1 flex items-center">
//                 {pair?.label || firstCapital(base)}
//                 {["intervalMin", "intervalMax"].includes(base) && (
//                   <span className="ml-1 text-gray-400">(%)</span>
//                 )}
//                 {["duration", "flashTime", "interval"].includes(base) && (
//                   <span className="ml-1 text-gray-400">(Sec)</span>
//                 )}
//                 {pair?.required !== false && (
//                   <span className="text-red-500 ml-1">*</span>
//                 )}
//                 {labelInfoMap[base] && (
//                   <span className="relative inline-flex">
//                     <Info
//                       color="#ADD8E6"
//                       size={16}
//                       className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                     />
//                     <span
//                       className="absolute bottom-full -right-52 mb-2 w-56
//                       rounded bg-black px-2 py-1 text-xs text-white
//                       opacity-0 transition pointer-events-none"
//                     >
//                       {labelInfoMap[base]}
//                     </span>
//                   </span>
//                 )}
//               </p>
//               <div className="flex gap-2">
//                 {/* MIN INPUT */}
//                 {pair.min && (
//                   <div className="flex-1">
//                     <Input
//                       type="text"
//                       onWheel={(e) => e.currentTarget.blur()}
//                       className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${
//                         errors[pair.min] ? "border border-red-500" : ""
//                       }`}
//                       placeholder="Min"
//                       value={formData?.config[pair.min] ?? ""}
//                       onChange={(e) =>
//                         updateField(pair.min!, sanitizeNumber(e.target.value))
//                       }
//                     />
//                     {errors[pair.min] && (
//                       <p className="text-red-500 text-[11px] mt-1">
//                         {errors[pair.min]}
//                       </p>
//                     )}
//                   </div>
//                 )}
//                 {/* MAX INPUT */}
//                 {pair.max && (
//                   <div className="flex-1">
//                     <Input
//                       type="text"
//                       onWheel={(e) => e.currentTarget.blur()}
//                       className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${
//                         errors[pair.max] ? "border border-red-500" : ""
//                       }`}
//                       placeholder="Max"
//                       value={formData?.config[pair.max] ?? ""}
//                       onChange={(e) =>
//                         updateField(pair.max!, sanitizeNumber(e.target.value))
//                       }
//                     />
//                     {errors[pair.max] && (
//                       <p className="text-red-500 text-[11px] mt-1">
//                         {errors[pair.max]}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           ))}

//           {/* Other Single Fields */}
//           {Object.entries(fields ?? {})
//             .filter(([key]) => {
//               const isGrouped = Object.values(grouped).some(
//                 (g) => g.min === key || g.max === key,
//               );
//               return !isGrouped;
//             })
//             .map(([key, meta]) => {
//               if (
//                 key === "fixedPrice" &&
//                 formData.config.priceModel !== "Fixed"
//               ) {
//                 return null;
//               }

//               return (
//                 <div key={key}>
//                   {key === "priceModel" ? (
//                     <>
//                       <p className="text-sm mb-1 flex items-center">
//                         {meta.label || firstCapital(key)}
//                         {meta.required !== false && (
//                           <span className="text-red-500 ml-1">*</span>
//                         )}
//                         {labelInfoMap[key] && (
//                           <span className="relative inline-flex">
//                             <Info
//                               color="#ADD8E6"
//                               size={16}
//                               className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                             />
//                             <span
//                               className="absolute bottom-full -right-52 mb-2 w-56
//                               rounded bg-black px-2 py-1 text-xs text-white
//                               opacity-0 transition pointer-events-none"
//                             >
//                               {labelInfoMap[key]}
//                             </span>
//                           </span>
//                         )}
//                       </p>
//                       <select
//                         value={formData.config[key] || ""}
//                         onChange={(e) => {
//                           const value = e.target.value;
//                           updateField(key, value);
//                           if (value !== "Fixed") updateField("fixedPrice", "");
//                         }}
//                         className="bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 w-full h-[40px] rounded px-3 text-sm text-white border border-[rgba(155,165,183,0.2)] focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       >
//                         <option value="" disabled>
//                           Select Price Mode
//                         </option>
//                         <option value="Current">Current</option>
//                         <option value="Fixed">Fixed</option>
//                       </select>
//                     </>
//                   ) : key === "launchMode" ? (
//                     <>
//                       <p className="text-sm mb-1 flex items-center">
//                         {meta.label || firstCapital(key)}
//                         {meta.required !== false && (
//                           <span className="text-red-500 ml-1">*</span>
//                         )}
//                         {labelInfoMap[key] && (
//                           <span className="relative inline-flex">
//                             <Info
//                               color="#ADD8E6"
//                               size={16}
//                               className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                             />
//                             <span
//                               className="absolute bottom-full -right-52 mb-2 w-56
//                               rounded bg-black px-2 py-1 text-xs text-white
//                               opacity-0 transition pointer-events-none"
//                             >
//                               {labelInfoMap[key]}
//                             </span>
//                           </span>
//                         )}
//                       </p>
//                       <select
//                         value={formData.config?.[key] ?? ""}
//                         onChange={(e) => {
//                           const value = e.target.value;
//                           updateField(key, value);
//                           if (value === "Immediate") updateField("startAt", "");
//                         }}
//                         className="bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 w-full h-[40px] rounded px-3 text-sm text-white border border-[rgba(155,165,183,0.2)] focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       >
//                         <option value="" disabled>
//                           Select Launch Mode
//                         </option>
//                         <option value="Immediate">Immediate</option>
//                         <option value="Delayed">Delayed</option>
//                       </select>
//                     </>
//                   ) : key === "startAt" ? (
//                     formData.config.launchMode === "Delayed" && (
//                       <>
//                         <p className="text-sm mb-1">
//                           {meta.label || firstCapital(key)}
//                           {meta.required !== false && (
//                             <span className="text-red-500 ml-1">*</span>
//                           )}
//                           {labelInfoMap[key] && (
//                             <span className="relative inline-flex">
//                               <Info
//                                 color="#ADD8E6"
//                                 size={16}
//                                 className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                               />
//                               <span
//                                 className="absolute bottom-full -right-52 mb-2 w-56
//                                 rounded bg-black px-2 py-1 text-xs text-white
//                                 opacity-0 transition pointer-events-none"
//                               >
//                                 {labelInfoMap[key]}
//                               </span>
//                             </span>
//                           )}
//                         </p>
//                         <Input
//                           type="date"
//                           placeholder={meta.label || key}
//                           value={formData.config[key] || ""}
//                           onChange={(e) => updateField(key, e.target.value)}
//                           onWheel={(e) => {
//                             e.preventDefault();
//                             e.stopPropagation();
//                             (e.target as HTMLElement).blur();
//                           }}
//                           min={minDateStr}
//                           className="bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 w-full h-[40px]"
//                         />
//                       </>
//                     )
//                   ) : key === "note" ? (
//                     <>
//                       <p className="text-sm mb-1 flex items-center">
//                         {meta.label || firstCapital(key)}
//                         {meta.required !== false && (
//                           <span className="text-red-500 ml-1">*</span>
//                         )}
//                         {labelInfoMap[key] && (
//                           <span className="relative inline-flex">
//                             <Info
//                               color="#ADD8E6"
//                               size={16}
//                               className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                             />
//                             <span
//                               className="absolute bottom-full -right-52 mb-2 w-56
//                               rounded bg-black px-2 py-1 text-xs text-white
//                               opacity-0 transition pointer-events-none"
//                             >
//                               {labelInfoMap[key]}
//                             </span>
//                           </span>
//                         )}
//                       </p>
//                       <textarea
//                         value={formData.config[key] || ""}
//                         onChange={(e) => updateField(key, e.target.value)}
//                         className="bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 w-full rounded h-[85px] border-none focus:ring-0 focus:outline-none resize-none p-2"
//                       />
//                     </>
//                   ) : (
//                     <>
//                       <p className="text-sm mb-1 flex items-center">
//                         {meta.label || firstCapital(key)}
//                         {[
//                           "priceDiffThreshold",
//                           "spreadPercent",
//                           "depthSellPercent",
//                           "depthBuyPercent",
//                         ].includes(key) && (
//                           <span className="ml-1 text-gray-400">(%)</span>
//                         )}
//                         {["cancelTime", "intervalSec"].includes(key) && (
//                           <span className="ml-1 text-gray-400">(Sec)</span>
//                         )}
//                         {meta.required !== false && (
//                           <span className="text-red-500 ml-1">*</span>
//                         )}
//                         {labelInfoMap[key] && (
//                           <span className="relative inline-flex">
//                             <Info
//                               color="#ADD8E6"
//                               size={16}
//                               className="text-gray-500 cursor-pointer hover:[&+span]:opacity-100 ml-1"
//                             />
//                             <span
//                               className="absolute bottom-full -right-52 mb-2 w-56
//                               rounded bg-black px-2 py-1 text-xs text-white
//                               opacity-0 transition pointer-events-none"
//                             >
//                               {labelInfoMap[key]}
//                             </span>
//                           </span>
//                         )}
//                       </p>
//                       <Input
//                         type="text"
//                         required={true}
//                         aria-invalid={Boolean(errors[key])}
//                         placeholder={meta.label || key}
//                         value={formData.config[key] || ""}
//                         onChange={(e) => {
//                           const cleanValue = sanitizeNumber(e.target.value);
//                           updateField(key, cleanValue);
//                         }}
//                         onWheel={(e) => {
//                           e.preventDefault();
//                           e.stopPropagation();
//                           (e.target as HTMLElement).blur();
//                         }}
//                         className="bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 w-full h-[40px]"
//                       />
//                       {errors[key] && (
//                         <p className="text-red-500 text-[11px] mt-1">
//                           {errors[key]}
//                         </p>
//                       )}
//                     </>
//                   )}
//                 </div>
//               );
//             })}

//           <Button
//             type="submit"
//             disabled={
//               saveLoading ||
//               Object.keys(errors).length > 0 ||
//               Object.keys(getRequiredErrors()).length > 0
//             }
//             className="bg-gradient-to-r from-[#B2A4FF] to-[#BAB3E7] hover:opacity-90 w-full h-[48px] rounded-xl text-black font-black uppercase tracking-widest shadow-[0_0_20px_rgba(178,164,255,0.2)]"
//           >
//             {saveLoading ? (
//               <span className="flex items-center gap-2">
//                 <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                 Saving...
//               </span>
//             ) : (
//               "SAVE"
//             )}
//           </Button>
//         </form>
//       </Modal>
//     </>
//   );
// };

// export default BotCard;

"use client";
import { Info, Plus, ArrowRight, Trash2 } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { createBot, exchangeList, updateBotStatus } from "../../store/slices/botSlice";
import { firstCapital } from "../../utils/firstCapital";
import { minDateStr } from "../../utils/minDate";
import { Button } from "./Button1";
import { Input } from "./input";
import Modal from "./Modal";

interface BotCardProps {
  _id: string;
  title: string;
  description: string;
  strategy: string;
  strategyKey: string;
  fields: Record<string, any>;
  supportedExchanges: string[];
}

type ExchangeData = {
  _id: string;
  exchange: string;
  pair: string | string[];
  status: string;
};

type ThresholdEntry = {
  priceThreshold: string;
  tradeValue: string;
  executed: boolean;
};

const BotCard: React.FC<BotCardProps> = ({
  title,
  description,
  strategyKey,
  fields,
  supportedExchanges,
}) => {
  console.log("title", title)
  const dispatch = useAppDispatch();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAppSelector((state) => state.auth);
  const [saveLoading, setSaveLoading] = useState(false);
  // Exchange and pair state
  const [exchangeData, setExchangeData] = useState<ExchangeData[]>([]);
  const [availableExchanges, setAvailableExchanges] = useState<string[]>([]);
  const [availablePairs, setAvailablePairs] = useState<string[]>([]);
  const [exchangeListCreate, setExchangeListCreate] = useState<string[]>([]);

  useEffect(() => {
    if (user?.cenexchange && Array.isArray(user.cenexchange)) {
      setExchangeListCreate(user.cenexchange);
    }
  }, [user]);

  const [formData, setFormData] = useState({
    exchange: "",
    pair: "",
    strategy: strategyKey,
    config: {} as Record<string, any>,
    thresholds: [{ priceThreshold: "", tradeValue: "", executed: false }] as ThresholdEntry[],
  });

  useEffect(() => {
    if (!formData.exchange) {
      setAvailablePairs([]);
      setFormData((p) => ({ ...p, pair: "" }));
      return;
    }

    const pairs = getPairsForExchange(formData.exchange);
    setAvailablePairs(pairs);
    if (pairs.length > 0) {
      setFormData((p) => ({ ...p, pair: pairs[0] }));
    } else {
      setFormData((p) => ({ ...p, pair: "" }));
    }
  }, [formData.exchange, exchangeData]);

  // Fetch exchange list with pairs
  const fetchExchangeList = async () => {
    try {
      const payload = { page: 1, limit: 100 };
      const resultAction = await dispatch(exchangeList(payload)).unwrap();
      const exchanges = resultAction?.data || [];

      const approvedExchanges = exchanges
        .filter((ex: any) => ex.status?.toLowerCase() === "approved")
        .filter((ex: any) => user?.cenexchange?.includes(ex.exchange));

      setExchangeData(approvedExchanges);

      const exchangeNames = approvedExchanges.map((ex: ExchangeData) => ex.exchange);
      setAvailableExchanges(exchangeNames);

      if (exchangeNames.length > 0) {
        setFormData((prev) => ({ ...prev, exchange: exchangeNames[0], pair: "" }));
      }
    } catch (error) {
      console.error("Failed to fetch exchange list:", error);
      toast.error("Failed to load exchanges");
    }
  };

  // Get pairs for selected exchange
  const getPairsForExchange = (exchangeName: string): string[] => {
    const exchange = exchangeData.find(
      (ex) => ex.exchange.toLowerCase() === exchangeName.toLowerCase(),
    );
    if (!exchange || !exchange.pair) return [];
    if (typeof exchange.pair === "string") {
      return exchange.pair.split(",").map((p) => p.trim());
    } else if (Array.isArray(exchange.pair)) {
      return exchange.pair;
    }
    return [];
  };

  useEffect(() => {
    if (open) {
      fetchExchangeList();
    }
  }, [open]);

  const resetForm = () => {
    setErrors({});
    setSaveLoading(false);
    setFormData({
      exchange: "",
      pair: "",
      strategy: strategyKey,
      config: {},
      thresholds: [{ priceThreshold: "", tradeValue: "", executed: false }],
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

  const getRequiredErrors = () => {
    const newErr: Record<string, string> = {};
    if (formData.exchange === "") newErr["exchange"] = "Exchange is required";
    if (formData.pair === "") newErr["pair"] = "Trading pair is required";

    // Fixed Price Validation (Robustly check independent of meta fields loop)
    const isFixed = formData.config.priceModel === "Fixed" || formData.config.priceMode === "Fixed";
    if (isFixed) {
      if (!formData.config.fixedPrice) {
        newErr["fixedPrice"] = "Fixed Price is required";
      } else if (parseFloat(formData.config.fixedPrice) === 0) {
        newErr["fixedPrice"] = "Fixed Price cannot be zero";
      }
    }

    // Scheduled Time Validation (Robustly check independent of meta fields loop)
    if (["Delayed", "Scheduled"].includes(formData.config.launchMode)) {
      const fieldKey = Object.keys(fields ?? {}).includes("scheduledTime") ? "scheduledTime" : "startAt";
      const val = formData.config[fieldKey] || "";
      const [datePart, timePart] = val.split("T");
      const [hourPart, minPart] = (timePart || "").split(":");
      if (!datePart) {
        newErr[fieldKey] = "Scheduled date is required";
      } else if (!hourPart || !minPart) {
        newErr[fieldKey] = "Scheduled time (hour & minute) is required";
      }
    }

    // Cancel Time Validation (Robustly check if it exists in fields)
    if (Object.keys(fields).includes("cancelTime")) {
      if (!formData.config.cancelTime) {
        newErr["cancelTime"] = "Cancel Time is required";
      } else if (parseFloat(formData.config.cancelTime) === 0) {
        newErr["cancelTime"] = "Cancel Time cannot be zero";
      }
    }

    Object.entries(fields).forEach(([key, meta]) => {
      const val = formData.config[key];

      if (["startAt", "scheduledTime", "note"].includes(key) && !["Delayed", "Scheduled"].includes(formData.config.launchMode)) return;
      // startAt and scheduledTime already handled robustly above
      if (key === "startAt" || key === "scheduledTime") return;
      // note is handled by the combined check above
      // fixedPrice already handled above
      if (key === "fixedPrice") return;
      // cancelTime already handled robustly above
      if (key === "cancelTime") return;

      // Skip thresholds — validated separately below
      if (key === "thresholds") return;

      if (
        meta.required !== false &&
        (val === undefined || val === null || val === "")
      ) {
        newErr[key] = `${meta.label || firstCapital(key)} is required`;
      }

      if (val !== undefined && val !== null && val !== "") {
        const numVal = parseFloat(val);
        if (!isNaN(numVal) && numVal === 0) {
          newErr[key] = `${meta.label || firstCapital(key)} cannot be zero`;
        }
      }
    });

    // Validate maxCostAmount if maxCostLimit is Yes
    if (String(formData.config.maxCostLimit) === "true") {
      const val = formData.config.maxCostAmount;
      if (!val) {
        newErr["maxCostAmount"] = "Max Cost Amount is required";
      } else {
        const numVal = parseFloat(val);
        if (!isNaN(numVal) && numVal === 0) {
          newErr["maxCostAmount"] = "Max Cost Amount cannot be zero";
        }
      }
    }

    // Validate thresholds only for Smart Buy/Sell
    if (["smartBuy", "smartSell"].includes(formData.strategy)) {
      if (formData.thresholds.length === 0) {
        newErr["thresholds"] = "At least 1 threshold is required";
      } else {
        formData.thresholds.forEach((t, i) => {
          if (!t.priceThreshold) {
            newErr[`threshold_price_${i}`] = `Threshold #${i + 1} price is required`;
          } else if (parseFloat(t.priceThreshold) === 0) {
            newErr[`threshold_price_${i}`] = `Threshold #${i + 1} price cannot be zero`;
          }

          if (!t.tradeValue) {
            newErr[`threshold_value_${i}`] = `Threshold #${i + 1} trade value is required`;
          } else if (parseFloat(t.tradeValue) === 0) {
            newErr[`threshold_value_${i}`] = `Threshold #${i + 1} trade value cannot be zero`;
          }
        });
      }
    }

    return newErr;
  };

  const updateField = useCallback(
    (key: string, rawValue: any, type?: string) => {
      let value = rawValue;
      const intOnlyFields = [
        "timeIntervalMin",
        "timeIntervalMax",
        "totalPullUpTime",
        "piecesMin",
        "piecesMax",
        "intervalMin",
        "intervalMax",
        "cancelTime",
        "buySheetMin",
        "buySheetMax",
        "sellSheetMin",
        "sellSheetMax",
      ];

      if (intOnlyFields.includes(key)) {
        value = rawValue.replace(/\..*/, "");
      }

      const noMinMaxValidationBases = ["pieces"];

      setFormData((prev) => {
        const newConfig = { ...prev.config, [key]: value };
        const newErrors: Record<string, string> = { ...errors };

        const base = key.replace(/Min|Max$/, "");
        const minKey = base + "Min";
        const maxKey = base + "Max";
        const hasGroup = fields[minKey] && fields[maxKey];

        const minVal = newConfig[minKey] === "" ? null : parseFloat(newConfig[minKey]);
        const maxVal = newConfig[maxKey] === "" ? null : parseFloat(newConfig[maxKey]);

        if (!hasGroup) {
          delete newErrors[key];
          if (value !== "" && parseFloat(value) === 0) {
            newErrors[key] = `${fields[key]?.label || firstCapital(key)} cannot be zero`;
          }
          setErrors(newErrors);
          return { ...prev, config: newConfig };
        }

        delete newErrors[minKey];
        delete newErrors[maxKey];

        const skipMinMaxValidation = noMinMaxValidationBases.includes(base);

        if (!skipMinMaxValidation && minVal !== null && maxVal !== null) {
          if (minVal >= maxVal) {
            if (key === minKey) {
              newErrors[minKey] = `Min value cannot be greater than Max (${maxVal})`;
            } else {
              newErrors[maxKey] = `Max value cannot be less than Min (${minVal})`;
            }
          }
        }

        if (minVal === 0) newErrors[minKey] = `Min value cannot be zero`;
        if (maxVal === 0) newErrors[maxKey] = `Max value cannot be zero`;

        setErrors(newErrors);
        return { ...prev, config: newConfig };
      });
    },
    [errors, fields],
  );

  // Threshold helpers
  const addThreshold = () => {
    if (formData.thresholds.length >= 5) return;
    // Clear the "at least 1 required" error when user adds first threshold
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
    value: string,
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

  // Group Min/Max fields correctly
  const grouped: Record<string, { min?: string; max?: string }> = {};
  Object.keys(fields ?? {}).forEach((key) => {
    if (key.endsWith("Min") || key.endsWith("Max")) {
      const base = key.replace(/Min|Max$/, "");
      if (!grouped[base]) grouped[base] = {};
      if (key.endsWith("Min")) grouped[base].min = key;
      if (key.endsWith("Max")) grouped[base].max = key;
    }
  });

  const saveBot = async (e: React.FormEvent) => {
    e.preventDefault();
    const missingErrors = getRequiredErrors();
    if (
      Object.keys(errors).length > 0 ||
      Object.keys(missingErrors).length > 0
    ) {
      toast.error("Please fill all required fields correctly!");
      return;
    }

    try {
      setSaveLoading(true);
      const payloadConfig = { ...formData.config };
      if (payloadConfig.maxCostLimit !== undefined) {
        payloadConfig.maxCostLimit = String(payloadConfig.maxCostLimit) === "true";
      }

      // const payload = {
      //   ...formData,
      //   config: payloadConfig,
      //   thresholds: formData.thresholds.map((t) => ({
      //     priceThreshold: parseFloat(t.priceThreshold),
      //     tradeValue: parseFloat(t.tradeValue),
      //     executed: false,
      //   })),
      // };
      const payload = {
        exchange: formData.exchange,
        pair: formData.pair,
        strategy: formData.strategy,
        config: {
          ...payloadConfig,
          ...(["smartBuy", "smartSell"].includes(formData.strategy)
            ? {
              thresholds: formData.thresholds.map((t) => ({
                priceThreshold: parseFloat(t.priceThreshold),
                tradeValue: parseFloat(t.tradeValue),
                executed: false,
              })),
            }
            : {}),
        },
      };

      const res = await dispatch(createBot(payload as any)).unwrap();
      toast.success(res?.msg || "Bot created!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      setTimeout(() => {
        setOpen(false);
        resetForm();
      }, 0);
    } catch (error: any) {
      console.error(error);
      const errorMsg =
        error?.data?.response?.data?.message ||
        error?.response?.data?.message ||
        error?.message ||
        error?.toString() ||
        "Failed to create bot";
      toast.error(errorMsg);
    } finally {
      setSaveLoading(false);
    }
  };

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

  // Options for select-type fields coming from the API
  const selectOptionsMap: Record<string, { label: string; value: string }[]> = {
    priceMode: [
      { label: "Current", value: "Current" },
      { label: "Fixed", value: "Fixed" },
    ],
    priceModel: title && title.includes("Minimum Maintenance")
      ? [
        { label: "Normal", value: "Normal" },
        { label: "Safe", value: "Safe" },
      ]
      : [
        { label: "Current", value: "Current" },
        { label: "Fixed", value: "Fixed" },
      ],
    orderType: ["Smart Buy", "Smart Sell"].includes(title)
      ? [
        { label: "SMART", value: "SMART" },
        { label: "FIXED", value: "FIXED" },
      ]
      : [
        { label: "Normal", value: "Normal" },
        { label: "Safe", value: "Safe" },
      ],
    launchMode: ["Smart Buy", "Smart Sell", "Depth Near", "Depth Spread", "Minimum Maintenance Brush"].includes(title)
      ? [
        { label: "Immediate", value: "Immediate" },
        { label: "Scheduled", value: "Scheduled" },
      ]
      : [
        { label: "Immediate", value: "Immediate" },
        { label: "Delayed", value: "Delayed" },
      ],
    amountDistributionType: [
      { label: "Long-tailed", value: "Long-tailed" },
      { label: "Random", value: "Random" },
    ],
    maxCostLimit: [
      { label: "Yes", value: "true" },
      { label: "No", value: "false" },
    ],
  };

  // Only thresholds is excluded from the generic loop (needs its own UI block)
  const separatelyHandledKeys = ["thresholds", "maxCostAmount"];

  const hasField = (key: string) => Object.keys(fields ?? {}).includes(key);

  return (
    <>
      {/* NEW PREMIUM CARD UI */}
      <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-xl p-6 min-h-[180px] flex flex-col justify-between transition-all duration-300 hover:border-white/10 hover:-translate-y-1">
        {/* Subtle Card Glow */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="space-y-4 relative z-10">
          <div className="flex justify-between items-start">
            <h3 className="text-white text-lg font-black tracking-tight group-hover:text-[#B2A4FF] transition-colors">
              {title}
            </h3>
            <Button
              variant="premium"
              size="icon"
              onClick={() => setOpen(true)}
              className="w-10 h-10 rounded-full shadow-[0_4px_15px_rgba(178,164,255,0.4)] hover:scale-110 active:scale-95 transition-all shrink-0"
              title="Create Intelligence"
            >
              <Plus
                size={22}
                strokeWidth={3}
                className="transform group-hover:rotate-90 transition-transform duration-300"
              />
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-widest">
                Description :
              </span>
              <div className="flex-1 h-[1px] bg-white/5" />
            </div>
            <p className="text-white/50 text-[12px] leading-relaxed line-clamp-3 font-medium">
              {description}
            </p>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500/40 animate-pulse border border-green-500/20" />
            <span className="text-[10px] font-bold text-[#555] uppercase tracking-widest">
              Intelligence Ready
            </span>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-1.5 text-[10px] font-bold text-[#B2A4FF] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0"
          >
            Deploy Bot <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* DIALOG UI */}
      <Modal
        open={open}
        onClose={() => {
          if (saveLoading) return;
          setOpen(false);
          resetForm();
        }}
        title={title}
      >
        <form onSubmit={saveBot} className="mt-4 space-y-6">
          {/* Exchange Dropdown */}
          <div className="">
            <div className="flex gap-1 items-center mb-1.5">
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
            <select
              value={formData.exchange}
              onChange={(e) => {
                const value = e.target.value;
                setFormData((p) => ({ ...p, exchange: value, pair: "" }));
              }}
              className="bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium appearance-none cursor-pointer"
            >
              <option value="" disabled>Select Exchange</option>
              {exchangeListCreate.map((item) => (
                <option key={item} value={item} className="bg-[#1a1b21]">
                  {item.toUpperCase()}
                </option>
              ))}
            </select>
            {availableExchanges.length === 0 && (
              <div className="text-[10px] text-red-500/60 font-medium mt-1 uppercase tracking-tighter">No approved exchanges found</div>
            )}
          </div>

          {/* Pair Dropdown */}
          <div>
            <div className="flex gap-1 items-center mb-1.5">
              <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">Trading Pair</p>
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
            <select
              value={formData.pair}
              onChange={(e) => setFormData((p) => ({ ...p, pair: e.target.value }))}
              disabled={!formData.exchange || availablePairs.length === 0}
              className="bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <option value="" disabled>Select Pair</option>
              {availablePairs.map((pair) => (
                <option key={pair} value={pair} className="bg-[#1a1b21]">
                  {pair}
                </option>
              ))}
            </select>
            {formData.exchange && availablePairs.length === 0 && (
              <div className="text-[10px] text-red-500/60 font-medium mt-1 uppercase tracking-tighter">No pairs available for this exchange</div>
            )}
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
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48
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
              value={firstCapital(strategyKey)}
              className="bg-[#1a1b21]/40 border-white/5 opacity-60 text-[#B2A4FF] font-black uppercase tracking-widest"
            />
          </div>

          {/* MIN/MAX Grouped Fields */}
          {Object.entries(grouped).map(([base, pair]: any) => (
            <div key={base}>
              <div className="flex items-center gap-1 mb-1.5">
                <p className="text-[10px] text-[#555] font-black uppercase tracking-widest truncate">
                  {pair?.label || firstCapital(base)}
                  {["intervalMin", "intervalMax"].includes(base) || (strategyKey === "depthNear" && ["buySpread", "sellSpread"].includes(base)) ? (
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
              <div className="flex gap-3">
                {pair.min && (
                  <div className="flex-1">
                    <Input
                      type="text"
                      onWheel={(e) => e.currentTarget.blur()}
                      className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors[pair.min] ? "border-red-500/50" : ""}`}
                      placeholder="Min"
                      value={formData?.config[pair.min] ?? ""}
                      onChange={(e) =>
                        updateField(pair.min!, sanitizeNumber(e.target.value), "number")
                      }
                    />
                    {errors[pair.min] && (
                      <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[pair.min]}</p>
                    )}
                  </div>
                )}
                {pair.max && (
                  <div className="flex-1">
                    <Input
                      type="text"
                      onWheel={(e) => e.currentTarget.blur()}
                      className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors[pair.max] ? "border-red-500/50" : ""}`}
                      placeholder="Max"
                      value={formData?.config[pair.max] ?? ""}
                      onChange={(e) =>
                        updateField(pair.max!, sanitizeNumber(e.target.value), "number")
                      }
                    />
                    {errors[pair.max] && (
                      <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[pair.max]}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Other Single Fields (generic loop — excludes thresholds which needs its own block) */}
          {Object.entries(fields ?? {})
            .filter(([key]) => {
              const isGrouped = Object.values(grouped).some(
                (g) => g.min === key || g.max === key,
              );
              const isHandledSeparately = separatelyHandledKeys.includes(key);
              return !isGrouped && !isHandledSeparately;
            })
            .map(([key, meta]) => {
              // fixedPrice is hidden unless its parent priceMode/priceModel is "Fixed"
              if (
                key === "fixedPrice" &&
                formData.config.priceMode !== "Fixed" &&
                formData.config.priceModel !== "Fixed"
              ) {
                return null;
              }
              // Fields that only show when launchMode === "Delayed" or "Scheduled"
              const delayedOnlyFields = ["startAt", "scheduledTime", "note"];
              if (delayedOnlyFields.includes(key)) {
                if (!["Delayed", "Scheduled"].includes(formData.config.launchMode)) return null;
              }

              if (meta.type === "select" || selectOptionsMap[key]) {
                const options = selectOptionsMap[key] ?? [];
                const placeholder = `Select ${meta.label || firstCapital(key)}`;
                return (
                  <div key={key}>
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
                        if ((key === "priceMode" || key === "priceModel") && value !== "Fixed") {
                          updateField("fixedPrice", "");
                        }
                        if (key === "launchMode" && value === "Immediate") {
                          updateField("startAt", "");
                          updateField("scheduledTime", "");
                          updateField("note", "");
                        }
                        if (key === "maxCostLimit" && value === "false") {
                          updateField("maxCostAmount", "");
                        }
                      }}
                      className={`bg-[#1a1b21]/80 w-full py-2.5 rounded-xl text-white px-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 transition-all font-medium appearance-none cursor-pointer ${errors[key] ? "border-red-500/50" : ""}`}
                    >
                      <option value="" disabled className="bg-[#1a1b21]">{placeholder}</option>
                      {options.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-[#1a1b21]">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    {errors[key] && (
                      <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[key]}</p>
                    )}

                    {/* fixedPrice sub-field */}
                    {(key === "priceMode" || key === "priceModel") &&
                      formData.config[key] === "Fixed" && (
                        <div className="mt-3">
                          <p className="text-[10px] text-[#555] font-black uppercase tracking-widest mb-1.5 flex items-center">
                            Fixed Price
                            <span className="text-red-500 ml-1">*</span>
                          </p>
                          <Input
                            type="text"
                            placeholder="Enter fixed price"
                            value={formData.config["fixedPrice"] || ""}
                            onChange={(e) =>
                              updateField("fixedPrice", sanitizeNumber(e.target.value))
                            }
                            onWheel={(e) => {
                              e.preventDefault();
                              (e.target as HTMLElement).blur();
                            }}
                            className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors["fixedPrice"] ? "border-red-500/50" : ""}`}
                          />
                          {errors["fixedPrice"] && (
                            <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">
                              {errors["fixedPrice"]}
                            </p>
                          )}
                        </div>
                      )}
                    {/* maxCostAmount sub-field */}
                    {key === "maxCostLimit" &&
                      String(formData.config[key]) === "true" && (
                        <div className="mt-3">
                          <p className="text-[10px] text-[#555] font-black uppercase tracking-widest mb-1.5 flex items-center">
                            Max Cost Amount
                            <span className="text-red-500 ml-1">*</span>
                            <div className="relative inline-flex group/info ml-1">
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
                          </p>
                          <Input
                            type="number"
                            placeholder="Enter max cost amount"
                            value={formData.config["maxCostAmount"] || ""}
                            onChange={(e) =>
                              updateField("maxCostAmount", sanitizeNumber(e.target.value))
                            }
                            onWheel={(e) => {
                              e.preventDefault();
                              (e.target as HTMLElement).blur();
                            }}
                            className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[40px] ${errors["maxCostAmount"] ? "border-red-500/50" : ""}`}
                          />
                          {errors["maxCostAmount"] && (
                            <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">
                              {errors["maxCostAmount"]}
                            </p>
                          )}
                        </div>
                      )}
                  </div>
                );
              }

              return (
                <div key={key}>
                  {(key === "startAt" || key === "scheduledTime") ? (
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
                              const datePart = prev.includes("T") ? prev.split("T")[0] : "";
                              const minPart = prev.includes("T") ? (prev.split("T")[1]?.split(":")[1] || "00") : "00";
                              if (datePart) updateField(key, `${datePart}T${hour}:${minPart}`);
                            }}
                            className="bg-[#1a1b21]/80 w-full h-[40px] rounded-xl px-2 text-sm text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 appearance-none cursor-pointer"
                          >
                            <option value="" disabled className="bg-[#1a1b21]">HH</option>
                            {Array.from({ length: 24 }, (_, i) => {
                              const v = String(i).padStart(2, "0");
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
                              const datePart = prev.includes("T") ? prev.split("T")[0] : "";
                              const hourPart = prev.includes("T") ? (prev.split("T")[1]?.split(":")[0] || "00") : "00";
                              if (datePart) updateField(key, `${datePart}T${hourPart}:${min}`);
                            }}
                            className="bg-[#1a1b21]/80 w-full h-[40px] rounded-xl px-2 text-sm text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#B2A4FF]/50 appearance-none cursor-pointer"
                          >
                            <option value="" disabled className="bg-[#1a1b21]">MM</option>
                            {Array.from({ length: 60 }, (_, i) => {
                              const v = String(i).padStart(2, "0");
                              return <option key={v} value={v} className="bg-[#1a1b21]">{v}</option>;
                            })}
                          </select>
                        </div>
                      </div>
                      {errors[key] && (
                        <p className="text-red-500 text-[9px] mt-1 font-bold uppercase tracking-tighter">{errors[key]}</p>
                      )}
                    </>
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
                        type="text"
                        required={true}
                        aria-invalid={Boolean(errors[key])}
                        placeholder={meta.label || key}
                        value={formData.config[key] || ""}
                        onChange={(e) => {
                          const cleanValue = sanitizeNumber(e.target.value);
                          updateField(key, cleanValue);
                        }}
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
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <p className="text-[10px] text-[#555] font-black uppercase tracking-widest">
                    Thresholds <span className="text-red-500 ml-1">*</span>
                  </p>
                  <span className="text-[#B2A4FF] text-[10px] font-black opacity-60">
                    ({formData.thresholds.length}/5)
                  </span>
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
                    title="Add Condition"
                  >
                    <Plus size={16} strokeWidth={4} />
                  </button>
                )}
              </div>

              {formData.thresholds.length === 0 ? (
                <div className={`text-[10px] font-black uppercase tracking-widest border border-dashed rounded-xl p-6 text-center transition-all ${errors["thresholds"] ? "border-red-500/40 text-red-400" : "border-white/5 text-[#555]"}`}>
                  No thresholds added
                  {errors["thresholds"] && (
                    <p className="text-red-400 mt-2">{errors["thresholds"]}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {formData.thresholds.map((threshold, index) => (
                    <div
                      key={index}
                      className="group/item relative bg-white/[0.02] rounded-xl p-4 border border-white/5 hover:border-white/10 transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[9px] text-[#B2A4FF] font-black uppercase tracking-widest">
                          Condition #{index + 1}
                        </span>
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => removeThreshold(index)}
                            className="p-1 hover:bg-red-500/10 rounded-lg text-red-500/50 hover:text-red-500 transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1.5">
                            Target Price <span className="text-red-500">*</span>
                          </p>
                          <Input
                            type="text"
                            placeholder="0.0000"
                            value={threshold.priceThreshold}
                            onChange={(e) =>
                              updateThreshold(index, "priceThreshold", e.target.value)
                            }
                            className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[38px] ${errors[`threshold_price_${index}`] ? "border-red-500/50" : ""}`}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-[9px] text-[#555] font-black uppercase tracking-widest mb-1.5">
                            Trade Vol <span className="text-red-500">*</span>
                          </p>
                          <Input
                            type="text"
                            placeholder="0.00"
                            value={threshold.tradeValue}
                            onChange={(e) =>
                              updateThreshold(index, "tradeValue", e.target.value)
                            }
                            className={`bg-[#1a1b21]/80 border-white/10 rounded-xl focus:ring-[#B2A4FF]/50 text-[13px] h-[38px] ${errors[`threshold_value_${index}`] ? "border-red-500/50" : ""}`}
                          />
                        </div>
                      </div>
                      {(errors[`threshold_price_${index}`] || errors[`threshold_value_${index}`]) && (
                        <p className="text-red-500 text-[9px] mt-2 font-bold uppercase tracking-tighter">
                          {errors[`threshold_price_${index}`] || errors[`threshold_value_${index}`]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <Button
            type="submit"
            variant="premium"
            disabled={
              saveLoading ||
              Object.keys(errors).length > 0 ||
              Object.keys(getRequiredErrors()).length > 0
            }
            className="w-full h-[48px]"
          >
            {saveLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              "Deploy Intent"
            )}
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default BotCard;