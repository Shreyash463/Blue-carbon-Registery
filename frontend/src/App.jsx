import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, TreePine, Link2, Coins } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import SiteDetail from './pages/SiteDetail';
import Ledger from './pages/Ledger';
import Credits from './pages/Credits';

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-slate-900 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-16 md:w-64 bg-slate-800 border-r border-slate-700 flex flex-col items-center md:items-stretch transition-all duration-300 z-10">
          <div className="h-16 flex items-center justify-center md:justify-start md:px-4 border-b border-slate-700">
            <TreePine className="w-8 h-8 text-carbon-500" />
            <span className="hidden md:block ml-3 font-bold text-lg text-slate-100">Blue Carbon</span>
          </div>
          <nav className="flex-1 py-4 flex flex-col gap-2 px-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center px-3 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-carbon-900/50 text-carbon-400' : 'text-slate-400 hover:bg-slate-700 hover:text-slate-100'
                }`
              }
            >
              <LayoutDashboard className="w-6 h-6" />
              <span className="hidden md:block ml-3 font-medium">Dashboard</span>
            </NavLink>
            <NavLink
              to="/ledger"
              className={({ isActive }) =>
                `flex items-center px-3 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-carbon-900/50 text-carbon-400' : 'text-slate-400 hover:bg-slate-700 hover:text-slate-100'
                }`
              }
            >
              <Link2 className="w-6 h-6" />
              <span className="hidden md:block ml-3 font-medium">Ledger</span>
            </NavLink>
            <NavLink
              to="/credits"
              className={({ isActive }) =>
                `flex items-center px-3 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-carbon-900/50 text-carbon-400' : 'text-slate-400 hover:bg-slate-700 hover:text-slate-100'
                }`
              }
            >
              <Coins className="w-6 h-6" />
              <span className="hidden md:block ml-3 font-medium">Credits</span>
            </NavLink>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative">
          <header className="h-16 bg-slate-800/80 backdrop-blur-md border-b border-slate-700 flex items-center px-6 sticky top-0 z-10">
            <h1 className="text-xl font-semibold text-slate-100">Registry Portal</h1>
          </header>
          <div className="flex-1 overflow-auto p-6 scroll-smooth">
            <div className="max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/sites/:siteId" element={<SiteDetail />} />
                <Route path="/ledger" element={<Ledger />} />
                <Route path="/credits" element={<Credits />} />
              </Routes>
            </div>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
