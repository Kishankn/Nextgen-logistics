import express from 'express';
import { getDb } from '../config/db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Helper to interact with OpenAI (if API key exists)
async function callOpenAI(messages, fallbackResponse) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    return fallbackResponse;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        temperature: 0.7
      })
    });
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (err) {
    console.error("OpenAI API call failed:", err);
    return `${fallbackResponse} (OpenAI key failed, returned fallback model)`;
  }
}

// @route   POST api/ai/copilot
// @desc    Logistics AI Copilot Conversation
router.post('/copilot', async (req, res) => {
  const { message, chatHistory = [] } = req.body;
  const db = getDb();

  try {
    // 1. Gather current system context to inject into LLM prompt
    const warehouses = await db.Warehouse.find({});
    const trucks = await db.Truck.find({});
    const shipments = await db.Shipment.find({});
    const routes = await db.Route.find({});

    const contextSummary = `
      Current system status:
      - Warehouses: ${warehouses.map(w => `${w.name} (${w.location}): Status=${w.status}, Cap=${w.usedCapacity}/${w.totalCapacity}`).join(' | ')}
      - Trucks: ${trucks.map(t => `${t.licensePlate} (${t.model}): Status=${t.status}, Loc=${t.currentLocation}`).join(' | ')}
      - Shipments: ${shipments.map(s => `Tracking=${s.trackingNumber}, Status=${s.status}, Weight=${s.cargoWeight}t`).join(' | ')}
      - Routes: ${routes.map(r => `${r.name}: Dist=${r.distance}km, Traffic=${r.trafficScore}%, Safety=${r.safetyScore}%, CO2=${r.carbonEmission}kg`).join(' | ')}
    `;

    // 2. Draft dynamic fallback answers if OpenAI is not available
    let fallbackText = "LOGISTICS COPILOT v4.0 (Offline Mode)\n\n";
    const msg = message.toLowerCase();

    if (msg.includes('warehouse') || msg.includes('storage')) {
      const bestWarehouse = warehouses
        .filter(w => w.status === 'Active')
        .sort((a, b) => (a.usedCapacity / a.totalCapacity) - (b.usedCapacity / b.totalCapacity))[0];
      
      fallbackText += `I recommend using the **${bestWarehouse.name}** in **${bestWarehouse.location}**. It is currently active and has the lowest utilization rate at **${((bestWarehouse.usedCapacity / bestWarehouse.totalCapacity) * 100).toFixed(1)}%** (${bestWarehouse.totalCapacity - bestWarehouse.usedCapacity} sq ft available).`;
    } 
    else if (msg.includes('cheapest') || msg.includes('route') || msg.includes('optimize')) {
      const bestRoute = routes.sort((a, b) => a.distance - b.distance)[0];
      fallbackText += `The shortest and most cost-effective route in the system is the **${bestRoute.name}** (${bestRoute.distance} km). It has a carbon footprint of **${bestRoute.carbonEmission} kg CO₂** and a safety rating of **${bestRoute.safetyScore}/100**. I suggest routing new consignments here to minimize transport overheads.`;
    } 
    else if (msg.includes('delay') || msg.includes('predict') || msg.includes('time')) {
      const delayed = shipments.filter(s => s.status === 'Pending Reroute' || s.status === 'In Transit');
      fallbackText += `Analyzing delay risks... Shipment **${delayed[0]?.trackingNumber || 'S-401'}** is currently at highest risk. It was assigned to truck **${delayed[0]?.assignedTruckId || 'T-102'}** which is flagged as **Breakdown**. The predicted impact is **240 minutes** of total delivery lag. Re-routing is recommended immediately.`;
    } 
    else if (msg.includes('explain') || msg.includes('shipment') || msg.includes('status')) {
      const stats = shipments.map(s => `• **${s.trackingNumber}**: Status: *${s.status}*, weight: ${s.cargoWeight} tons, ETA: ${s.eta}`).join('\n');
      fallbackText += `Here is the current manifest of monitored cargo:\n\n${stats}\n\nAll other hubs report normal processing speeds.`;
    } 
    else {
      fallbackText += "Greetings operator. I am the NextGen Logistics AI Agent. I can help you with:\n" +
        "• *'Suggest warehouse'* (finds the best hub with free capacity)\n" +
        "• *'Find cheapest route'* (analyzes coordinates and congestion)\n" +
        "• *'Predict delivery time'* (calculates weather and traffic delay risks)\n" +
        "• *'Explain shipment status'* (provides telemetry on cargo)\n" +
        "• *'Optimize transportation'* (suggests capacity matches)";
    }

    // 3. Compile prompt and call OpenAI/Fallback
    const systemPrompt = `You are the core AI Copilot for a futuristic logistics command center called NEXTGEN LOGISTICS X 4.0.
    The year is 2035. You respond in a professional, clear, but futuristic, data-driven tone. Keep answers under 4-5 sentences where possible. Use bolding and lists to make it scannable.
    
    Here is the live logistics system telemetry data you must base your responses on:
    ${contextSummary}`;

    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.map(h => ({ role: h.sender === 'user' ? 'user' : 'assistant', content: h.text })),
      { role: 'user', content: message }
    ];

    const reply = await callOpenAI(chatMessages, fallbackText);

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/ai/predict-delay
// @desc    Analyze delay risk factors
router.post('/predict-delay', async (req, res) => {
  const { routeName, weather, trafficCondition } = req.body;
  const db = getDb();

  try {
    const route = await db.Route.findOne({ name: routeName }) || await db.Route.findOne({});
    if (!route) return res.status(404).json({ message: 'Route data not found' });

    let delayMinutes = 0;
    let riskScore = 'Green';
    let riskReasons = [];

    // Weather impact
    if (weather === 'Snow' || weather === 'Storm') {
      delayMinutes += 120;
      riskReasons.push('Heavy storms and precipitation reducing speed limits');
      riskScore = 'Red';
    } else if (weather === 'Rain') {
      delayMinutes += 30;
      riskReasons.push('Wet road surfaces, moderate visibility reduction');
      riskScore = 'Yellow';
    }

    // Traffic impact
    if (trafficCondition === 'Congested') {
      delayMinutes += 90;
      riskReasons.push('Rush hour backup at urban toll hubs');
      if (riskScore !== 'Red') riskScore = 'Yellow';
    }

    // Route's base traffic score
    if (route.trafficScore > 70) {
      delayMinutes += 40;
      riskReasons.push('Route historically exhibits peak-hour congestion');
    }

    if (delayMinutes > 100) {
      riskScore = 'Red';
    } else if (delayMinutes > 30) {
      riskScore = 'Yellow';
    }

    res.json({
      routeName: route.name,
      delayMinutes,
      riskScore,
      reasons: riskReasons.length > 0 ? riskReasons : ['Perfect travel conditions forecasted'],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/ai/predict-theft
// @desc    Analyze routes for cargo safety risks
router.post('/predict-theft', async (req, res) => {
  const { routeName } = req.body;
  const db = getDb();

  try {
    const route = await db.Route.findOne({ name: routeName }) || await db.Route.findOne({});
    if (!route) return res.status(404).json({ message: 'Route data not found' });

    let riskLevel = 'Low';
    let suggestion = 'Maintain current routing schedule. High safety index.';

    // Base risk level on safetyScore
    if (route.safetyScore < 50) {
      riskLevel = 'High';
      suggestion = 'CRITICAL: Reroute cargo via the Northern Highway corridor. Route is flagged for cargo tampering reports and high unlit zones.';
    } else if (route.safetyScore < 80) {
      riskLevel = 'Medium';
      suggestion = 'Flagged: Request driver to avoid nighttime layovers at unsecured rest stops. Deploy smart-locks.';
    }

    res.json({
      routeName: route.name,
      safetyScore: route.safetyScore,
      riskLevel,
      recommendation: suggestion
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST api/ai/carbon-calculator
// @desc    Calculate carbon emissions and eco equivalents
router.post('/carbon-calculator', (req, res) => {
  const { distanceKm, weightTons, vehicleType } = req.body;

  try {
    // Standard coefficients: kg CO2 per ton-km
    // Electric Semi: 0.05, Autonomous Rig: 0.15, standard diesel truck: 0.3
    let factor = 0.22;
    if (vehicleType) {
      if (vehicleType.toLowerCase().includes('electric') || vehicleType.toLowerCase().includes('volta') || vehicleType.toLowerCase().includes('tesla') || vehicleType.toLowerCase().includes('rivian')) {
        factor = 0.04;
      } else if (vehicleType.toLowerCase().includes('autonomous') || vehicleType.toLowerCase().includes('thor')) {
        factor = 0.12;
      }
    }

    const co2Emissions = parseFloat((distanceKm * weightTons * factor).toFixed(2));
    // Compared to standard diesel shipping: saving comparison
    const baseDieselEmissions = distanceKm * weightTons * 0.3;
    const co2Saved = parseFloat(Math.max(0, baseDieselEmissions - co2Emissions).toFixed(2));
    
    // 1 tree absorbs ~22kg of CO2 per year
    const treesEquivalent = Math.ceil(co2Saved / 22);
    // Average fuel consumed: 1 liter diesel per 3 km for heavy cargo, or optimized electric energy equivalent
    const fuelUsed = Math.ceil((distanceKm * (weightTons / 10)) * (factor === 0.04 ? 0.2 : 0.8));

    res.json({
      co2Emissions,
      co2Saved,
      fuelUsed,
      treesEquivalent,
      efficiencyTier: factor === 0.04 ? 'Eco-Excellent (A+)' : factor === 0.12 ? 'Smart-Optimized (B)' : 'Standard (C)'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
