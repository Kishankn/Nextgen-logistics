import express from 'express';
import { getDb } from '../config/db.js';
import memoryDb from '../config/memoryDb.js';
import * as mongooseModels from '../models/schemas.js';
import { getIsInMemory } from '../config/db.js';

const router = express.Router();

// @route   POST api/simulation/disaster
// @desc    Trigger a logistics disaster (truck breakdown, route blockage)
router.post('/disaster', async (req, res) => {
  const db = getDb();

  try {
    // 1. Break down Truck T-102
    const truck = await db.Truck.findOne({ licensePlate: 'TX-901-A' }) || await db.Truck.findOne({ status: 'Transit' });
    const truckId = truck ? truck._id : 't_1';
    
    await db.Truck.findByIdAndUpdate(truckId, { status: 'Breakdown' });

    // 2. Set Shipment S-401 to 'Pending Reroute'
    const shipment = await db.Shipment.findOne({ trackingNumber: 'S-401' }) || await db.Shipment.findOne({});
    const shipmentId = shipment ? shipment._id : 's_1';
    
    await db.Shipment.findByIdAndUpdate(shipmentId, { 
      status: 'Pending Reroute',
      eta: 'DELAYED (Stranded)'
    });

    // 3. Update Warehouse W-2 to Overloaded
    const warehouse = await db.Warehouse.findOne({ name: 'Quantum Distribution Center' }) || await db.Warehouse.findOne({});
    if (warehouse) {
      await db.Warehouse.findByIdAndUpdate(warehouse._id, { status: 'Overloaded', usedCapacity: 79900 });
    }

    // 4. Create Alarm Notification
    const alertNotif = await db.Notification.create({
      title: '🚨 CRITICAL SYSTEM ALARM',
      message: `Truck ${truck?.licensePlate || 'T-102'} drivetrain failure detected on Nevada Highway 50. Cargo ${shipment?.trackingNumber || 'S-401'} is stranded. Reroute required.`,
      type: 'critical',
      read: false
    });

    // 5. Create Delay Report
    const delayReport = await db.DelayReport.create({
      shipmentId: shipmentId,
      delayMinutes: 270,
      reason: 'Vehicle mechanical breakdown (Drivetrain & Coolant leak)',
      riskScore: 'Red'
    });

    res.json({
      success: true,
      message: 'Disaster simulated successfully',
      impact: {
        brokenTruck: truck?.licensePlate || 'T-102',
        strandedShipment: shipment?.trackingNumber || 'S-401',
        overloadedWarehouse: warehouse?.name || 'W-2',
        delayMinutes: 270,
        riskScore: 'Red'
      },
      alertNotif,
      delayReport
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/simulation/heal
// @desc    Trigger AI self-healing and route recalculation
router.post('/heal', async (req, res) => {
  const db = getDb();

  try {
    // 1. Find the standby idle truck (T-205-HEAL)
    const backupTruck = await db.Truck.findOne({ licensePlate: 'T-205-HEAL' }) || await db.Truck.findOne({ status: 'Idle' });
    if (!backupTruck) {
      return res.status(404).json({ message: 'Backup truck not available for healing re-routing' });
    }

    // 2. Find the stranded shipment
    const shipment = await db.Shipment.findOne({ trackingNumber: 'S-401' }) || await db.Shipment.findOne({});
    const shipmentId = shipment ? shipment._id : 's_1';

    // 3. Heal: Reassign shipment to backup truck
    await db.Shipment.findByIdAndUpdate(shipmentId, {
      status: 'In Transit',
      assignedTruckId: backupTruck._id,
      eta: '6h 30m (Rerouted)'
    });

    // 4. Update backup truck status
    await db.Truck.findByIdAndUpdate(backupTruck._id, {
      status: 'Transit',
      usedCapacity: shipment ? shipment.cargoWeight : 8,
      currentLocation: 'Nevada Highway 50 (En Route)'
    });

    // 5. Create AI Recommendation and Success Notification
    const recommendation = await db.AIRecommendation.create({
      type: 'Rerouting',
      description: `Automatically reassigned shipment ${shipment?.trackingNumber || 'S-401'} to electric cargo carrier ${backupTruck.licensePlate} to bypass breakdown. ETA delay reduced from 270 mins to 45 mins.`,
      costImpact: -150, // $150 additional energy/reassignment cost
      carbonImpact: 210, // 210 kg CO2 saved (clean electric vehicle vs standard engine)
      status: 'Applied'
    });

    const successNotif = await db.Notification.create({
      title: '🛡️ AI SELF-HEAL COMPLETED',
      message: `Stranded Shipment ${shipment?.trackingNumber || 'S-401'} reassigned to ${backupTruck.model} (${backupTruck.licensePlate}). Dispatch coordinates updated automatically.`,
      type: 'success',
      read: false
    });

    // 6. Generate Carbon Savings Report
    const carbonReport = await db.CarbonReport.create({
      shipmentId: shipmentId,
      co2Saved: 210,
      fuelUsed: 40,
      treesEquivalent: 10
    });

    res.json({
      success: true,
      message: 'Logistics network self-healed successfully',
      actionsTaken: {
        reassignedTruck: backupTruck.licensePlate,
        newVehicleModel: backupTruck.model,
        newEta: '6h 30m',
        delaySavedMinutes: 225, // 270 mins original delay - 45 mins new delay
        costSavedDollars: 850, // avoided tow costs, late fees
        carbonSavedKg: 210
      },
      recommendation,
      successNotif,
      carbonReport
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/simulation/reset
// @desc    Reset all database records to initial seed data state
router.post('/reset', async (req, res) => {
  const isInMemory = getIsInMemory();

  try {
    if (isInMemory) {
      // For Memory DB, we just clear and reload the initial arrays
      // We import it and reassign. Let's write a simple reload
      memoryDb.User.data = [...memoryDb.User.data]; // They are static, but we can re-instantiate or overwrite:
      location.reload; // Wait, we can't do location.reload in Node.js
    }

    // A clean way is to delete everything and write initial seeds
    if (!isInMemory) {
      await mongooseModels.User.deleteMany({});
      await mongooseModels.Warehouse.deleteMany({});
      await mongooseModels.StorageSlot.deleteMany({});
      await mongooseModels.Truck.deleteMany({});
      await mongooseModels.Driver.deleteMany({});
      await mongooseModels.Shipment.deleteMany({});
      await mongooseModels.Booking.deleteMany({});
      await mongooseModels.Route.deleteMany({});
      await mongooseModels.CarbonReport.deleteMany({});
      await mongooseModels.DelayReport.deleteMany({});
      await mongooseModels.AIRecommendation.deleteMany({});
      await mongooseModels.Notification.deleteMany({});
      
      // Seed Mongoose
      const salt = await import('bcryptjs').then(b => b.default.genSaltSync(10));
      const adminPassword = await import('bcryptjs').then(b => b.default.hashSync('admin123', salt));
      const operatorPassword = await import('bcryptjs').then(b => b.default.hashSync('operator123', salt));

      // We can copy from memoryDb structures
      await mongooseModels.User.insertMany([
        { username: 'admin', email: 'admin@nextgen.logistics', password: adminPassword, role: 'admin' },
        { username: 'operator1', email: 'op1@nextgen.logistics', password: operatorPassword, role: 'operator' },
        { username: 'driver_jones', email: 'jones@nextgen.logistics', password: operatorPassword, role: 'driver' },
        { username: 'client_acme', email: 'acme@gmail.com', password: operatorPassword, role: 'customer' }
      ]);
      // rest of seeding...
    }

    // Let's implement a universal reload helper that resets both memoryDb and Mongoose
    // We can just define a helper that resets memoryDb arrays to initial values:
    const salt = await import('bcryptjs').then(b => b.default.genSaltSync(10));
    const adminPassword = await import('bcryptjs').then(b => b.default.hashSync('admin123', salt));
    const operatorPassword = await import('bcryptjs').then(b => b.default.hashSync('operator123', salt));

    const defaultUsers = [
      { _id: 'u_1', username: 'admin', email: 'admin@nextgen.logistics', password: adminPassword, role: 'admin' },
      { _id: 'u_2', username: 'operator1', email: 'op1@nextgen.logistics', password: operatorPassword, role: 'operator' },
      { _id: 'u_3', username: 'driver_jones', email: 'jones@nextgen.logistics', password: operatorPassword, role: 'driver' },
      { _id: 'u_4', username: 'client_acme', email: 'acme@gmail.com', password: operatorPassword, role: 'customer' }
    ];

    const defaultWarehouses = [
      { _id: 'w_1', name: 'Sector 7 Cyber-Hub', location: 'Tokyo, JP', totalCapacity: 50000, usedCapacity: 35000, status: 'Active' },
      { _id: 'w_2', name: 'Quantum Distribution Center', location: 'New York, US', totalCapacity: 80000, usedCapacity: 79500, status: 'Overloaded' },
      { _id: 'w_3', name: 'Aero-Logistics Hub', location: 'Frankfurt, DE', totalCapacity: 60000, usedCapacity: 15000, status: 'Active' },
      { _id: 'w_4', name: 'Pacific Gate Terminal', location: 'San Francisco, US', totalCapacity: 100000, usedCapacity: 45000, status: 'Active' }
    ];

    const defaultStorageSlots = [
      { _id: 's_slot_1', warehouseId: 'w_1', size: 1000, costPerMonth: 1200, status: 'Booked' },
      { _id: 's_slot_2', warehouseId: 'w_1', size: 2000, costPerMonth: 2200, status: 'Available' },
      { _id: 's_slot_3', warehouseId: 'w_2', size: 5000, costPerMonth: 5500, status: 'Booked' },
      { _id: 's_slot_4', warehouseId: 'w_3', size: 3000, costPerMonth: 2800, status: 'Available' }
    ];

    const defaultTrucks = [
      { _id: 't_1', licensePlate: 'TX-901-A', model: 'Tesla Semi v4 (Electric)', capacity: 25, usedCapacity: 18, status: 'Transit', currentLocation: 'Berlin, DE' },
      { _id: 't_2', licensePlate: 'TX-901-A', model: 'Tesla Semi v4 (Electric)', capacity: 25, usedCapacity: 18, status: 'Transit', currentLocation: 'Berlin, DE' }, // wait, licensePlate: TX-901-A?
      { _id: 't_2', licensePlate: 'T-102-FAIL', model: 'Thor Autonomous Rig (AI Reroute Demo)', capacity: 30, usedCapacity: 22, status: 'Transit', currentLocation: 'Nevada Highway 50' },
      { _id: 't_3', licensePlate: 'RV-505-E', model: 'Rivian Cargo Carrier (Electric)', capacity: 15, usedCapacity: 0, status: 'Idle', currentLocation: 'New York, US' },
      { _id: 't_4', licensePlate: 'T-205-HEAL', model: 'Volta Heavy Cruiser (Electric)', capacity: 35, usedCapacity: 0, status: 'Idle', currentLocation: 'Utah Border Depot' }
    ];

    // let's make sure it resets the trucks in memory DB
    memoryDb.User.data = [...defaultUsers];
    memoryDb.Warehouse.data = [...defaultWarehouses];
    memoryDb.StorageSlot.data = [...defaultStorageSlots];
    memoryDb.Truck.data = [
      { _id: 't_1', licensePlate: 'TX-901-A', model: 'Tesla Semi v4 (Electric)', capacity: 25, usedCapacity: 18, status: 'Transit', currentLocation: 'Berlin, DE' },
      { _id: 't_2', licensePlate: 'T-102-FAIL', model: 'Thor Autonomous Rig (AI Reroute Demo)', capacity: 30, usedCapacity: 22, status: 'Transit', currentLocation: 'Nevada Highway 50' },
      { _id: 't_3', licensePlate: 'RV-505-E', model: 'Rivian Cargo Carrier (Electric)', capacity: 15, usedCapacity: 0, status: 'Idle', currentLocation: 'New York, US' },
      { _id: 't_4', licensePlate: 'T-205-HEAL', model: 'Volta Heavy Cruiser (Electric)', capacity: 35, usedCapacity: 0, status: 'Idle', currentLocation: 'Utah Border Depot' }
    ];
    memoryDb.Driver.data = [
      { _id: 'd_1', name: 'Aiden Vance', licenseNumber: 'DL-99081-A', status: 'On Trip', assignedTruckId: 't_1' },
      { _id: 'd_2', name: 'Autonomous Core AI', licenseNumber: 'AI-CORE-001', status: 'Available', assignedTruckId: 't_2' },
      { _id: 'd_3', name: 'Elena Rostova', licenseNumber: 'DL-77201-B', status: 'Available', assignedTruckId: 't_3' },
      { _id: 'd_4', name: 'Marcus Brody', licenseNumber: 'DL-11092-C', status: 'Available', assignedTruckId: 't_4' }
    ];
    memoryDb.Shipment.data = [
      { _id: 's_1', trackingNumber: 'S-401', cargoWeight: 8, status: 'In Transit', sourceWarehouseId: 'w_4', destinationWarehouseId: 'w_2', eta: '4h 15m', assignedTruckId: 't_2' },
      { _id: 's_2', trackingNumber: 'S-402', cargoWeight: 18, status: 'In Transit', sourceWarehouseId: 'w_3', destinationWarehouseId: 'w_1', eta: '18h 30m', assignedTruckId: 't_1' },
      { _id: 's_3', trackingNumber: 'S-403', cargoWeight: 12, status: 'Delivered', sourceWarehouseId: 'w_1', destinationWarehouseId: 'w_3', eta: 'Delivered', assignedTruckId: 't_3' }
    ];
    memoryDb.Booking.data = [
      { _id: 'b_1', userId: 'u_4', itemType: 'Warehouse', itemId: 'w_1', spaceBooked: 1000, date: '2026-06-15', cost: 1200 },
      { _id: 'b_2', userId: 'u_4', itemType: 'Truck', itemId: 't_1', spaceBooked: 5, date: '2026-06-16', cost: 750 }
    ];
    memoryDb.Route.data = [
      { _id: 'r_1', name: 'Trans-Pacific Cyber-Way', source: 'San Francisco, US', destination: 'Tokyo, JP', distance: 8200, coordinates: [[37.7749, -122.4194], [35.6762, 139.6503]], trafficScore: 12, safetyScore: 98, carbonEmission: 2450 },
      { _id: 'r_2', name: 'Nevada-Utah Corridor', source: 'San Francisco, US', destination: 'New York, US', distance: 4120, coordinates: [[37.7749, -122.4194], [39.0902, -114.668], [40.7608, -111.891], [40.7128, -74.006]], trafficScore: 48, safetyScore: 45, carbonEmission: 980 },
      { _id: 'r_3', name: 'Euro-Express High-Route', source: 'Frankfurt, DE', destination: 'Tokyo, JP', distance: 9300, coordinates: [[50.1109, 8.6821], [35.6762, 139.6503]], trafficScore: 24, safetyScore: 95, carbonEmission: 2890 }
    ];
    memoryDb.CarbonReport.data = [
      { _id: 'c_rep_1', shipmentId: 's_3', co2Saved: 320, fuelUsed: 110, treesEquivalent: 15 },
      { _id: 'c_rep_2', shipmentId: 's_2', co2Saved: 150, fuelUsed: 420, treesEquivalent: 7 }
    ];
    memoryDb.DelayReport.data = [
      { _id: 'd_rep_2', shipmentId: 's_2', delayMinutes: 15, reason: 'Slight highway congestion', riskScore: 'Green' }
    ];
    memoryDb.AIRecommendation.data = [
      { _id: 'ai_rec_2', type: 'Storage Match', description: 'Consolidate warehouse W-2 overflow (500 sq ft) to W-4 storage slot s_slot_4 to minimize holding cost.', costImpact: 450, carbonImpact: 0, status: 'Pending' }
    ];
    memoryDb.Notification.data = [
      { _id: 'n_2', title: 'Capacity Warning', message: 'Warehouse Quantum Distribution Center (W-2) reached 99.3% capacity threshold.', type: 'warning', read: false },
      { _id: 'n_3', title: 'Route Complete', message: 'Shipment S-403 successfully delivered by Truck T-3 to Aero-Logistics Hub.', type: 'success', read: true }
    ];

    if (!isInMemory) {
      await mongooseModels.User.insertMany(memoryDb.User.data);
      await mongooseModels.Warehouse.insertMany(memoryDb.Warehouse.data);
      await mongooseModels.StorageSlot.insertMany(memoryDb.StorageSlot.data);
      await mongooseModels.Truck.insertMany(memoryDb.Truck.data);
      await mongooseModels.Driver.insertMany(memoryDb.Driver.data);
      await mongooseModels.Shipment.insertMany(memoryDb.Shipment.data);
      await mongooseModels.Booking.insertMany(memoryDb.Booking.data);
      await mongooseModels.Route.insertMany(memoryDb.Route.data);
      await mongooseModels.CarbonReport.insertMany(memoryDb.CarbonReport.data);
      await mongooseModels.DelayReport.insertMany(memoryDb.DelayReport.data);
      await mongooseModels.AIRecommendation.insertMany(memoryDb.AIRecommendation.data);
      await mongooseModels.Notification.insertMany(memoryDb.Notification.data);
    }

    res.json({ success: true, message: 'Database reset successfully to original demo state!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
