import React, { useState, useEffect } from 'react';
import { DashboardProvider } from './context/DashboardContext';
import ISSMap from './components/ISSMap';
import NewsSection from './components/NewsSection';
import Charts from './components/Charts';
import Chatbot from './components/Chatbot';
import { Moon, Sun, Rocket } from 'lucide-react';

function AppContent() {
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('theme');
    if (savedMode) return savedMode === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Rocket size={24} className="animate-pulse" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
              Space Dashboard
            </h1>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-muted transition-colors flex items-center justify-center border border-border"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Left Column: ISS Tracker & Charts */}
          <div className="lg:col-span-2 flex flex-col gap-6 lg:gap-8">
            <section aria-label="ISS Tracker">
              <ISSMap />
            </section>
            
            <section aria-label="Data Visualizations">
              <Charts />
            </section>
          </div>

          {/* Right Column: News Feed */}
          <div className="lg:col-span-1 h-full">
            <section aria-label="News Dashboard" className="h-full">
              <NewsSection />
            </section>
          </div>
          
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/20 py-6 text-center text-sm text-muted-foreground">
        <div className="container mx-auto px-4">
          <p>© {new Date().getFullYear()} Space Dashboard. Created with React & Tailwind CSS.</p>
        </div>
      </footer>

      {/* Floating Chatbot */}
      <Chatbot />
    </div>
  );
}

function App() {
  return (
    <DashboardProvider>
      <AppContent />
    </DashboardProvider>
  );
}

export default App;
