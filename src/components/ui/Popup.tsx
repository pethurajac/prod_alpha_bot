
const Popup = ({ isOpen, onClose, title, children }:any) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md z-50">
      <div className="bg-[#0F131C] rounded-xl w-[400px] p-5 animate-scaleIn shadow-lg">

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-400">
            ✖
          </button>
        </div>

        {/* Body */}
        <div>{children}</div>

        {/* Footer */}
        {/* <div className="flex justify-end mt-5 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300"
          >
            Cancel
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">
            OK
          </button>
        </div> */}

      </div>
    </div>
  );
};

export default Popup;
