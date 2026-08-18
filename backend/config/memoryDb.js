import bcrypt from 'bcryptjs';

class MemoryCollection {
  constructor(name, defaultData = []) {
    this.name = name;
    this.data = [...defaultData];
  }

  async find(query = {}) {
    return this.data.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const results = await this.find(query);
    return results[0] || null;
  }

  async findById(id) {
    return this.data.find(item => item._id === id || item.id === id) || null;
  }

  async create(doc) {
    const newDoc = {
      _id: 'mem_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    this.data.push(newDoc);
    return newDoc;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const idx = this.data.findIndex(item => item._id === id || item.id === id);
    if (idx === -1) return null;
    
    // Support Mongoose-like $inc and other operators if needed, else simple merge
    let updatedFields = { ...update };
    if (update.$inc) {
      const incFields = update.$inc;
      delete updatedFields.$inc;
      for (let field in incFields) {
        updatedFields[field] = (this.data[idx][field] || 0) + incFields[field];
      }
    }
    if (update.$set) {
      const setFields = update.$set;
      delete updatedFields.$set;
      updatedFields = { ...updatedFields, ...setFields };
    }

    const updated = {
      ...this.data[idx],
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    this.data[idx] = updated;
    return updated;
  }

  async findByIdAndDelete(id) {
    const idx = this.data.findIndex(item => item._id === id || item.id === id);
    if (idx === -1) return null;
    const removed = this.data.splice(idx, 1)[0];
    return removed;
  }

  async countDocuments(query = {}) {
    const results = await this.find(query);
    return results.length;
  }
}

// Generate hashed password for seed users
const salt = bcrypt.genSaltSync(10);
const adminPassword = bcrypt.hashSync('admin123', salt);
const operatorPassword = bcrypt.hashSync('operator123', salt);

// Pre-seeded data
const seedUsers = [
  { _id: 'u_1', username: 'admin', email: 'admin@nextgen.logistics', password: adminPassword, role: 'admin' },
  { _id: 'u_2', username: 'operator1', email: 'op1@nextgen.logistics', password: operatorPassword, role: 'operator' },
  { _id: 'u_3', username: 'driver_jones', email: 'jones@nextgen.logistics', password: operatorPassword, role: 'driver' },
  { _id: 'u_4', username: 'client_acme', email: 'acme@gmail.com', password: operatorPassword, role: 'customer' }
];

const seedWarehouses = [
  { _id: 'w_1', name: 'Sector 7 Cyber-Hub', location: 'Tokyo, JP', totalCapacity: 50000, usedCapacity: 35000, status: 'Active' },
  { _id: 'w_2', name: 'Quantum Distribution Center', location: 'New York, US', totalCapacity: 80000, usedCapacity: 79500, status: 'Overloaded' },
  { _id: 'w_3', name: 'Aero-Logistics Hub', location: 'Frankfurt, DE', totalCapacity: 60000, usedCapacity: 15000, status: 'Active' },
  { _id: 'w_4', name: 'Pacific Gate Terminal', location: 'San Francisco, US', totalCapacity: 100000, usedCapacity: 45000, status: 'Active' }
];

const seedStorageSlots = [
  { _id: 's_slot_1', warehouseId: 'w_1', size: 1000, costPerMonth: 1200, status: 'Booked' },
  { _id: 's_slot_2', warehouseId: 'w_1', size: 2000, costPerMonth: 2200, status: 'Available' },
  { _id: 's_slot_3', warehouseId: 'w_2', size: 5000, costPerMonth: 5500, status: 'Booked' },
  { _id: 's_slot_4', warehouseId: 'w_3', size: 3000, costPerMonth: 2800, status: 'Available' }
];

const seedTrucks = [
  { _id: 't_1', licensePlate: 'TX-901-A', model: 'Tesla Semi v4 (Electric)', capacity: 25, usedCapacity: 18, status: 'Transit', currentLocation: 'Berlin, DE' },
  { _id: 't_2', licensePlate: 'T-102-FAIL', model: 'Thor Autonomous Rig (AI Reroute Demo)', capacity: 30, usedCapacity: 22, status: 'Breakdown', currentLocation: 'Nevada Highway 50' },
  { _id: 't_3', licensePlate: 'RV-505-E', model: 'Rivian Cargo Carrier (Electric)', capacity: 15, usedCapacity: 0, status: 'Idle', currentLocation: 'New York, US' },
  { _id: 't_4', licensePlate: 'T-205-HEAL', model: 'Volta Heavy Cruiser (Electric)', capacity: 35, usedCapacity: 0, status: 'Idle', currentLocation: 'Utah Border Depot' }
];

const seedDrivers = [
  { _id: 'd_1', name: 'Aiden Vance', licenseNumber: 'DL-99081-A', status: 'On Trip', assignedTruckId: 't_1' },
  { _id: 'd_2', name: 'Autonomous Core AI', licenseNumber: 'AI-CORE-001', status: 'Off Duty', assignedTruckId: 't_2' },
  { _id: 'd_3', name: 'Elena Rostova', licenseNumber: 'DL-77201-B', status: 'Available', assignedTruckId: 't_3' },
  { _id: 'd_4', name: 'Marcus Brody', licenseNumber: 'DL-11092-C', status: 'Available', assignedTruckId: 't_4' }
];

const seedShipments = [
  { _id: 's_1', trackingNumber: 'S-401', cargoWeight: 8, status: 'Pending Reroute', sourceWarehouseId: 'w_4', destinationWarehouseId: 'w_2', eta: '4h 15m', assignedTruckId: 't_2' },
  { _id: 's_2', trackingNumber: 'S-402', cargoWeight: 18, status: 'In Transit', sourceWarehouseId: 'w_3', destinationWarehouseId: 'w_1', eta: '18h 30m', assignedTruckId: 't_1' },
  { _id: 's_3', trackingNumber: 'S-403', cargoWeight: 12, status: 'Delivered', sourceWarehouseId: 'w_1', destinationWarehouseId: 'w_3', eta: 'Delivered', assignedTruckId: 't_3' }
];

const seedBookings = [
  { _id: 'b_1', userId: 'u_4', itemType: 'Warehouse', itemId: 'w_1', spaceBooked: 1000, date: '2026-06-15', cost: 1200 },
  { _id: 'b_2', userId: 'u_4', itemType: 'Truck', itemId: 't_1', spaceBooked: 5, date: '2026-06-16', cost: 750 }
];

const seedRoutes = [
  {
    _id: 'r_1',
    name: 'Trans-Pacific Cyber-Way',
    source: 'San Francisco, US',
    destination: 'Tokyo, JP',
    distance: 8200,
    coordinates: [[37.7749, -122.4194], [35.6762, 139.6503]],
    trafficScore: 12,
    safetyScore: 98,
    carbonEmission: 2450
  },
  {
    _id: 'r_2',
    name: 'Nevada-Utah Corridor',
    source: 'San Francisco, US',
    destination: 'New York, US',
    distance: 4120,
    coordinates: [[37.7749, -122.4194], [39.0902, -114.668], [40.7608, -111.891], [40.7128, -74.006]],
    trafficScore: 78,
    safetyScore: 45, // Low safety score triggers theft risk alert
    carbonEmission: 980
  },
  {
    _id: 'r_3',
    name: 'Euro-Express High-Route',
    source: 'Frankfurt, DE',
    destination: 'Tokyo, JP',
    distance: 9300,
    coordinates: [[50.1109, 8.6821], [35.6762, 139.6503]],
    trafficScore: 24,
    safetyScore: 95,
    carbonEmission: 2890
  }
];

const seedCarbonReports = [
  { _id: 'c_rep_1', shipmentId: 's_3', co2Saved: 320, fuelUsed: 110, treesEquivalent: 15 },
  { _id: 'c_rep_2', shipmentId: 's_2', co2Saved: 150, fuelUsed: 420, treesEquivalent: 7 }
];

const seedDelayReports = [
  { _id: 'd_rep_1', shipmentId: 's_1', delayMinutes: 240, reason: 'Vehicle failure (Coolant Leak & Alternator Malfunction)', riskScore: 'Red' },
  { _id: 'd_rep_2', shipmentId: 's_2', delayMinutes: 15, reason: 'Slight highway congestion', riskScore: 'Green' }
];

const seedAIRecommendations = [
  { _id: 'ai_rec_1', type: 'Rerouting', description: 'Reassign Shipment S-401 from disabled Truck T-102 to Truck T-205. Divert route via Interstate 80 to bypass Nevada blockage, saving 250 minutes.', costImpact: -180, carbonImpact: 12, status: 'Pending' },
  { _id: 'ai_rec_2', type: 'Storage Match', description: 'Consolidate warehouse W-2 overflow (500 sq ft) to W-4 storage slot s_slot_4 to minimize holding cost.', costImpact: 450, carbonImpact: 0, status: 'Pending' }
];

const seedNotifications = [
  { _id: 'n_1', title: 'SYSTEM ALARM', message: 'Truck T-102 reported drivetrain breakdown on Nevada Highway 50. Cargo S-401 is stranded.', type: 'critical', read: false },
  { _id: 'n_2', title: 'Capacity Warning', message: 'Warehouse Quantum Distribution Center (W-2) reached 99.3% capacity threshold.', type: 'warning', read: false },
  { _id: 'n_3', title: 'Route Complete', message: 'Shipment S-403 successfully delivered by Truck T-3 to Aero-Logistics Hub.', type: 'success', read: true }
];

// Initialize Memory DB Export Object
export const memoryDb = {
  User: new MemoryCollection('User', seedUsers),
  Warehouse: new MemoryCollection('Warehouse', seedWarehouses),
  StorageSlot: new MemoryCollection('StorageSlot', seedStorageSlots),
  Truck: new MemoryCollection('Truck', seedTrucks),
  Driver: new MemoryCollection('Driver', seedDrivers),
  Shipment: new MemoryCollection('Shipment', seedShipments),
  Booking: new MemoryCollection('Booking', seedBookings),
  Route: new MemoryCollection('Route', seedRoutes),
  CarbonReport: new MemoryCollection('CarbonReport', seedCarbonReports),
  DelayReport: new MemoryCollection('DelayReport', seedDelayReports),
  AIRecommendation: new MemoryCollection('AIRecommendation', seedAIRecommendations),
  Notification: new MemoryCollection('Notification', seedNotifications)
};

export default memoryDb;
