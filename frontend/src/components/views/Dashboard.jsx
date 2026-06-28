import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_lecturers: 0,
    total_courses: 0,
    total_rooms: 0,
    total_timeslots: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        } else {
          showToast("Failed to fetch system stats", "error");
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
        showToast("Network error. System Offline.", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  // Helper array to easily map out the stat cards
  const statCards = [
    { title: "Lecturers", value: stats.total_lecturers, label: "Registered Staff" },
    { title: "Courses", value: stats.total_courses, label: "Active Syllabi" },
    { title: "Rooms", value: stats.total_rooms, label: "Available Spaces" },
    { title: "Timeslots", value: stats.total_timeslots, label: "Configured Blocks" },
  ];

  return (
    <div className="relative flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-none">
          System Overview
        </h2>
        {/* System Status Indicator */}
        <div className="bg-black text-white px-4 py-2 font-mono text-sm font-bold flex items-center shadow-[4px_4px_0px_0px_rgba(150,150,150,1)]">
          <span className="w-2.5 h-2.5 bg-green-400 rounded-full mr-3 animate-pulse"></span>
          SYS.ONLINE
        </div>
      </div>

      {/* Grid of Huge Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((card, index) => (
          <div 
            key={index} 
            className="p-6 border-4 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between min-h-[180px]"
          >
            <h3 className="text-lg font-bold uppercase tracking-widest text-gray-500 border-b-2 border-black pb-2 mb-4">
              {card.title}
            </h3>
            
            <div className="flex items-end space-x-2 mt-auto">
              {isLoading ? (
                <span className="text-6xl font-black leading-none animate-pulse text-gray-300">-</span>
              ) : (
                <span className="text-6xl font-black leading-none tracking-tighter">
                  {card.value}
                </span>
              )}
            </div>
            
            <p className="font-mono text-xs font-bold uppercase text-black mt-2 pt-2 border-t border-dashed border-gray-400">
              {card.label}
            </p>
          </div>
        ))}
      </div>

      {/* Hero / Quick Action Area */}
      <div className="flex-1 border-4 border-black bg-gray-50 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 sm:p-12 flex flex-col justify-center items-center text-center relative overflow-hidden">
        {/* Decorative brutalist background element */}
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <span className="text-9xl font-black font-mono">TIMETABLE</span>
        </div>

        <h3 className="text-3xl sm:text-5xl font-black uppercase mb-4 z-10">
          Ready to Schedule.
        </h3>
        <p className="font-mono text-gray-600 max-w-2xl mb-8 z-10 text-sm sm:text-base">
          All modules are loaded. Use the sidebar to configure resources. 
          When parameters are set, navigate to Timetables to generate conflict-free matrices.
        </p>

        {/* Quick hint or instructions */}
        <div className="bg-white border-2 border-black px-6 py-4 z-10 max-w-lg w-full text-left flex items-start space-x-4">
          <span className="text-2xl font-black">!</span>
          <div>
            <h4 className="font-bold uppercase text-sm mb-1">Workflow Note</h4>
            <p className="font-mono text-xs text-gray-600">Ensure Lecturers, Rooms, Courses, and Timeslots are fully populated before creating a new Timetable to prevent routing errors.</p>
          </div>
        </div>
      </div>

      {/* --- CUSTOM TOAST NOTIFICATION --- */}
      <div 
        className={`fixed bottom-8 right-8 z-[70] p-4 border-4 border-black font-bold uppercase tracking-wide flex items-center space-x-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 ease-out transform ${
          toast.show 
            ? 'translate-y-0 opacity-100' 
            : 'translate-y-12 opacity-0 pointer-events-none'
        } ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-400 text-black'}`}
      >
        <span>{toast.message}</span>
        <button 
          onClick={() => setToast(prev => ({ ...prev, show: false }))}
          className="ml-4 border-l-2 border-black pl-3 hover:opacity-70 cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Dashboard;