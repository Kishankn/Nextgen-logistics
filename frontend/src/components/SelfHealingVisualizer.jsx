import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, ShieldAlert, Cpu, Sparkles, Clock, DollarSign, Trees } from 'lucide-react';

export default function SelfHealingVisualizer({ 
  simulationState, 
  onSimulateDisaster, 
  onSimulateHealing, 
  onResetSimulation, 
  simulationLogs = [], 
  healedMetrics = null 
}) {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    { label: 'System Alert', desc: 'Telemetry reports mechanical drivetrain failure on Truck TX-901-A (T-102).' },
    { label: 'Re-routing Scan', desc: 'AI agent scans the marketplace for idle vehicles with compatible weight limit.' },
    { label: 'Capacity Match', desc: 'Electric Cruiser T-205 selected at Utah border. Space available: 35 tons.' },
    { label: 'Database Update', desc: 'Consignment S-401 reassigned. Coordinates locked. Dispatch updated.' },
    { label: 'Customer Notified', desc: 'Sent automated Slack/Email alert detailing updated delivery ETA.' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Simulation Controls Column */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel p-5 rounded-xl border border-cyber-border relative overflow-hidden">
          <div className="scanner-line"></div>
          <div className="hud-corner hud-corner-tl"></div>
          <div className="hud-corner hud-corner-tr"></div>
          <div className="hud-corner hud-corner-bl"></div>
          <div className="hud-corner hud-corner-br"></div>

          <h3 className="font-orbitron font-black text-sm tracking-widest text-white mb-4 flex items-center gap-2">
            <Cpu className="text-cyber-blue h-4 w-4 animate-spin" />
            DISASTER CONTROL PANEL
          </h3>

          <p className="text-xs text-gray-400 font-mono leading-relaxed mb-6">
            Force a grid disruption in real-time. Witness the NextGen Self-Healing decision model detect the fault, reallocate capacity, and restore balance.
          </p>

          <div className="flex flex-col gap-4">
            {simulationState === 'normal' && (
              <button
                onClick={onSimulateDisaster}
                className="w-full py-4 px-6 border-2 border-dashed border-cyber-pink hover:border-cyber-pink bg-cyber-pink/5 hover:bg-cyber-pink/15 text-cyber-pink font-orbitron font-bold text-sm rounded-lg transition-all duration-300 shadow-[0_0_10px_rgba(255,0,85,0.1)] hover:shadow-cyber-pink tracking-widest flex items-center justify-center gap-2 animate-pulse"
              >
                <AlertTriangle className="h-5 w-5" />
                SIMULATE DISASTER
              </button>
            )}

            {simulationState === 'disaster' && (
              <button
                onClick={onSimulateHealing}
                className="w-full py-4 px-6 border border-cyber-green bg-cyber-green/10 hover:bg-cyber-green/20 text-cyber-green font-orbitron font-bold text-sm rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(0,255,102,0.2)] hover:shadow-cyber-green tracking-widest flex items-center justify-center gap-2"
              >
                <Sparkles className="h-5 w-5 animate-bounce" />
                ENGAGE AI HEALING
              </button>
            )}

            {simulationState === 'healed' && (
              <button
                onClick={onResetSimulation}
                className="w-full py-3 px-6 border border-cyber-blue bg-cyber-blue/10 hover:bg-cyber-blue/20 text-cyber-blue font-orbitron font-bold text-xs rounded-lg transition-all duration-300 tracking-widest flex items-center justify-center gap-2"
              >
                RESET SYSTEM STATE
              </button>
            )}
          </div>

          <div className="mt-6 border-t border-cyber-border pt-4">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-gray-500">CURRENT NETWORK STATUS:</span>
              {simulationState === 'normal' && <span className="text-cyber-green font-bold glow-text-green">NOMINAL</span>}
              {simulationState === 'disaster' && <span className="text-cyber-pink font-bold glow-text-pink animate-pulse">DISRUPTED</span>}
              {simulationState === 'healed' && <span className="text-cyber-blue font-bold glow-text-blue">RESTORED (HEALED)</span>}
            </div>
          </div>
        </div>

        {/* Live Diagnostics Log Panel */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border max-h-72 overflow-y-auto font-mono text-[10px]">
          <h4 className="font-orbitron font-bold text-white mb-3 tracking-widest text-xs border-b border-cyber-border pb-1">
            CORE AGENT TELEMETRY LOG
          </h4>
          <div className="space-y-2">
            {simulationLogs.length === 0 ? (
              <p className="text-gray-500 italic">No events recorded. Engage disaster simulator to populate telemetry feeds.</p>
            ) : (
              simulationLogs.map((log, index) => (
                <div key={index} className={`p-2 rounded border ${
                  log.type === 'critical' ? 'bg-cyber-pink/5 border-cyber-pink/20 text-cyber-pink' :
                  log.type === 'success' ? 'bg-cyber-green/5 border-cyber-green/20 text-cyber-green' :
                  'bg-white/5 border-white/5 text-gray-300'
                }`}>
                  <span className="text-gray-500">[{log.time}]</span> {log.message}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Rerouting Timeline & Analytics Columns */}
      <div className="lg:col-span-2 space-y-6">
        {/* Dynamic Route Re-routing Schematic */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border relative">
          <h3 className="font-orbitron font-bold text-xs tracking-widest text-white mb-4">
            HEALING ACTION SCHEMATIC
          </h3>
          
          <div className="h-44 border border-white/5 bg-black/40 rounded-lg flex items-center justify-center relative overflow-hidden p-4">
            <div className="absolute inset-0 grid-bg-overlay opacity-30"></div>
            
            {simulationState === 'normal' && (
              <div className="flex flex-col items-center gap-2 text-center z-10">
                <div className="h-3 w-3 bg-cyber-green rounded-full animate-ping"></div>
                <p className="text-xs font-mono text-gray-400">Cargo S-401 traversing SF → NY route nominal on T-102</p>
                <div className="flex items-center gap-6 mt-4 font-mono text-xs">
                  <div className="px-3 py-1 bg-white/5 rounded border border-white/5">SF HUB</div>
                  <div className="h-[2px] w-24 bg-cyber-green relative">
                    <span className="absolute top-1/2 left-1/2 h-3.5 w-6 -translate-x-1/2 -translate-y-1/2 bg-cyber-green text-[8px] text-black font-bold flex items-center justify-center rounded">T-102</span>
                  </div>
                  <div className="px-3 py-1 bg-white/5 rounded border border-white/5">NY HUB</div>
                </div>
              </div>
            )}

            {simulationState === 'disaster' && (
              <div className="flex flex-col items-center gap-2 text-center z-10">
                <div className="h-10 w-10 flex items-center justify-center rounded-full border border-cyber-pink bg-cyber-pink/10 animate-bounce">
                  <AlertTriangle className="h-6 w-6 text-cyber-pink" />
                </div>
                <p className="text-xs font-mono text-cyber-pink">CRITICAL BLOCKAGE DETECTED AT HIGHWAY 50</p>
                <div className="flex items-center gap-6 mt-4 font-mono text-xs">
                  <div className="px-3 py-1 bg-white/5 rounded border border-white/5">SF HUB</div>
                  <div className="h-[2px] w-24 bg-red-600 relative">
                    <span className="absolute top-1/2 left-1/2 h-3.5 w-6 -translate-x-1/2 -translate-y-1/2 bg-cyber-pink text-[8px] text-white font-bold flex items-center justify-center rounded animate-ping">FAIL</span>
                  </div>
                  <div className="px-3 py-1 bg-white/5 rounded border border-white/5">NY HUB</div>
                </div>
              </div>
            )}

            {simulationState === 'healed' && (
              <div className="flex flex-col items-center gap-2 text-center z-10 w-full">
                <div className="flex items-center gap-2 text-cyber-green text-xs font-mono mb-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>AI DIVERTIED SHIPMENT VIA NORTH ROUTE ON ELECTRIC RIG T-205</span>
                </div>
                
                {/* Visual Bypass diagram */}
                <div className="flex items-center justify-between w-full max-w-md font-mono text-xs relative mt-4">
                  <div className="px-2 py-1 bg-white/5 border border-white/5 rounded">SF</div>
                  
                  {/* Before path (failed) */}
                  <div className="flex flex-col items-center relative">
                    <div className="h-[2px] w-28 bg-red-600/30 relative">
                      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-600 text-[8px] text-white px-1 font-bold rounded">T-102 FAILS</span>
                    </div>
                  </div>

                  {/* Active bypass path (healed) */}
                  <div className="absolute top-[-25px] left-8 right-8 h-10 border-t border-x border-dashed border-cyber-blue rounded-t-lg flex items-center justify-center">
                    <span className="bg-cyber-blue text-black text-[7px] font-orbitron font-bold px-1.5 py-0.5 rounded shadow-[0_0_8px_#00E5FF] -translate-y-[10px]">T-205 (EV BYPASS)</span>
                  </div>

                  <div className="px-2 py-1 bg-white/5 border border-white/5 rounded">NY</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Healing Performance Scorecard */}
        {simulationState === 'healed' && healedMetrics && (
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-panel p-4 rounded-xl border border-cyber-blue/20 bg-cyber-blue/5 text-center relative">
              <Clock className="text-cyber-blue h-6 w-6 mx-auto mb-2" />
              <p className="text-[10px] text-gray-500 font-mono uppercase">ETA DELAY SAVED</p>
              <h4 className="font-orbitron font-bold text-white text-lg mt-1 glow-text-blue">
                +{healedMetrics.delaySavedMinutes} MINS
              </h4>
              <span className="text-[9px] text-gray-400 font-mono block mt-1">(3.7 Hours)</span>
            </div>

            <div className="glass-panel p-4 rounded-xl border border-cyber-purple/20 bg-cyber-purple/5 text-center relative">
              <DollarSign className="text-cyber-purple h-6 w-6 mx-auto mb-2" />
              <p className="text-[10px] text-gray-500 font-mono uppercase">EXPENSE SAVED</p>
              <h4 className="font-orbitron font-bold text-white text-lg mt-1 glow-text-purple">
                ${healedMetrics.costSavedDollars}
              </h4>
              <span className="text-[9px] text-gray-400 font-mono block mt-1">(Tow fees avoided)</span>
            </div>

            <div className="glass-panel p-4 rounded-xl border border-cyber-green/20 bg-cyber-green/5 text-center relative">
              <Trees className="text-cyber-green h-6 w-6 mx-auto mb-2" />
              <p className="text-[10px] text-gray-500 font-mono uppercase">CARBON CREDITS</p>
              <h4 className="font-orbitron font-bold text-white text-lg mt-1 glow-text-green">
                {healedMetrics.carbonSavedKg} KG CO₂
              </h4>
              <span className="text-[9px] text-gray-400 font-mono block mt-1">(~{Math.ceil(healedMetrics.carbonSavedKg / 22)} trees saved)</span>
            </div>
          </div>
        )}

        {/* Step-by-Step AI Repair Log */}
        {simulationState === 'healed' && (
          <div className="glass-panel p-5 rounded-xl border border-cyber-border">
            <h4 className="font-orbitron font-bold text-xs tracking-widest text-white mb-4">
              AI SELF-REPAIR STATE STEPS
            </h4>
            <div className="relative border-l border-cyber-border ml-2 space-y-5 font-mono text-xs pl-6">
              {steps.map((step, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[30px] top-0 h-4 w-4 rounded-full border border-cyber-blue bg-black flex items-center justify-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyber-blue"></span>
                  </span>
                  <h5 className="font-orbitron font-bold text-white text-[11px]">{step.label}</h5>
                  <p className="text-gray-400 text-[10px] mt-0.5">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
