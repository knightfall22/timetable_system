import React from 'react';

const AddResourceModal = ({ isOpen, onClose, resource }) => {
  if (!isOpen) return null;

  return (
    // Backdrop
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      
      {/* Modal Container */}
      <div className="bg-white border-4 border-black w-full max-w-md shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b-4 border-black p-4 bg-gray-100">
          <h3 className="text-xl font-bold uppercase tracking-wide">
            Add New {resource.slice(0, -1)} {/* Removes the 's', e.g., Lecturers -> Lecturer */}
          </h3>
          <button 
            onClick={onClose}
            className="text-black font-bold hover:text-red-600 transition-colors px-2 text-xl"
          >
            ✕
          </button>
        </div>

        {/* Body (Stubbed Form) */}
        <div className="p-6 overflow-y-auto">
          <p className="text-gray-500 italic mb-6">
            Form fields for {resource} will go here...
          </p>

          <form className="space-y-4 flex flex-col" onSubmit={(e) => e.preventDefault()}>
            {/* Example of what a generic input looks like in this aesthetic */}
            <div className="flex flex-col space-y-1">
              <label className="font-bold uppercase text-sm">Placeholder Name</label>
              <input 
                type="text" 
                className="border-2 border-black p-2 focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="Enter value..."
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="border-t-4 border-black p-4 flex justify-end space-x-4 bg-gray-100">
          <button 
            onClick={onClose}
            className="border-2 border-black px-4 py-2 font-bold uppercase hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button 
            className="bg-black text-white border-2 border-black px-6 py-2 font-bold uppercase hover:bg-gray-800 transition-colors"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddResourceModal;