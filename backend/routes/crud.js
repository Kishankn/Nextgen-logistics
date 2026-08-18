import express from 'express';
import { getDb } from '../config/db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

const collectionMap = {
  users: 'User',
  warehouses: 'Warehouse',
  storageslots: 'StorageSlot',
  trucks: 'Truck',
  drivers: 'Driver',
  shipments: 'Shipment',
  bookings: 'Booking',
  routes: 'Route',
  carbonreports: 'CarbonReport',
  delayreports: 'DelayReport',
  airecommendations: 'AIRecommendation',
  notifications: 'Notification'
};

// Middleware to get database model based on request parameter
function getModel(req, res, next) {
  const collection = req.params.collection.toLowerCase();
  const modelName = collectionMap[collection];
  
  if (!modelName) {
    return res.status(400).json({ message: `Invalid collection name: ${collection}` });
  }

  const db = getDb();
  const model = db[modelName];

  if (!model) {
    return res.status(500).json({ message: `Model ${modelName} not found in database configuration` });
  }

  req.dbModel = model;
  req.modelName = modelName;
  next();
}

// @route   GET api/crud/:collection
// @desc    Get all records in a collection
router.get('/:collection', getModel, async (req, res) => {
  try {
    const data = await req.dbModel.find({});
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET api/crud/:collection/:id
// @desc    Get a single record by ID
router.get('/:collection/:id', getModel, async (req, res) => {
  try {
    const item = await req.dbModel.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: `${req.modelName} item not found` });
    }
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/crud/:collection
// @desc    Create a new record in a collection
router.post('/:collection', verifyToken, getModel, async (req, res) => {
  try {
    const newItem = await req.dbModel.create(req.body);
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   PUT api/crud/:collection/:id
// @desc    Update a record in a collection
router.put('/:collection/:id', verifyToken, getModel, async (req, res) => {
  try {
    const updatedItem = await req.dbModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedItem) {
      return res.status(404).json({ message: `${req.modelName} item not found` });
    }
    res.json(updatedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   DELETE api/crud/:collection/:id
// @desc    Delete a record in a collection
router.delete('/:collection/:id', verifyToken, getModel, async (req, res) => {
  try {
    const deletedItem = await req.dbModel.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ message: `${req.modelName} item not found` });
    }
    res.json({ message: `${req.modelName} item deleted successfully`, deleted: deletedItem });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
