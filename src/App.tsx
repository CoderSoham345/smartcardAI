import React, { useState } from 'react';
import { ActiveTab } from './types';
import { Navbar } from './components/Navbar';
import { PlanningPortal } from './components/PlanningPortal';
import { SmartCardApp } from './components/SmartCardApp';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('planning');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-300 ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <main>
        {activeTab === 'planning' ? (
          <PlanningPortal darkMode={darkMode} />
        ) : (
          <SmartCardApp darkMode={darkMode} setDarkMode={setDarkMode} />
        )}
      </main>
    </div>
  );
}
