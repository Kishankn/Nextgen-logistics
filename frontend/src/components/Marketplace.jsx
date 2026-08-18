import React, { useState } from 'react';
import { ShoppingCart, Search, Truck, Warehouse, Calendar, ShieldCheck, DollarSign, Trees } from 'lucide-react';

export default function Marketplace({ 
  onSearchMatching, 
  onBookSpace, 
  matchedTrucks = [], 
  matchedWarehouses = [] 
}) {
  const [cargoWeight, setCargoWeight] = useState('');
  const [storageSpace, setStorageSpace] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [searched, setSearched] = useState(false);
  const [bookingPending, setBookingPending] = useState(false);
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearched(true);
    setBookingSuccessMsg('');
    await onSearchMatching(cargoWeight, storageSpace);
  };

  const handleBook = async (itemType, itemId, size) => {
    setBookingPending(true);
    setBookingSuccessMsg('');
    try {
      const res = await onBookSpace({
        itemType,
        itemId,
        spaceBooked: size,
        date: bookingDate
      });
      setBookingSuccessMsg(res.message || 'Booking Confirmed Successfully!');
      // Trigger a re-search to refresh lists
      onSearchMatching(cargoWeight, storageSpace);
    } catch (err) {
      alert(err.message || 'Booking transaction failed.');
    } finally {
      setBookingPending(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search Console Header */}
      <div className="glass-panel p-5 rounded-xl border border-cyber-border relative overflow-hidden">
        <div className="scanner-line"></div>
        <h3 className="font-orbitron font-black text-sm tracking-widest text-white mb-4 flex items-center gap-2">
          <Search className="text-cyber-blue h-4 w-4" />
          AI CAPACITY MATCHING ENGINE
        </h3>

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end font-mono text-xs">
          <div>
            <label className="text-gray-400 block mb-1.5 font-bold uppercase">CARGO WEIGHT (TONS)</label>
            <input 
              type="number"
              value={cargoWeight}
              onChange={(e) => setCargoWeight(e.target.value)}
              placeholder="e.g. 5 tons"
              className="w-full bg-black/40 border border-cyber-border rounded px-3 py-2 text-white placeholder-gray-700 focus:outline-none focus:border-cyber-blue/60"
            />
          </div>

          <div>
            <label className="text-gray-400 block mb-1.5 font-bold uppercase">WAREHOUSE STORAGE (SQ FT)</label>
            <input 
              type="number"
              value={storageSpace}
              onChange={(e) => setStorageSpace(e.target.value)}
              placeholder="e.g. 1500 sq ft"
              className="w-full bg-black/40 border border-cyber-border rounded px-3 py-2 text-white placeholder-gray-700 focus:outline-none focus:border-cyber-blue/60"
            />
          </div>

          <div>
            <label className="text-gray-400 block mb-1.5 font-bold uppercase">BOOKING TARGET DATE</label>
            <div className="relative">
              <input 
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full bg-black/40 border border-cyber-border rounded px-3 py-2 text-white focus:outline-none focus:border-cyber-blue/60"
              />
            </div>
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 border border-cyber-blue bg-cyber-blue/10 hover:bg-cyber-blue/20 text-cyber-blue font-orbitron font-bold tracking-widest rounded transition duration-300 shadow-[0_0_8px_rgba(0,229,255,0.1)] hover:shadow-cyber-blue flex items-center justify-center gap-2"
          >
            RUN MATCH MATCH
          </button>
        </form>
      </div>

      {bookingSuccessMsg && (
        <div className="border border-cyber-green/30 bg-cyber-green/10 text-cyber-green p-3 rounded-lg flex items-center gap-2 text-xs font-mono">
          <ShieldCheck className="h-5 w-5" />
          <span>{bookingSuccessMsg}</span>
        </div>
      )}

      {/* Matching Results Columns */}
      {searched && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Matched Trucks */}
          <div className="space-y-4">
            <h4 className="font-orbitron font-bold text-xs tracking-widest text-white border-b border-cyber-border pb-1 flex items-center gap-2">
              <Truck className="h-4 w-4 text-cyber-green" />
              MATCHED EMPTY TRUCK CAPACITY
            </h4>
            
            {matchedTrucks.length === 0 ? (
              <p className="text-gray-500 italic font-mono text-xs py-4">No trucks matching your cargo weight are currently available.</p>
            ) : (
              matchedTrucks.map((truck) => (
                <div key={truck.id} className="glass-panel p-4 rounded-xl border border-cyber-border hover:border-cyber-green/40 transition duration-300 font-mono text-xs flex justify-between items-center">
                  <div className="space-y-1">
                    <h5 className="font-orbitron font-bold text-white text-sm">{truck.model}</h5>
                    <p className="text-gray-500">PLATE: <span className="text-white">{truck.licensePlate}</span></p>
                    <p className="text-gray-500">CURRENT REGION: <span className="text-white">{truck.location}</span></p>
                    <div className="flex gap-4 mt-2 text-[10px]">
                      <span className="flex items-center gap-1 text-cyber-green">
                        <ShieldCheck className="h-3.5 w-3.5" /> Max Cap: {truck.availableCapacityTons} tons
                      </span>
                      <span className="flex items-center gap-1 text-cyber-blue">
                        <Trees className="h-3.5 w-3.5" /> Eco Class A+ (EV)
                      </span>
                    </div>
                  </div>

                  <div className="text-right space-y-2">
                    <p className="font-orbitron font-bold text-lg text-cyber-green flex items-center justify-end">
                      <DollarSign className="h-4 w-4 shrink-0" />
                      {truck.estimatedCost}
                    </p>
                    <button
                      onClick={() => handleBook('Truck', truck.id, cargoWeight || 1)}
                      disabled={bookingPending}
                      className="py-1.5 px-4 bg-cyber-green/10 border border-cyber-green/30 text-cyber-green hover:bg-cyber-green/20 rounded font-orbitron font-semibold tracking-wider transition text-[10px]"
                    >
                      BOOK TRUCK
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Matched Warehouses */}
          <div className="space-y-4">
            <h4 className="font-orbitron font-bold text-xs tracking-widest text-white border-b border-cyber-border pb-1 flex items-center gap-2">
              <Warehouse className="h-4 w-4 text-cyber-purple" />
              MATCHED WAREHOUSE SPACE
            </h4>

            {matchedWarehouses.length === 0 ? (
              <p className="text-gray-500 italic font-mono text-xs py-4">No warehouses matching your size are currently available.</p>
            ) : (
              matchedWarehouses.map((wh) => (
                <div key={wh.id} className="glass-panel p-4 rounded-xl border border-cyber-border hover:border-cyber-purple/40 transition duration-300 font-mono text-xs flex justify-between items-center">
                  <div className="space-y-1">
                    <h5 className="font-orbitron font-bold text-white text-sm">{wh.name}</h5>
                    <p className="text-gray-500">LOCATION: <span className="text-white">{wh.location}</span></p>
                    <p className="text-gray-500">AVAILABLE: <span className="text-white">{wh.availableCapacitySqFt.toLocaleString()} sq ft</span></p>
                    <div className="flex gap-4 mt-2 text-[10px]">
                      <span className="flex items-center gap-1 text-cyber-purple">
                        <ShieldCheck className="h-3.5 w-3.5" /> High Secure Core
                      </span>
                    </div>
                  </div>

                  <div className="text-right space-y-2">
                    <p className="font-orbitron font-bold text-lg text-cyber-purple flex items-center justify-end">
                      <DollarSign className="h-4 w-4 shrink-0" />
                      {wh.estimatedCostPerSqFt}
                      <span className="text-[10px] text-gray-500 font-normal">/sq ft</span>
                    </p>
                    <button
                      onClick={() => handleBook('Warehouse', wh.id, storageSpace || 100)}
                      disabled={bookingPending}
                      className="py-1.5 px-4 bg-cyber-purple/10 border border-cyber-purple/30 text-cyber-purple hover:bg-cyber-purple/20 rounded font-orbitron font-semibold tracking-wider transition text-[10px]"
                    >
                      BOOK SPACE
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      )}

      {!searched && (
        <div className="text-center py-16 text-gray-500 font-mono text-xs glass-panel rounded-xl border border-cyber-border">
          <ShoppingCart className="h-10 w-10 mx-auto mb-3 text-cyber-blue pulse-glow" />
          <p>Please enter weight limits or space requirements above to query available matching logistics capacity.</p>
        </div>
      )}

    </div>
  );
}
