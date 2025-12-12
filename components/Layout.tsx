import React, { ReactNode } from 'react';

export type TabType = 'overview' | 'deep_dive' | 'impact' | 'captaincy' | 'players';

interface LayoutProps {
  children: ReactNode;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const tabs: TabType[] = ['overview', 'deep_dive', 'impact', 'captaincy', 'players'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50 backdrop-blur-md bg-opacity-95 border-b border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center p-4 pb-2">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-900/50">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
                  </svg>
              </div>
              <span className="text-lg font-bold tracking-tight">CricketAnalytics<span className="text-blue-400">Agent</span></span>
            </div>
            <div className="flex items-center gap-4 text-sm">
               <span className="hidden md:inline-block text-slate-400">IPL Final 2025</span>
               <div className="h-4 w-px bg-slate-700 hidden md:block"></div>
               <span className="bg-green-500/10 text-green-400 px-2 py-0.5 rounded border border-green-500/20 text-xs font-mono">LIVE CONNECTED</span>
            </div>
          </div>
          
          {/* Main Navigation Tabs */}
          <div className="px-4 pb-3 flex space-x-2 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => onTabChange(tab)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-300 ease-in-out whitespace-nowrap
                  ${activeTab === tab
                    ? 'bg-slate-950 text-white border border-slate-700 shadow-inner hover:bg-black hover:border-slate-600'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-transparent hover:border-slate-700/50'
                  }
                `}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
};