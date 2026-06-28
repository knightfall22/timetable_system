import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/views/Dashboard';
import Lecturers from './components/views/Lecturers';
import Courses from './components/views/Courses';
import Rooms from './components/views/Rooms';
import Timeslots from './components/views/Timeslots';
import Timetables from './components/views/Timetables';
import TimetableManager from './components/views/TimetableManager';
import TimetableView from './components/views/TimetableView'; 

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedTimetable, setSelectedTimetable] = useState(null); 

  // Helper to open the manager
  const openManager = (timetable) => {
    setSelectedTimetable(timetable);
    setActiveTab('TimetableManager');
  };

  const openViewer = (timetable) => { 
    setSelectedTimetable(timetable);
    setActiveTab('TimetableView');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard': return <Dashboard />;
      case 'Lecturers': return <Lecturers />;
      case 'Courses': return <Courses />;
      case 'Rooms': return <Rooms />;
      case 'Timeslots': return <Timeslots />;
      case 'Timetables': 
        // Pass the openManager function to the Timetables view
        return <Timetables onManage={openManager} onView={openViewer} />; 
      case 'TimetableManager':
        // Render the new manager, passing the selected timetable and a way to go back
        return <TimetableManager 
                 timetable={selectedTimetable} 
                 onBack={() => setActiveTab('Timetables')} 
               />;
      case 'TimetableView': 
        return <TimetableView timetable={selectedTimetable} onBack={() => setActiveTab('Timetables')} />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;