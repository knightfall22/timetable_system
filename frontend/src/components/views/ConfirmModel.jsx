import React from 'react';

const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Are you sure?", 
  message = "This action cannot be undone.",
  itemName = "" 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center p-4 z-[60]">
      {/* Modal Box */}
      <div className="bg-white border-4 border-black p-6 w-full max-w-sm shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Warning Header */}
        <div className="flex items-center space-x-3 mb-4 border-b-2 border-black pb-2">
          {/* A brutalist warning icon using CSS shapes */}
          <div className="w-8 h-8 bg-red-500 border-2 border-black flex items-center justify-center text-white font-bold text-xl">
            !
          </div>
          <h3 className="text-2xl font-bold uppercase tracking-tight text-red-600">
            {title}
          </h3>
        </div>
        
        {/* Message */}
        <p className="font-medium text-gray-800 mb-2">{message}</p>
        
        {/* Item Name (Optional) - Highlighted to show exactly what is being deleted */}
        {itemName && (
          <div className="bg-gray-100 border-2 border-black p-2 font-mono text-sm mb-6 line-clamp-2">
            Target: <span className="font-bold text-black">{itemName}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-4 pt-2">
          <button 
            onClick={onClose}
            className="flex-1 border-2 border-black px-4 py-2 font-bold uppercase hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 bg-red-600 border-2 border-black text-white px-4 py-2 font-bold uppercase hover:bg-red-700 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;