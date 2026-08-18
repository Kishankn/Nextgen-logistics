import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'operator', 'driver', 'customer'], default: 'operator' }
}, { timestamps: true });

const WarehouseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  totalCapacity: { type: Number, required: true }, // in sq ft
  usedCapacity: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Overloaded', 'Maintenance'], default: 'Active' }
}, { timestamps: true });

const StorageSlotSchema = new mongoose.Schema({
  warehouseId: { type: String, required: true },
  size: { type: Number, required: true }, // in sq ft
  costPerMonth: { type: Number, required: true },
  status: { type: String, enum: ['Available', 'Booked'], default: 'Available' }
}, { timestamps: true });

const TruckSchema = new mongoose.Schema({
  licensePlate: { type: String, required: true, unique: true },
  model: { type: String, required: true },
  capacity: { type: Number, required: true }, // in tons
  usedCapacity: { type: Number, default: 0 },
  status: { type: String, enum: ['Idle', 'Transit', 'Breakdown', 'Maintenance'], default: 'Idle' },
  currentLocation: { type: String, required: true }
}, { timestamps: true });

const DriverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  licenseNumber: { type: String, required: true, unique: true },
  status: { type: String, enum: ['Available', 'On Trip', 'Off Duty'], default: 'Available' },
  assignedTruckId: { type: String, default: null }
}, { timestamps: true });

const ShipmentSchema = new mongoose.Schema({
  trackingNumber: { type: String, required: true, unique: true },
  cargoWeight: { type: Number, required: true }, // in tons
  status: { type: String, enum: ['Pending', 'In Transit', 'Pending Reroute', 'Delivered', 'Cancelled'], default: 'Pending' },
  sourceWarehouseId: { type: String, required: true },
  destinationWarehouseId: { type: String, required: true },
  eta: { type: String, required: true },
  assignedTruckId: { type: String, default: null }
}, { timestamps: true });

const BookingSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  itemType: { type: String, enum: ['Warehouse', 'Truck'], required: true },
  itemId: { type: String, required: true }, // Warehouse ID or Truck ID
  spaceBooked: { type: Number, required: true }, // sq ft or tons
  date: { type: String, required: true },
  cost: { type: Number, required: true }
}, { timestamps: true });

const RouteSchema = new mongoose.Schema({
  name: { type: String, required: true },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  distance: { type: Number, required: true }, // in km
  coordinates: { type: Array, default: [] }, // Array of [lat, lng]
  trafficScore: { type: Number, default: 0 }, // 0 to 100
  safetyScore: { type: Number, default: 100 }, // 0 to 100
  carbonEmission: { type: Number, default: 0 } // CO2 in kg
}, { timestamps: true });

const CarbonReportSchema = new mongoose.Schema({
  shipmentId: { type: String, required: true },
  co2Saved: { type: Number, required: true },
  fuelUsed: { type: Number, required: true },
  treesEquivalent: { type: Number, required: true }
}, { timestamps: true });

const DelayReportSchema = new mongoose.Schema({
  shipmentId: { type: String, required: true },
  delayMinutes: { type: Number, required: true },
  reason: { type: String, required: true },
  riskScore: { type: String, enum: ['Green', 'Yellow', 'Red'], default: 'Green' }
}, { timestamps: true });

const AIRecommendationSchema = new mongoose.Schema({
  type: { type: String, required: true }, // e.g., 'Rerouting', 'Storage Match', 'Eco Route'
  description: { type: String, required: true },
  costImpact: { type: Number, required: true }, // positive or negative
  carbonImpact: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Applied', 'Dismissed'], default: 'Pending' }
}, { timestamps: true });

const NotificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'warning', 'success', 'critical'], default: 'info' },
  read: { type: Boolean, default: false }
}, { timestamps: true });

export const User = mongoose.model('User', UserSchema);
export const Warehouse = mongoose.model('Warehouse', WarehouseSchema);
export const StorageSlot = mongoose.model('StorageSlot', StorageSlotSchema);
export const Truck = mongoose.model('Truck', TruckSchema);
export const Driver = mongoose.model('Driver', DriverSchema);
export const Shipment = mongoose.model('Shipment', ShipmentSchema);
export const Booking = mongoose.model('Booking', BookingSchema);
export const Route = mongoose.model('Route', RouteSchema);
export const CarbonReport = mongoose.model('CarbonReport', CarbonReportSchema);
export const DelayReport = mongoose.model('DelayReport', DelayReportSchema);
export const AIRecommendation = mongoose.model('AIRecommendation', AIRecommendationSchema);
export const Notification = mongoose.model('Notification', NotificationSchema);
