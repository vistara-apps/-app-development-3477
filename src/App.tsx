import React, { useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { LoginForm } from './components/Auth/LoginForm';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './components/Dashboard/Dashboard';
import { ClassList } from './components/Classes/ClassList';
import { AssignmentList } from './components/Assignments/AssignmentList';
import { MessageCenter } from './components/Messages/MessageCenter';
import { FormManager } from './components/Forms/FormManager';
import { AttendanceTracker } from './components/Attendance/AttendanceTracker';

function AppContent() {
  const { state } = useApp();
  const { currentUser, currentView } = state;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!currentUser) {
    return <LoginForm />;
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'classes':
        return <ClassList />;
      case 'assignments':
        return <AssignmentList />;
      case 'messages':
        return <MessageCenter />;
      case 'forms':
        return <FormManager />;
      case 'attendance':
        return <AttendanceTracker />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <Header onMenuClick={() => setSidebarOpen(true)} />
      
      <div className="flex">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
        />
        
        <main className="flex-1 lg:ml-64 p-4 sm:p-6">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {renderCurrentView()}
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;