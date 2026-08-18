import express from 'express';
import { getDb } from '../config/db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// @route   GET api/marketplace/matching
// @desc    Match trucks and warehouses for a given cargo weight/size
router.get('/matching', async (req, res) => {
  const { weightTons, spaceSqFt } = req.query;
  const db = getDb();

  try {
    const weight = parseFloat(weightTons) || 0;
    const space = parseFloat(spaceSqFt) || 0;

    // Find trucks with enough remaining capacity
    const trucks = await db.Truck.find({ status: 'Idle' });
    const matchedTrucks = trucks.filter(t => (t.capacity - t.usedCapacity) >= weight);

    // Find warehouses with enough remaining space
    const warehouses = await db.Warehouse.find({ status: 'Active' });
    const matchedWarehouses = warehouses.filter(w => (w.totalCapacity - w.usedCapacity) >= space);

    res.json({
      matchedTrucks: matchedTrucks.map(t => ({
        id: t._id,
        licensePlate: t.licensePlate,
        model: t.model,
        availableCapacityTons: t.capacity - t.usedCapacity,
        location: t.currentLocation,
        estimatedCost: Math.round(t.capacity * 120 + 200) // simple cost estimation
      })),
      matchedWarehouses: matchedWarehouses.map(w => ({
        id: w._id,
        name: w.name,
        location: w.location,
        availableCapacitySqFt: w.totalCapacity - w.usedCapacity,
        estimatedCostPerSqFt: Math.round(15 + (w.usedCapacity / w.totalCapacity) * 30) // higher occupancy = higher price
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/marketplace/book
// @desc    Book a space inside a truck or warehouse
router.post('/book', verifyToken, async (req, res) => {
  const { itemType, itemId, spaceBooked, date } = req.body;
  const db = getDb();

  try {
    if (!itemType || !itemId || !spaceBooked || !date) {
      return res.status(400).json({ message: 'Missing booking details' });
    }

    const size = parseFloat(spaceBooked);
    let cost = 0;
    let name = '';

    if (itemType === 'Warehouse') {
      const warehouse = await db.Warehouse.findById(itemId);
      if (!warehouse) return res.status(404).json({ message: 'Warehouse not found' });
      
      const available = warehouse.totalCapacity - warehouse.usedCapacity;
      if (available < size) {
        return res.status(400).json({ message: `Insufficient capacity. Available: ${available} sq ft` });
      }

      cost = Math.round(size * 1.5 * 30); // $1.50 per sq ft per month
      name = warehouse.name;

      // Update warehouse capacity
      await db.Warehouse.findByIdAndUpdate(itemId, {
        $inc: { usedCapacity: size }
      });
    } else if (itemType === 'Truck') {
      const truck = await db.Truck.findById(itemId);
      if (!truck) return res.status(404).json({ message: 'Truck not found' });

      const available = truck.capacity - truck.usedCapacity;
      if (available < size) {
        return res.status(400).json({ message: `Insufficient capacity. Available: ${available} tons` });
      }

      cost = Math.round(size * 180); // $180 per ton
      name = truck.licensePlate;

      // Update truck capacity
      await db.Truck.findByIdAndUpdate(itemId, {
        $inc: { usedCapacity: size }
      });
    } else {
      return res.status(400).json({ message: 'Invalid booking type' });
    }

    // Create booking entry
    const booking = await db.Booking.create({
      userId: req.user.id,
      itemType,
      itemId,
      spaceBooked: size,
      date,
      cost
    });

    // Create info notification
    await db.Notification.create({
      title: 'Booking Confirmed',
      message: `Successfully booked ${size} ${itemType === 'Warehouse' ? 'sq ft' : 'tons'} in ${name} for $${cost}.`,
      type: 'info',
      read: false
    });

    res.status(201).json({
      message: 'Booking successfully confirmed!',
      booking
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
