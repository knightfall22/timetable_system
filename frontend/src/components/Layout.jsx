import React from 'react';

const Layout = ({ activeTab, setActiveTab, children }) => {
  const resources = ['Dashboard', 'Lecturers', 'Courses', 'Rooms', 'Timeslots', 'Timetables'];

  return (
    <div className="flex h-screen bg-white text-black font-mono">
      {/* Sidebar - Added print:hidden */}
      <aside className="w-64 border-r-2 border-black p-6 print:hidden">
        <h1 className="text-xl font-bold mb-10">TIMETABLE.SYS</h1>
        <nav>
          {resources.map((item) => (
            <button
              key={item}
              onClick={() => setActiveTab(item)}
              className={`block w-full text-left py-2 px-4 mb-2 border ${
                activeTab === item ? 'bg-black text-white' : 'hover:bg-gray-100 border-transparent'
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content - Removed padding and scrollbars for print so the PDF doesn't cut off */}
      <main className="flex-1 p-10 overflow-y-auto print:p-0 print:overflow-visible">
        {children}
      </main>
    </div>
  );
};

export default Layout;