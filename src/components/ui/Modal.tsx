"use client";

import React from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  maxWidth?: string;
  children: React.ReactNode;
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-2xl",
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        className={`relative bg-[#1a1b21] backdrop-blur-xl text-white w-full ${maxWidth} max-h-[90vh] overflow-hidden rounded-[32px] border border-white/5 shadow-3xl flex flex-col`}
      >
        {(title || description) && (
          <div className="p-8 border-b border-white/5 bg-white/[0.02]">
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                {title && (
                  <h2 className="text-xl font-black uppercase tracking-tight text-white leading-none">
                    {title}
                  </h2>
                )}
                {description && (
                  <p className="text-xs font-bold text-white/40 uppercase tracking-widest pt-1">
                    {description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/5 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all active:scale-95"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}

// "use client";

// import React from "react";

// interface ModalProps {
//   open: boolean;
//   onClose: () => void;
//  title?: React.ReactNode;
// description?: React.ReactNode;
//   maxWidth?: string;
//   children: React.ReactNode;
// }

// export default function Modal({
//   open,
//   onClose,
//   title,
//   description,
//   children,
//   maxWidth = "max-w-2xl",
// }: ModalProps) {
//   if (!open) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center">
//       {/* Backdrop */}
//       <div
//         className="absolute inset-0 bg-black/50"
//         onClick={onClose}
//       />

//       {/* Modal */}
//       <div className={`relative bg-[#1F2128] text-white w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-lg p-6 shadow-xl`}>
//         {/* Header */}
//         {title && (
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-lg font-semibold">{title}</h2>
//             <button
//               onClick={onClose}
//               className="text-gray-400 hover:text-white"
//             >
//               ✕
//             </button>
//           </div>
//         )}
//          {description && (
//           <p className="text-sm text-muted-foreground mt-1">
//             {description}
//           </p>
//         )}

//         {/* Body */}
//         {children}
//       </div>
//     </div>
//   );
// }
