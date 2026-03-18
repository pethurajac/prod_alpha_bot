// import { Button } from "../ui/button";
// import { Input } from "../ui/input";
// import Popup from "../ui/Popup";

// interface Props {
//   isOpen: boolean;
//   onClose: () => void;
//   formData: any;
//   setFormData: (value: any) => void;
//   errors: Record<string, string>;
//   onSubmit: (e: React.FormEvent) => void;
//   selectedBot: any;
// }

// export default function StrategicBotPopup({
//   isOpen,
//   onClose,
//   formData,
//   setFormData,
//   errors,
//   onSubmit,
//   selectedBot,
// }: Props) {
//   return (
//     <Popup
//       isOpen={isOpen}
//       onClose={onClose}
//       title={`Edit - ${selectedBot?.strategy ?? "Bot"}`}
//     >
//       <form
//         onSubmit={onSubmit}
//         className="space-y-5 mt-4 h-[430px] overflow-auto pr-1 text-gray-200"
//       >
//         {/* Exchange */}
//         <div>
//           <p className="mb-2 text-[18px]">Exchange</p>
//           <select
//             value={formData.exchange}
//             onChange={(e) =>
//               setFormData({ ...formData, exchange: e.target.value })
//             }
//             className="bg-[#2B3139] rounded px-3 py-2 h-[48px] w-full"
//           >
//             {/* <option value="binance">Binance</option> */}
//           </select>
//         </div>

//         {/* Pair */}
//         <div>
//           <p className="mb-2 text-[18px]">Pair</p>
//           <Input
//             type="text"
//             value={formData.pair}
//             onChange={(e) => setFormData({ ...formData, pair: e.target.value })}
//           />
//           {errors.pair && <p className="text-red-400 text-xs">{errors.pair}</p>}
//         </div>

//         {/* Strategy */}
//         <div>
//           <p className="mb-2 text-[18px]">Strategy</p>
//           <Input
//             type="text"
//             value={formData.strategy}
//             onChange={(e) =>
//               setFormData({ ...formData, strategy: e.target.value })
//             }
//           />
//           {errors.strategy && (
//             <p className="text-red-400 text-xs">{errors.strategy}</p>
//           )}
//         </div>

//         {/* Order Type */}
//         <div>
//           <p className="mb-2 text-[18px]">Order Type</p>
//           <select
//             value={formData.config.orderType}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 config: { ...formData.config, orderType: e.target.value },
//               })
//             }
//             className="bg-[#2B3139] px-3 py-2 rounded h-[48px] w-full"
//           >
//             <option value="">Select Type</option>
//             <option value="limit">Limit</option>
//             <option value="market">Market</option>
//           </select>
//           {errors.orderType && (
//             <p className="text-red-400 text-xs">{errors.orderType}</p>
//           )}
//         </div>

//         {/* Target Price */}
//         <div>
//           <p className="mb-2 text-[18px]">Target Price</p>
//           <Input
//             type="number"
//             value={formData.config.targetPrice}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 config: { ...formData.config, targetPrice: e.target.value },
//               })
//             }
//           />
//           {errors.targetPrice && (
//             <p className="text-red-400 text-xs">{errors.targetPrice}</p>
//           )}
//         </div>

//         {/* Money Limit */}
//         <div>
//           <p className="mb-2 text-[18px]">Money Limit</p>
//           <Input
//             type="number"
//             value={formData.config.moneyLimit}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 config: { ...formData.config, moneyLimit: e.target.value },
//               })
//             }
//           />
//           {errors.moneyLimit && (
//             <p className="text-red-400 text-xs">{errors.moneyLimit}</p>
//           )}
//         </div>

//         {/* Total Minutes */}
//         <div>
//           <p className="mb-2 text-[18px]">Total Minutes</p>
//           <Input
//             type="number"
//             value={formData.config.totalMinutes}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 config: { ...formData.config, totalMinutes: e.target.value },
//               })
//             }
//           />
//           {errors.totalMinutes && (
//             <p className="text-red-400 text-xs">{errors.totalMinutes}</p>
//           )}
//         </div>

//         {/* Amount Min - Max */}
//         <div>
//           <p className="mb-2 text-[18px]">Amount</p>
//           <div className="flex gap-4">
//             <Input
//               type="number"
//               placeholder="Min"
//               value={formData.config.amountMin}
//               onChange={(e) =>
//                 setFormData({
//                   ...formData,
//                   config: { ...formData.config, amountMin: e.target.value },
//                 })
//               }
//             />
//             <Input
//               type="number"
//               placeholder="Max"
//               value={formData.config.amountMax}
//               onChange={(e) =>
//                 setFormData({
//                   ...formData,
//                   config: { ...formData.config, amountMax: e.target.value },
//                 })
//               }
//             />
//           </div>
//           {errors.amount && (
//             <p className="text-red-400 text-xs">{errors.amount}</p>
//           )}
//         </div>

//         {/* Submit */}
//         <div className="flex justify-center pt-2">
//           <Button type="submit" className="px-8 bg-indigo-600 hover:bg-indigo-700">
//             SAVE
//           </Button>
//         </div>
//       </form>
//     </Popup>
//   );
// }
