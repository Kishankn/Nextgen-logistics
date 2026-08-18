import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Sparkles, Cpu, User } from 'lucide-react';

export default function AICopilot({ onSendMessage, isPending }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'copilot',
      text: "System initialized. Greetings, Operator. I am the NextGen logistics neural network model. I can analyze warehouse capacity, calculate eco routing, predict delay factors, and automatically resolve transport breakdown events. Select an option below or type a query.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const chatEndRef = useRef(null);

  const chips = [
    "Suggest warehouse",
    "Find cheapest route",
    "Predict delivery time",
    "Explain shipment status",
    "Optimize transportation"
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputVal;
    if (!text || text.trim() === '') return;

    if (!textToSend) setInputVal('');

    // Append User Message
    const userMsg = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);

    // Send to parent callback to fetch from API
    try {
      const reply = await onSendMessage(text, messages);
      
      const copilotMsg = {
        id: 'copilot_' + Date.now(),
        sender: 'copilot',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, copilotMsg]);
    } catch (err) {
      const errMsg = {
        id: 'err_' + Date.now(),
        sender: 'copilot',
        text: "Error connecting to AI Neural Core. Please check backend connection.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <div className="glass-panel rounded-xl border border-cyber-border h-full flex flex-col overflow-hidden relative">
      <div className="hud-corner hud-corner-tl"></div>
      <div className="hud-corner hud-corner-tr"></div>
      <div className="hud-corner hud-corner-bl"></div>
      <div className="hud-corner hud-corner-br"></div>

      {/* Header */}
      <div className="p-3 border-b border-cyber-border bg-black/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="text-cyber-blue h-4 w-4" />
          <span className="font-orbitron font-bold text-xs text-white tracking-widest">LOGISTICS AI COPILOT v4.0</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-cyber-blue/10 px-2 py-0.5 text-[9px] font-orbitron font-bold text-cyber-blue shadow-[0_0_6px_rgba(0,229,255,0.2)]">
          <Sparkles className="h-3 w-3 animate-spin" />
          <span>NEURAL ACTIVE</span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 min-h-[300px] max-h-[420px] bg-black/20 font-mono text-xs">
        {messages.map((m) => {
          const isCopilot = m.sender === 'copilot';
          return (
            <div key={m.id} className={`flex gap-3 max-w-[85%] ${isCopilot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}>
              
              {/* Avatar */}
              <div className={`h-8 w-8 rounded-full border shrink-0 flex items-center justify-center ${
                isCopilot ? 'bg-cyber-blue/10 border-cyber-blue text-cyber-blue shadow-cyber-blue' : 'bg-cyber-purple/10 border-cyber-purple text-cyber-purple shadow-cyber-purple'
              }`}>
                {isCopilot ? <Cpu className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              {/* Message Box */}
              <div className={`p-3 rounded-lg border ${
                isCopilot 
                  ? 'bg-black/60 border-cyber-blue/20 text-white rounded-tl-none' 
                  : 'bg-cyber-purple/10 border-cyber-purple/20 text-white rounded-tr-none'
              }`}>
                <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                <span className="text-[8px] text-gray-500 block text-right mt-1.5">{m.time}</span>
              </div>
            </div>
          );
        })}
        {isPending && (
          <div className="flex gap-3 max-w-[85%] mr-auto items-center">
            <div className="h-8 w-8 rounded-full border bg-cyber-blue/10 border-cyber-blue text-cyber-blue flex items-center justify-center pulse-glow">
              <Cpu className="h-4 w-4" />
            </div>
            <div className="p-3 rounded-lg border bg-black/60 border-cyber-blue/20 text-cyber-blue rounded-tl-none font-mono text-[10px] animate-pulse">
              System thinking... Accessing grid database...
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="p-2 border-t border-cyber-border bg-black/40 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
        {chips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip)}
            disabled={isPending}
            className="px-3 py-1 rounded-full border border-white/5 bg-white/5 text-[9px] font-orbitron font-semibold text-gray-400 hover:text-cyber-blue hover:border-cyber-blue/30 hover:bg-cyber-blue/5 transition duration-200"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input panel */}
      <div className="p-3 border-t border-cyber-border bg-[#06060c] flex gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={isPending}
          placeholder="Ask AI Core: 'Suggest best warehouse' or 'Explain shipment status'..."
          className="flex-1 bg-black/40 border border-cyber-border rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-gray-600 focus:outline-none focus:border-cyber-blue/60 focus:shadow-[0_0_8px_rgba(0,229,255,0.2)] transition"
        />
        <button
          onClick={() => handleSend()}
          disabled={isPending}
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-cyber-blue bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue/20 transition shadow-cyber-blue"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
