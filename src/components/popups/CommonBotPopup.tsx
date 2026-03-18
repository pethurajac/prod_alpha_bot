// src/components/popups/CommonBotPopup.tsx
import { firstCapital } from "../../utils/firstCapital";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";

export default function CommonBotPopup({
  isOpen,
  onClose,
  popupMeta,
  formData,
  setFormData,
  errors,
  onSubmit,
}: any) {
  if (!popupMeta) return null;

  const fields = popupMeta.fields;

  const handleChange = (key: string, val: any) => {
    setFormData((prev: any) => {
      let newConfig = { ...prev.config, [key]: val };

      // 🔥 Auto-remove fixedPrice when priceModel is not fixed
      if (key === "priceModel" && val !== "fixed") {
        delete newConfig.fixedPrice;
      }

      return { ...prev, config: newConfig };
    });
  };

  const pairedFields: string[] = [];
  fields.forEach((f: string) => {
    if (f.endsWith("Min")) {
      const base = f.replace("Min", "");
      const maxKey = `${base}Max`;
      if (fields.includes(maxKey)) pairedFields.push(base);
    }
  });

  const singleFields = fields.filter(
    (f: string) =>
      !f.endsWith("Min") &&
      !f.endsWith("Max") &&
      !pairedFields.includes(f.replace(/Min|Max/, ""))
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#111319] text-white max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{popupMeta.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 mb-2">
          <Input disabled value={formData.exchange} />
          <Input disabled value={formData.pair} />
          <Input disabled value={formData.strategy} />
        </div>

        {pairedFields.map((base) => (
          <div key={base} className="mb-2">
            <p className="text-sm capitalize mb-1">{firstCapital(base)}</p>
            <div className="flex gap-2">
              <Input
                placeholder="Min"
                value={formData.config[`${base}Min`] || ""}
                onChange={(e) => handleChange(`${base}Min`, e.target.value)}
              />
              <Input
                placeholder="Max"
                value={formData.config[`${base}Max`] || ""}
                onChange={(e) => handleChange(`${base}Max`, e.target.value)}
              />
            </div>
          </div>
        ))}

        {singleFields.map((field: string) => {
          if (field === "priceModel") {
            return (
              <div key={field} className="mb-4">
                <p className="text-sm mb-1">Price Mode</p>
                <select
                  className="bg-[#2B3139] w-full rounded px-3 py-2"
                  value={formData.config.priceModel || "current"}
                  onChange={(e) => handleChange("priceModel", e.target.value)}
                >
                  <option value="current">Current</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
            );
          }

          if (field === "fixedPrice" && formData.config.priceModel !== "fixed")
            return null;

          return (
            <div key={field} className="mb-4">
              <p className="text-sm mb-1">
                {firstCapital(field)}{" "}
                {field === "priceDiffThreshold" ? "(%)" : ""}
              </p>
              <Input
                type="text"
                value={formData.config[field] || ""}
                onChange={(e) => {
                  let value = e.target.value;

                  value = value.replace(/[^0-9.]/g, "");

                  value = value.replace(/(\..*)\./g, "$1");

                  if (value.includes(".")) {
                    const [int, dec] = value.split(".");
                    value = int + "." + dec.slice(0, 6);
                  }

                  if (value === "") {
                    handleChange(field, "");
                    return;
                  }

                  if (value.startsWith(".")) {
                    value = "0" + value;
                  }

                  handleChange(field, value);
                }}
                onKeyDown={(e) => {
                  if (["e", "E", "+", "-", "="].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
          );
        })}

        <Button onClick={onSubmit} className="w-full bg-indigo-600 mt-2">
          SAVE
        </Button>
      </DialogContent>
    </Dialog>
  );
}

// import { Button } from "../ui/button";
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
// import { Input } from "../ui/input";

// export default function CommonBotPopup({
//   isOpen,
//   onClose,
//   popupMeta,
//   formData,
//   setFormData,
//   errors,
//   onSubmit,
// }: any) {
//   if (!popupMeta) return null;

//   const fields = popupMeta.fields;

//   const handleChange = (key: string, val: any) => {
//     setFormData((prev: any) => ({
//       ...prev,
//       config: { ...prev.config, [key]: val },
//     }));
//   };

//   // Group Min/Max
//   const pairedFields: string[] = [];
//   fields.forEach((f: string) => {
//     if (f.endsWith("Min")) {
//       const base = f.replace("Min", "");
//       const maxKey = `${base}Max`;
//       if (fields.includes(maxKey)) pairedFields.push(base);
//     }
//   });

//   // Single fields (not Min/Max)
//   const singleFields = fields.filter(
//     (f: string) =>
//       !f.endsWith("Min") &&
//       !f.endsWith("Max") &&
//       !pairedFields.includes(f.replace(/Min|Max/, ""))
//   );

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="bg-[#111319] text-white max-h-[80vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle>{popupMeta.title}</DialogTitle>
//         </DialogHeader>

//         {/* Exchange, Pair, Strategy */}
//         <div className="space-y-3 mb-2">
//          <p className="text-sm capitalize mb-1">Exchange</p>
//           <Input disabled value={formData.exchange} />
//          <p className="text-sm capitalize mb-1">Pair</p>

//           <Input
//             value={formData.pair}
//             disabled
//             // onChange={(e) => setFormData((p: any) => ({ ...p, pair: e.target.value }))}
//           />
//          <p className="text-sm capitalize mb-1">Strategy</p>
//           <Input disabled value={formData.strategy} />
//         </div>

//         {/* Min / Max paired blocks */}
//         {pairedFields.map((base) => (
//           <div key={base} className="mb-2">
//             <p className="text-sm capitalize mb-1">{base}</p>
//             <div className="flex gap-2">
//               <Input
//                 placeholder="Min"
//                 value={formData.config[`${base}Min`] || ""}
//                 onChange={(e) => handleChange(`${base}Min`, e.target.value)}
//               />
//               <Input
//                 placeholder="Max"
//                 value={formData.config[`${base}Max`] || ""}
//                 onChange={(e) => handleChange(`${base}Max`, e.target.value)}
//               />
//             </div>
//           </div>
//         ))}

//         {/* Single input fields */}
//         {singleFields.map((field: any) => {
//           if (field === "priceModel") {
//             return (
//               <div key={field} className="mb-4">
//                 <p className="text-sm mb-1">Price Mode</p>
//                 <select
//                   className="bg-[#2B3139] w-full rounded px-3 py-2"
//                   value={formData.config.priceModel || "current"}
//                   onChange={(e) => handleChange("priceModel", e.target.value)}
//                 >
//                   <option value="current">Current</option>
//                   <option value="fixed">Fixed</option>
//                 </select>
//               </div>
//             );
//           }

//           if (field === "fixedPrice" && formData.config.priceModel !== "fixed")
//             return null;

//           return (
//             <div key={field} className="mb-4">
//               <p className="text-sm mb-1">{field}</p>
//               <Input
//                 type="number"
//                 value={formData.config[field] || ""}
//                 onChange={(e) => handleChange(field, e.target.value)}
//               />
//             </div>
//           );
//         })}

//         <Button
//           onClick={onSubmit}
//           className="w-full bg-indigo-600 hover:bg-indigo-700 mt-2"
//         >
//           SAVE
//         </Button>
//       </DialogContent>
//     </Dialog>
//   );
// }
