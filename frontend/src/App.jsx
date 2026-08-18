import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ParticleBackground from './components/ParticleBackground';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import DigitalTwin from './components/DigitalTwin';
import SelfHealingVisualizer from './components/SelfHealingVisualizer';
import Marketplace from './components/Marketplace';
import CRUDManager from './components/CRUDManager';
import AICopilot from './components/AICopilot';
import { AlertCircle, Lock, User, Key, ShieldCheck, Sparkles, Terminal, MessageSquareCode } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [copilotPending, setCopilotPending] = useState(false);
  const [systemStatus, setSystemStatus] = useState('AI CORE: ACTIVE');

  // Database State (synchronized from API)
  const [warehouses, setWarehouses] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [stats, setStats] = useState({});

  // Marketplace matches
  const [matchedTrucks, setMatchedTrucks] = useState([]);
  const [matchedWarehouses, setMatchedWarehouses] = useState([]);

  // Simulation State
  const [simulationState, setSimulationState] = useState('normal'); // 'normal' | 'disaster' | 'healed'
  const [simulationLogs, setSimulationLogs] = useState([]);
  const [healedMetrics, setHealedMetrics] = useState(null);

  // Auth form states
  const [isLoginView, setIsLoginView] = useState(true);
  const [usernameInput, setUsernameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [roleInput, setRoleInput] = useState('operator');
  const [authError, setAuthError] = useState('');

  // Fallback indicator
  const [isApiOffline, setIsApiOffline] = useState(false);

  // Helper for Headers
  const getHeaders = () => {
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  // 1. Fetch telemetry stats
  const fetchTelemetry = async () => {
    try {
      const whRes = await fetch(`${API_URL}/crud/warehouses`);
      if (!whRes.ok) throw new Error('API warehouses query failed');
      const whs = await whRes.json();
      if (!Array.isArray(whs)) throw new Error('Warehouses is not an array');
      setWarehouses(whs);

      const trRes = await fetch(`${API_URL}/crud/trucks`);
      if (!trRes.ok) throw new Error('API trucks query failed');
      const trs = await trRes.json();
      if (!Array.isArray(trs)) throw new Error('Trucks is not an array');
      setTrucks(trs);

      const shRes = await fetch(`${API_URL}/crud/shipments`);
      if (!shRes.ok) throw new Error('API shipments query failed');
      const shs = await shRes.json();
      if (!Array.isArray(shs)) throw new Error('Shipments is not an array');
      setShipments(shs);

      // Recalculate KPIs based on DB state
      const completedCount = shs.filter(s => s.status === 'Delivered').length;
      const totalCost = whs.reduce((acc, w) => acc + w.usedCapacity * 0.5, 0) + trs.reduce((acc, t) => acc + t.usedCapacity * 120, 0);

      // Check current states to set simulation states correctly
      const hasBreakdown = trs.some(t => t.status === 'Breakdown');
      // Fix: Check if backup truck T-205 is in Transit to determine if network has healed
      const hasReroute = trs.some(t => (t._id === 't_4' || t.id === 't_4' || t.licensePlate === 'T-205-HEAL') && t.status === 'Transit');
      
      if (hasBreakdown && !hasReroute) {
        setSimulationState('disaster');
      } else if (hasBreakdown && hasReroute) {
        setSimulationState('healed');
      } else {
        setSimulationState('normal');
      }

      setStats({
        totalShipments: shs.length,
        totalTrucks: trs.length,
        totalWarehouses: whs.length,
        revenue: Math.round(184000 + totalCost),
        aiDecisions: hasReroute ? 1 : 0,
        carbonSavings: completedCount * 140 + (hasReroute ? 210 : 0),
        successRate: hasBreakdown && !hasReroute ? 64.2 : 99.4
      });
      setIsApiOffline(false);
    } catch (err) {
      console.warn("API Offline or Query error: Initializing local mock database environment.");
      setIsApiOffline(true);
      // Fallback Seed states
      const mockWhs = [
        { _id: 'w_1', name: 'Sector 7 Cyber-Hub', location: 'Tokyo, JP', totalCapacity: 50000, usedCapacity: 35000, status: 'Active' },
        { _id: 'w_2', name: 'Quantum Distribution Center', location: 'New York, US', totalCapacity: 80000, usedCapacity: 79500, status: simulationState === 'disaster' ? 'Overloaded' : 'Active' },
        { _id: 'w_3', name: 'Aero-Logistics Hub', location: 'Frankfurt, DE', totalCapacity: 60000, usedCapacity: 15000, status: 'Active' },
        { _id: 'w_4', name: 'Pacific Gate Terminal', location: 'San Francisco, US', totalCapacity: 100000, usedCapacity: 45000, status: 'Active' }
      ];
      setWarehouses(mockWhs);

      const mockTrs = [
        { _id: 't_1', licensePlate: 'TX-901-A', model: 'Tesla Semi v4 (Electric)', capacity: 25, usedCapacity: 18, status: 'Transit', currentLocation: 'Berlin, DE' },
        { _id: 't_2', licensePlate: 'T-102-FAIL', model: 'Thor Autonomous Rig (AI Reroute Demo)', capacity: 30, usedCapacity: 22, status: simulationState === 'normal' ? 'Transit' : 'Breakdown', currentLocation: 'Nevada Highway 50' },
        { _id: 't_3', licensePlate: 'RV-505-E', model: 'Rivian Cargo Carrier (Electric)', capacity: 15, usedCapacity: 0, status: 'Idle', currentLocation: 'New York, US' },
        { _id: 't_4', licensePlate: 'T-205-HEAL', model: 'Volta Heavy Cruiser (Electric)', capacity: 35, usedCapacity: simulationState === 'healed' ? 8 : 0, status: simulationState === 'healed' ? 'Transit' : 'Idle', currentLocation: simulationState === 'healed' ? 'Nevada Highway 50 (En Route)' : 'Utah Border Depot' }
      ];
      setTrucks(mockTrs);

      const mockShs = [
        { _id: 's_1', trackingNumber: 'S-401', cargoWeight: 8, status: simulationState === 'normal' ? 'In Transit' : simulationState === 'disaster' ? 'Pending Reroute' : 'In Transit', sourceWarehouseId: 'w_4', destinationWarehouseId: 'w_2', eta: simulationState === 'normal' ? '4h 15m' : simulationState === 'disaster' ? 'DELAYED (Stranded)' : '6h 30m (Rerouted)', assignedTruckId: simulationState === 'healed' ? 't_4' : 't_2' },
        { _id: 's_2', trackingNumber: 'S-402', cargoWeight: 18, status: 'In Transit', sourceWarehouseId: 'w_3', destinationWarehouseId: 'w_1', eta: '18h 30m', assignedTruckId: 't_1' },
        { _id: 's_3', trackingNumber: 'S-403', cargoWeight: 12, status: 'Delivered', sourceWarehouseId: 'w_1', destinationWarehouseId: 'w_3', eta: 'Delivered', assignedTruckId: 't_3' }
      ];
      setShipments(mockShs);

      setStats({
        totalShipments: 3,
        totalTrucks: 4,
        totalWarehouses: 4,
        revenue: 428900 + (simulationState === 'healed' ? 850 : 0),
        aiDecisions: simulationState === 'healed' ? 1 : 0,
        carbonSavings: 320 + (simulationState === 'healed' ? 210 : 0),
        successRate: simulationState === 'disaster' ? 64.2 : 99.4
      });
    }
  };

  useEffect(() => {
    if (user) {
      fetchTelemetry();
      const interval = setInterval(fetchTelemetry, 6000);
      return () => clearInterval(interval);
    }
  }, [user, simulationState]);

  // Load Session if cached
  useEffect(() => {
    const cachedToken = localStorage.getItem('jwtToken');
    const cachedUser = localStorage.getItem('jwtUser');
    if (cachedToken && cachedUser) {
      setToken(cachedToken);
      setUser(JSON.parse(cachedUser));
    }
  }, []);

  // Login handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'Login credentials failed');
      
      localStorage.setItem('jwtToken', data.token);
      localStorage.setItem('jwtUser', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      console.warn("API Login failed. Engaging sandbox bypass for Expo.");
      // Expo fail-safe bypass for quick login
      if (usernameInput === 'admin' && passwordInput === 'admin123') {
        const mockAdmin = { id: 'u_1', username: 'admin', role: 'admin', email: 'admin@nextgen.logistics' };
        setUser(mockAdmin);
        setToken('sandbox_token');
      } else if (usernameInput === 'operator1' && passwordInput === 'operator123') {
        const mockOp = { id: 'u_2', username: 'operator1', role: 'operator', email: 'op1@nextgen.logistics' };
        setUser(mockOp);
        setToken('sandbox_token');
      } else {
        setAuthError(err.message || 'Connection failure. Try username: admin / admin123');
      }
    }
  };

  // Register handler
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput,
          email: emailInput,
          password: passwordInput,
          role: roleInput
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      
      localStorage.setItem('jwtToken', data.token);
      localStorage.setItem('jwtUser', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      setAuthError(err.message || 'API connection failed. Sandbox registration bypass not supported.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('jwtUser');
    setToken(null);
    setUser(null);
  };

  // CRUD Operations
  const handleFetchCollection = async (collection) => {
    if (isApiOffline) {
      if (collection === 'warehouses') return warehouses;
      if (collection === 'trucks') return trucks;
      if (collection === 'shipments') return shipments;
      return [];
    }
    const res = await fetch(`${API_URL}/crud/${collection}`);
    return res.json();
  };

  const handleCreateRecord = async (collection, data) => {
    if (isApiOffline) {
      const record = { _id: 'mem_' + Math.random().toString(36).substr(2, 9), ...data };
      if (collection === 'warehouses') setWarehouses(prev => [...prev, record]);
      if (collection === 'trucks') setTrucks(prev => [...prev, record]);
      if (collection === 'shipments') setShipments(prev => [...prev, record]);
      return record;
    }
    const res = await fetch(`${API_URL}/crud/${collection}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.message || 'Failed to create record');
    return resData;
  };

  const handleUpdateRecord = async (collection, id, data) => {
    if (isApiOffline) {
      const updateData = (list) => list.map(item => (item._id === id || item.id === id ? { ...item, ...data } : item));
      if (collection === 'warehouses') setWarehouses(updateData);
      if (collection === 'trucks') setTrucks(updateData);
      if (collection === 'shipments') setShipments(updateData);
      return data;
    }
    const res = await fetch(`${API_URL}/crud/${collection}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.message || 'Failed to update record');
    return resData;
  };

  const handleDeleteRecord = async (collection, id) => {
    if (isApiOffline) {
      const filterData = (list) => list.filter(item => item._id !== id && item.id !== id);
      if (collection === 'warehouses') setWarehouses(filterData);
      if (collection === 'trucks') setTrucks(filterData);
      if (collection === 'shipments') setShipments(filterData);
      return { id };
    }
    const res = await fetch(`${API_URL}/crud/${collection}/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.message || 'Failed to delete record');
    return resData;
  };

  // AI Matches
  const handleSearchMatching = async (weight, space) => {
    if (isApiOffline) {
      const w = parseFloat(weight) || 0;
      const s = parseFloat(space) || 0;
      setMatchedTrucks(trucks.filter(t => t.status === 'Idle' && (t.capacity - t.usedCapacity) >= w).map(t => ({
        id: t._id, licensePlate: t.licensePlate, model: t.model, availableCapacityTons: t.capacity - t.usedCapacity, location: t.currentLocation, estimatedCost: Math.round(t.capacity * 120 + 200)
      })));
      setMatchedWarehouses(warehouses.filter(wh => wh.status === 'Active' && (wh.totalCapacity - wh.usedCapacity) >= s).map(w => ({
        id: w._id, name: w.name, location: w.location, availableCapacitySqFt: w.totalCapacity - w.usedCapacity, estimatedCostPerSqFt: 18
      })));
      return;
    }
    const res = await fetch(`${API_URL}/marketplace/matching?weightTons=${weight}&spaceSqFt=${space}`);
    const data = await res.json();
    setMatchedTrucks(data.matchedTrucks);
    setMatchedWarehouses(data.matchedWarehouses);
  };

  const handleBookSpace = async (bookingData) => {
    if (isApiOffline) {
      // Simulate booking update locally
      const size = parseFloat(bookingData.spaceBooked);
      if (bookingData.itemType === 'Warehouse') {
        setWarehouses(prev => prev.map(w => w._id === bookingData.itemId ? { ...w, usedCapacity: w.usedCapacity + size } : w));
      } else {
        setTrucks(prev => prev.map(t => t._id === bookingData.itemId ? { ...t, usedCapacity: t.usedCapacity + size } : t));
      }
      return { message: `Successfully booked ${size} units locally!` };
    }
    const res = await fetch(`${API_URL}/marketplace/book`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(bookingData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Booking failed');
    return data;
  };

  // Copilot Message Broker
  const handleCopilotMessage = async (text, history) => {
    setCopilotPending(true);
    try {
      const res = await fetch(`${API_URL}/ai/copilot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, chatHistory: history })
      });
      const data = await res.json();
      return data.reply;
    } catch (err) {
      // Fallback chatbot answers
      const lower = text.toLowerCase();
      let reply = "LOGISTICS COPILOT (Offline Fallback Mode)\n\n";
      if (lower.includes('warehouse') || lower.includes('storage')) {
        reply += "I recommend the **Sector 7 Cyber-Hub** in Tokyo. It has 15,000 sq ft available space.";
      } else if (lower.includes('cheapest') || lower.includes('route') || lower.includes('optimize')) {
        reply += "The **Trans-Pacific Cyber-Way** (8,200 km) is the most efficient active route, averaging $1,250 per run.";
      } else if (lower.includes('delay') || lower.includes('time') || lower.includes('predict')) {
        reply += "High delay risks are detected on the Nevada Corridor due to Truck T-102 drivetrain warning. ETA lag is +4.2 hours.";
      } else {
        reply += "I can analyze capacity, optimize routes, predict delay elements, or review eco ratings. Ask me: 'Suggest best warehouse'.";
      }
      return reply;
    } finally {
      setCopilotPending(false);
    }
  };

  // Simulation Triggers
  const handleSimulateDisaster = async () => {
    setSystemStatus('SYSTEM: FAILURE DETECTED');
    setSimulationState('disaster');
    const logTime = new Date().toLocaleTimeString();
    const alertMsg = { time: logTime, message: '🚨 CRITICAL SYSTEM ALARM: Truck TX-901-A (T-102) mechanical breakdown reported on Nevada Highway 50. Shipment S-401 cargo stranded.', type: 'critical' };
    setSimulationLogs(prev => [alertMsg, ...prev]);

    if (!isApiOffline) {
      try {
        await fetch(`${API_URL}/simulation/disaster`, { method: 'POST' });
        fetchTelemetry();
      } catch (err) {
        console.warn("Disaster simulated locally (API offline)");
      }
    }
  };

  const handleSimulateHealing = async () => {
    setSystemStatus('SYSTEM: AI SELF-HEAL ENGAGED');
    
    // Timeline steps simulated locally or through API
    const logTime = new Date().toLocaleTimeString();
    
    const logs = [
      { time: logTime, message: '🛡️ AI Healing: Scanning fleet marketplace for standby idle assets...', type: 'info' },
      { time: logTime, message: '🛡️ AI Healing: Located Electric Volta Cruiser T-205 with empty weight capacity.', type: 'info' },
      { time: logTime, message: '🛡️ AI Healing: Reassigning shipment S-401 to T-205. Dispatch logs updated.', type: 'info' },
      { time: logTime, message: '🛡️ AI Healing: Sent updated ETA dispatch credentials to driver Marcus Brody.', type: 'info' },
      { time: logTime, message: '🛡️ AI Healing: Reroute locked. Logistics network restored. ETA latency minimized.', type: 'success' }
    ];

    setSimulationLogs(prev => [...logs, ...prev]);
    setHealedMetrics({
      delaySavedMinutes: 225,
      costSavedDollars: 850,
      carbonSavedKg: 210
    });
    setSimulationState('healed');
    setSystemStatus('AI CORE: ACTIVE');

    if (!isApiOffline) {
      try {
        await fetch(`${API_URL}/simulation/heal`, { method: 'POST' });
        fetchTelemetry();
      } catch (err) {
        console.warn("Healing simulated locally (API offline)");
      }
    }
  };

  const handleResetSimulation = async () => {
    setSimulationState('normal');
    setSimulationLogs([]);
    setHealedMetrics(null);
    setSystemStatus('AI CORE: ACTIVE');

    if (!isApiOffline) {
      try {
        await fetch(`${API_URL}/simulation/reset`, { method: 'POST' });
        fetchTelemetry();
      } catch (err) {
        console.warn("Simulation reset locally (API offline)");
      }
    } else {
      fetchTelemetry();
    }
  };

  return (
    <>
      <ParticleBackground />

      <div className="relative min-h-screen z-10 flex flex-col">
        {/* NAV BAR */}
        {user && (
          <Navbar 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            user={user} 
            onLogout={handleLogout}
            systemStatus={systemStatus}
          />
        )}

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
          {!user ? (
            /* CYBERPUNK LOGIN GATE */
            <div className="min-h-[80vh] flex items-center justify-center">
              <div className="glass-panel w-full max-w-md p-8 rounded-2xl border border-cyber-blue/30 shadow-cyber-blue relative overflow-hidden">
                <div className="scanner-line"></div>
                <div className="hud-corner hud-corner-tl"></div>
                <div className="hud-corner hud-corner-tr"></div>
                <div className="hud-corner hud-corner-bl"></div>
                <div className="hud-corner hud-corner-br"></div>

                <div className="text-center mb-8">
                  <div className="h-12 w-12 mx-auto rounded-xl bg-cyber-blue/10 border border-cyber-blue flex items-center justify-center shadow-cyber-blue pulse-glow mb-3">
                    <Terminal className="h-6 w-6 text-cyber-blue" />
                  </div>
                  <h2 className="font-orbitron font-black text-xl tracking-widest text-white glow-text-blue">
                    SECURE INTERACTION GATE
                  </h2>
                  <p className="text-[10px] font-mono text-gray-500 uppercase mt-1">
                    NextGen Neural Logistics Core 4.0
                  </p>
                </div>

                {authError && (
                  <div className="mb-4 p-3 rounded bg-cyber-pink/10 border border-cyber-pink/30 text-cyber-pink text-xs font-mono flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={isLoginView ? handleLoginSubmit : handleRegisterSubmit} className="space-y-4 font-mono text-xs">
                  <div>
                    <label className="text-gray-400 block mb-1 uppercase font-bold tracking-wider">Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-600" />
                      <input 
                        type="text" 
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        placeholder="operator1" 
                        className="w-full bg-black/40 border border-cyber-border rounded px-10 py-2.5 text-white placeholder-gray-700 focus:outline-none focus:border-cyber-blue/60"
                        required
                      />
                    </div>
                  </div>

                  {!isLoginView && (
                    <div>
                      <label className="text-gray-400 block mb-1 uppercase font-bold tracking-wider">Email</label>
                      <input 
                        type="email" 
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="operator@nextgen.logistics" 
                        className="w-full bg-black/40 border border-cyber-border rounded px-3 py-2.5 text-white placeholder-gray-700 focus:outline-none focus:border-cyber-blue/60"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-gray-400 block mb-1 uppercase font-bold tracking-wider">Access Token / Password</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-2.5 h-4 w-4 text-gray-600" />
                      <input 
                        type="password" 
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full bg-black/40 border border-cyber-border rounded px-10 py-2.5 text-white placeholder-gray-700 focus:outline-none focus:border-cyber-blue/60"
                        required
                      />
                    </div>
                  </div>

                  {!isLoginView && (
                    <div>
                      <label className="text-gray-400 block mb-1 uppercase font-bold tracking-wider">Access Permission Role</label>
                      <select 
                        value={roleInput}
                        onChange={(e) => setRoleInput(e.target.value)}
                        className="w-full bg-black/40 border border-cyber-border rounded px-3 py-2.5 text-white focus:outline-none focus:border-cyber-blue/60"
                      >
                        <option value="operator">Operator (Standard)</option>
                        <option value="admin">Administrator (Full CRUD)</option>
                        <option value="driver">Dispatch Driver</option>
                      </select>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 mt-2 border border-cyber-blue bg-cyber-blue/10 hover:bg-cyber-blue/20 text-cyber-blue font-orbitron font-bold tracking-widest rounded transition-all duration-300 shadow-[0_0_10px_rgba(0,229,255,0.1)] hover:shadow-cyber-blue uppercase"
                  >
                    {isLoginView ? 'INITIATE SESSION' : 'REGISTER TELEMETRY SIGNATURE'}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsLoginView(!isLoginView);
                        setAuthError('');
                      }}
                      className="text-[10px] text-gray-500 hover:text-cyber-blue underline font-mono"
                    >
                      {isLoginView ? 'Need a new operator signature? Register' : 'Return to secure gateway login'}
                    </button>
                  </div>
                </form>

                <div className="mt-6 border-t border-white/5 pt-4 text-center font-mono text-[9px] text-gray-600 space-y-1">
                  <p>DEMO OPERATOR ACCESS:</p>
                  <p>Username: <strong className="text-gray-400">admin</strong> | Password: <strong className="text-gray-400">admin123</strong></p>
                  <p>Username: <strong className="text-gray-400">operator1</strong> | Password: <strong className="text-gray-400">operator123</strong></p>
                </div>
              </div>
            </div>
          ) : (
            /* MAIN HUD INTERFACE */
            <div className="space-y-6">
              
              {/* API Offline Sandbox Notice Banner */}
              {isApiOffline && (
                <div className="p-3 rounded-lg border border-cyber-purple/20 bg-cyber-purple/5 text-cyber-purple text-xs font-mono flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 animate-spin" />
                    <span><strong>EXPO SANDBOX ACTIVE</strong>: Running localized in-browser data controllers. Backend APIs on Port 5000 offline.</span>
                  </div>
                </div>
              )}

              {/* Heading Tab Title (Semantic H1) */}
              <div className="border-b border-white/5 pb-2">
                <h1 className="text-2xl font-orbitron font-black tracking-widest text-white uppercase glow-text-blue">
                  {activeTab === 'dashboard' && 'Grid Operations Command'}
                  {activeTab === 'digital-twin' && 'Digital Twin 3D Matrix'}
                  {activeTab === 'self-healing' && 'Self-Healing AI Engine'}
                  {activeTab === 'marketplace' && 'Unused Space Marketplace'}
                  {activeTab === 'crud' && 'Database CRUD Console'}
                </h1>
              </div>

              {/* Active Screen Routers */}
              {activeTab === 'dashboard' && <AnalyticsDashboard stats={stats} />}
              
              {activeTab === 'digital-twin' && (
                <DigitalTwin 
                  trucks={trucks} 
                  warehouses={warehouses} 
                  shipments={shipments}
                  simulationState={simulationState} 
                />
              )}

              {activeTab === 'self-healing' && (
                <SelfHealingVisualizer 
                  simulationState={simulationState}
                  onSimulateDisaster={handleSimulateDisaster}
                  onSimulateHealing={handleSimulateHealing}
                  onResetSimulation={handleResetSimulation}
                  simulationLogs={simulationLogs}
                  healedMetrics={healedMetrics}
                />
              )}

              {activeTab === 'marketplace' && (
                <Marketplace 
                  onSearchMatching={handleSearchMatching}
                  onBookSpace={handleBookSpace}
                  matchedTrucks={matchedTrucks}
                  matchedWarehouses={matchedWarehouses}
                />
              )}

              {activeTab === 'crud' && (
                <CRUDManager 
                  onFetchCollection={handleFetchCollection}
                  onCreateRecord={handleCreateRecord}
                  onUpdateRecord={handleUpdateRecord}
                  onDeleteRecord={handleDeleteRecord}
                />
              )}
            </div>
          )}
        </main>
        
        {/* Footnote */}
        <footer className="w-full text-center py-4 border-t border-white/5 font-mono text-[9px] text-gray-600 mt-12 bg-black/40">
          <p>NEXTGEN LOGISTICS X 4.0 // SECURITY ACCESS: LEVEL 4 OPERATOR // CURRENT TIMESTAMPS: 2026-06-17</p>
        </footer>

        {/* Collapsible Floating AI Copilot Terminal Drawer */}
        {user && (
          <>
            <button
              onClick={() => setIsCopilotOpen(!isCopilotOpen)}
              className="fixed bottom-6 right-6 z-50 h-12 w-12 flex items-center justify-center rounded-full border border-cyber-blue bg-black/80 text-cyber-blue shadow-cyber-blue hover:bg-cyber-blue/10 transition-all duration-300 pulse-glow"
              title="Launch Neural AI Copilot"
            >
              <MessageSquareCode className="h-6 w-6 animate-pulse" />
            </button>

            {isCopilotOpen && (
              <div className="fixed bottom-20 right-6 z-50 w-96 h-[500px] shadow-glass shadow-black">
                <AICopilot 
                  onSendMessage={handleCopilotMessage}
                  isPending={copilotPending}
                />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
