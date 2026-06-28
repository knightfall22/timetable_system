import React, { useState, useEffect } from 'react';
import AddResourceModal from './AddResourceModal'; // <-- Import the new stub

const ResourceView = ({ resource }) => {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false); // <-- State for the modal

  useEffect(() => {
    fetch(`/api/${resource}`)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error("Error fetching:", err));
  }, [resource]);

  return (
    <div>
      <div className="flex justify-between items-end mb-8 border-b-2 border-black pb-4">
        <h2 className="text-3xl font-bold uppercase tracking-tight">
          {resource}
        </h2>
        {/* Toggle the modal on click */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors shadow-[4px_4px_0px_0px_rgba(156,163,175,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
        >
          + Add New
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.length === 0 ? (
          <p className="text-gray-500 italic">No records found.</p>
        ) : null}
        
        {data.map((item, index) => (
          <div 
            key={index} 
            className="p-6 border-2 border-black bg-white transition-all duration-200 hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-2">
              {Object.entries(item).map(([key, val]) => {
                if (key === 'id') {
                  return (
                    <div key={key} className="mb-4">
                      <span className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-wider">
                        ID: {val}
                      </span>
                    </div>
                  );
                }
                return (
                  <div key={key} className="text-sm break-words">
                    <span className="font-bold uppercase tracking-wide text-gray-500 mr-2">
                      {key.replace('_', ' ')}:
                    </span>
                    <span className="text-black font-medium text-base">
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Render the stubbed modal */}
      <AddResourceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        resource={resource} 
      />
      
    </div>
  );
};

export default ResourceView;