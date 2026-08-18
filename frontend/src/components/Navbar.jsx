import React from 'react';
import { Terminal, Shield, BarChart2, Globe, ShoppingCart, Database, LogOut, Cpu } from 'lucide-react';

export default function Navbar({ activeTab, onTabChange, user, onLogout, systemStatus }) {
  const tabs = [
    { id: 'dashboard', label: 'DASHBOARD', icon: BarChart2 },
    { id: 'digital-twin', label: 'DIGITAL TWIN 3D', icon: Globe },
    { id: 'self-healing', label: 'SELF-HEALING HUD', icon: Shield },
    { id: 'marketplace', label: 'MARKETPLACE', icon: ShoppingCart },
    { id: 'crud', label: 'CRUD CONSOLE', icon: Database }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-cyber-border bg-[#06060c]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Futuristic Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-cyber-blue bg-cyber-blue/10 shadow-cyber-blue pulse-glow">
            <Cpu className="h-6 w-6 text-cyber-blue" />
          </div>
          <div>
            <h1 className="font-orbitron text-lg font-black tracking-widest text-white glow-text-blue">
              NEXTGEN <span className="text-cyber-purple font-light">LOGISTICS X 4.0</span>
            </h1>
            <p className="text-[9px] tracking-wider text-cyber-blue/60 font-semibold uppercase">
              AI-Powered Self-Healing Twin Network
            </p>
          </div>
        </div>

        {/* Tab Links */}
        <nav className="hidden md:flex items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative px-4 py-2 text-xs font-orbitron font-semibold tracking-wider transition-all duration-300 flex items-center gap-2 rounded-md ${
                  isActive
                    ? 'text-cyber-blue border border-cyber-blue bg-cyber-blue/10 shadow-cyber-blue'
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-cyber-blue' : 'text-gray-400'}`} />
                {tab.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 h-[2px] w-6 -translate-x-1/2 bg-cyber-blue shadow-[0_0_8px_#00E5FF]"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Stats & Session Panel */}
        <div className="flex items-center gap-4">
          {/* Status Indicator */}
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-cyber-green/20 bg-cyber-green/5 px-3 py-1 text-[10px] font-orbitron font-bold text-cyber-green">
            <span className="h-2 w-2 rounded-full bg-cyber-green shadow-[0_0_6px_#00FF66] animate-pulse"></span>
            {systemStatus || 'AI CORE: ACTIVE'}
          </div>

          {user ? (
            <div className="flex items-center gap-3 border-l border-white/10 pl-4">
              <div className="text-right">
                <p className="text-xs font-semibold text-white">{user.username}</p>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyber-purple">
                  {user.role}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-red-500/20 bg-red-500/5 text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-white/10 pl-4">
              <span className="text-xs font-semibold text-gray-400 font-orbitron">SECURE CORE</span>
            </div>
          )}
        </div>
      </div>
      {/* Mobiles Tab View */}
      <div className="md:hidden flex items-center justify-around border-t border-cyber-border py-2 px-1 bg-[#06060c]/90">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`p-2 flex flex-col items-center gap-1 rounded-md transition ${
                isActive ? 'text-cyber-blue' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[8px] font-orbitron font-semibold tracking-tighter">{tab.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
