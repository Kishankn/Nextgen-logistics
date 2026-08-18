import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Database, AlertCircle, RefreshCw } from 'lucide-react';

export default function CRUDManager({ 
  onFetchCollection, 
  onCreateRecord, 
  onUpdateRecord, 
  onDeleteRecord 
}) {
  const collections = [
    { id: 'users', label: 'Users', fields: ['username', 'email', 'role', 'password'] },
    { id: 'warehouses', label: 'Warehouses', fields: ['name', 'location', 'totalCapacity', 'usedCapacity', 'status'] },
    { id: 'trucks', label: 'Trucks', fields: ['licensePlate', 'model', 'capacity', 'usedCapacity', 'status', 'currentLocation'] },
    { id: 'shipments', label: 'Shipments', fields: ['trackingNumber', 'cargoWeight', 'status', 'sourceWarehouseId', 'destinationWarehouseId', 'eta', 'assignedTruckId'] },
    { id: 'bookings', label: 'Bookings', fields: ['userId', 'itemType', 'itemId', 'spaceBooked', 'date', 'cost'] },
    { id: 'routes', label: 'Routes', fields: ['name', 'source', 'destination', 'distance', 'trafficScore', 'safetyScore', 'carbonEmission'] }
  ];

  const [activeCol, setActiveCol] = useState('warehouses');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({});

  // Reload records when active collection changes
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await onFetchCollection(activeCol);
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeCol]);

  const handleInputChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleOpenCreate = () => {
    const fields = collections.find(c => c.id === activeCol).fields;
    const initialData = {};
    fields.forEach(f => {
      // Set reasonable defaults
      if (f === 'role') initialData[f] = 'operator';
      else if (f === 'status') initialData[f] = 'Active';
      else if (f === 'itemType') initialData[f] = 'Warehouse';
      else initialData[f] = '';
    });
    setFormData(initialData);
    setModalMode('create');
    setCurrentId(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (record) => {
    setFormData({ ...record });
    setModalMode('edit');
    setCurrentId(record._id || record.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === 'create') {
        await onCreateRecord(activeCol, formData);
      } else {
        await onUpdateRecord(activeCol, currentId, formData);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Data transaction failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirm deletion of this database record? This cannot be undone.')) return;
    try {
      await onDeleteRecord(activeCol, id);
      loadData();
    } catch (err) {
      alert(err.message || 'Deletion failed.');
    }
  };

  const getActiveFields = () => {
    return collections.find(c => c.id === activeCol).fields;
  };

  return (
    <div className="space-y-6">
      
      {/* Selector HUD Tab bar */}
      <div className="flex flex-wrap gap-2 border-b border-cyber-border pb-3">
        {collections.map((col) => (
          <button
            key={col.id}
            onClick={() => setActiveCol(col.id)}
            className={`px-4 py-2 font-orbitron font-semibold text-xs tracking-wider rounded border transition ${
              activeCol === col.id
                ? 'border-cyber-blue bg-cyber-blue/10 text-cyber-blue shadow-cyber-blue'
                : 'border-white/5 bg-white/5 text-gray-500 hover:text-gray-300'
            }`}
          >
            {col.label.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Grid Controls Panel */}
      <div className="flex justify-between items-center bg-black/40 border border-cyber-border rounded-lg p-3">
        <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
          <Database className="h-4 w-4 text-cyber-blue" />
          <span>Active Collection: <strong className="text-white font-bold font-orbitron capitalize">{activeCol}</strong></span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="p-2 border border-white/5 bg-white/5 hover:bg-white/10 rounded text-gray-400 hover:text-white"
            title="Refresh Telemetry"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="py-1.5 px-4 bg-cyber-blue/10 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/20 rounded font-orbitron font-semibold tracking-wider transition text-xs flex items-center gap-1.5 shadow-cyber-blue"
          >
            <Plus className="h-4 w-4" />
            NEW RECORD
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-panel rounded-xl border border-cyber-border overflow-x-auto">
        {loading ? (
          <div className="text-center py-16 text-cyber-blue font-mono text-xs animate-pulse">
            Querying index collections... Fetching schema documents...
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-16 text-gray-500 font-mono text-xs">
            <AlertCircle className="h-6 w-6 mx-auto mb-2 text-cyber-purple" />
            No records found. Seed data has been wiped or is yet to be registered.
          </div>
        ) : (
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-cyber-border bg-black/60 text-gray-400 uppercase tracking-widest text-[9px]">
                <th className="p-3">ID</th>
                {getActiveFields().map(f => (
                  <th key={f} className="p-3">{f.replace(/([A-Z])/g, ' $1')}</th>
                ))}
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr 
                  key={record._id || record.id} 
                  className="border-b border-white/5 hover:bg-white/5 transition duration-150"
                >
                  <td className="p-3 text-gray-600">{(record._id || record.id).substring(0, 8)}...</td>
                  {getActiveFields().map(f => {
                    const val = record[f];
                    let displayVal = val;
                    if (val === undefined || val === null) displayVal = '-';
                    else if (typeof val === 'object') displayVal = JSON.stringify(val);
                    else if (typeof val === 'boolean') displayVal = val ? 'TRUE' : 'FALSE';

                    // Special tag formatting
                    if (f === 'status') {
                      const isWarn = val === 'Breakdown' || val === 'Overloaded' || val === 'Maintenance';
                      const isOk = val === 'Active' || val === 'Available' || val === 'Delivered';
                      return (
                        <td key={f} className="p-3">
                          <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                            isOk ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/20' :
                            isWarn ? 'bg-cyber-pink/10 text-cyber-pink border border-cyber-pink/20 animate-pulse' :
                            'bg-gray-600/10 text-gray-400 border border-gray-500/20'
                          }`}>
                            {val}
                          </span>
                        </td>
                      );
                    }

                    return <td key={f} className="p-3 text-gray-300 truncate max-w-[120px]">{String(displayVal)}</td>;
                  })}
                  <td className="p-3 text-right flex justify-end gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(record)}
                      className="p-1.5 bg-cyber-blue/10 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/20 rounded"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(record._id || record.id)}
                      className="p-1.5 bg-cyber-pink/10 border border-cyber-pink/30 text-cyber-pink hover:bg-cyber-pink/20 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit/Create Form Dialog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-lg rounded-xl border border-cyber-border p-6 relative flex flex-col gap-4">
            <h3 className="font-orbitron font-black text-sm text-white tracking-widest uppercase border-b border-cyber-border pb-2">
              {modalMode === 'create' ? 'REGISTER NEW RECORD' : 'UPDATE SCHEMATIC RECORD'}
            </h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 font-mono text-xs">
              {getActiveFields().map(f => {
                if (f === 'password' && modalMode === 'edit') return null; // don't edit password here
                return (
                  <div key={f} className={f === 'name' || f === 'description' || f === 'message' ? 'col-span-2' : 'col-span-1'}>
                    <label className="text-gray-400 block mb-1 font-bold uppercase">{f.replace(/([A-Z])/g, ' $1')}</label>
                    
                    {f === 'status' ? (
                      <select
                        value={formData[f] || ''}
                        onChange={(e) => handleInputChange(f, e.target.value)}
                        className="w-full bg-black/40 border border-cyber-border rounded px-2.5 py-1.5 text-white"
                      >
                        {activeCol === 'warehouses' && (
                          <>
                            <option value="Active">Active</option>
                            <option value="Overloaded">Overloaded</option>
                            <option value="Maintenance">Maintenance</option>
                          </>
                        )}
                        {activeCol === 'trucks' && (
                          <>
                            <option value="Idle">Idle</option>
                            <option value="Transit">Transit</option>
                            <option value="Breakdown">Breakdown</option>
                            <option value="Maintenance">Maintenance</option>
                          </>
                        )}
                        {activeCol === 'shipments' && (
                          <>
                            <option value="Pending">Pending</option>
                            <option value="In Transit">In Transit</option>
                            <option value="Pending Reroute">Pending Reroute</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </>
                        )}
                        {activeCol === 'drivers' && (
                          <>
                            <option value="Available">Available</option>
                            <option value="On Trip">On Trip</option>
                            <option value="Off Duty">Off Duty</option>
                          </>
                        )}
                      </select>
                    ) : f === 'role' ? (
                      <select
                        value={formData[f] || 'operator'}
                        onChange={(e) => handleInputChange(f, e.target.value)}
                        className="w-full bg-black/40 border border-cyber-border rounded px-2.5 py-1.5 text-white"
                      >
                        <option value="admin">Admin</option>
                        <option value="operator">Operator</option>
                        <option value="driver">Driver</option>
                        <option value="customer">Customer</option>
                      </select>
                    ) : f === 'itemType' ? (
                      <select
                        value={formData[f] || 'Warehouse'}
                        onChange={(e) => handleInputChange(f, e.target.value)}
                        className="w-full bg-black/40 border border-cyber-border rounded px-2.5 py-1.5 text-white"
                      >
                        <option value="Warehouse">Warehouse</option>
                        <option value="Truck">Truck</option>
                      </select>
                    ) : (
                      <input
                        type={f === 'capacity' || f === 'usedCapacity' || f === 'totalCapacity' || f === 'distance' || f === 'cost' || f === 'spaceBooked' || f === 'size' ? 'number' : 'text'}
                        value={formData[f] || ''}
                        onChange={(e) => handleInputChange(f, e.target.value)}
                        placeholder={`Enter ${f}`}
                        className="w-full bg-black/40 border border-cyber-border rounded px-2.5 py-1.5 text-white"
                        required={f !== 'assignedTruckId' && f !== 'assignedTruckID'}
                      />
                    )}
                  </div>
                );
              })}

              <div className="col-span-2 flex justify-end gap-3 pt-4 border-t border-cyber-border mt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="py-1.5 px-4 bg-white/5 border border-white/5 hover:bg-white/10 text-gray-300 rounded font-orbitron font-semibold transition text-xs"
                >
                  DISCARD
                </button>
                <button
                  type="submit"
                  className="py-1.5 px-5 bg-cyber-blue/10 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/20 rounded font-orbitron font-semibold transition text-xs shadow-cyber-blue"
                >
                  SAVE TELEMETRY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
