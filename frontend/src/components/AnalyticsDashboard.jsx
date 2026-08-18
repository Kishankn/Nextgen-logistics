import React from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { BarChart2, Truck, Warehouse, DollarSign, BrainCircuit, Trees, ShieldCheck } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsDashboard({ stats = {} }) {
  // Extract stats or use robust defaults
  const totalShipments = stats.totalShipments || 1420;
  const totalTrucks = stats.totalTrucks || 48;
  const totalWarehouses = stats.totalWarehouses || 12;
  const revenue = stats.revenue || 428900;
  const aiDecisions = stats.aiDecisions || 982;
  const carbonSavings = stats.carbonSavings || 4850; // kg CO2
  const successRate = stats.successRate || 99.4; // %

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#8892b0',
          font: { family: 'Orbitron', size: 9 }
        }
      },
      tooltip: {
        backgroundColor: '#0a0a10',
        titleFont: { family: 'Orbitron' },
        bodyFont: { family: 'mono' },
        borderColor: 'rgba(0, 229, 255, 0.2)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#8892b0', font: { family: 'mono', size: 9 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#8892b0', font: { family: 'mono', size: 9 } }
      }
    }
  };

  // 1. Shipment Growth (Line Chart)
  const shipmentData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Shipment Volume',
      data: [820, 940, 1100, 1050, 1280, totalShipments],
      borderColor: '#00E5FF',
      backgroundColor: 'rgba(0, 229, 255, 0.05)',
      tension: 0.4,
      fill: true
    }]
  };

  // 2. Revenue Growth (Area Chart)
  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue ($)',
      data: [180000, 240000, 310000, 290000, 380000, revenue],
      borderColor: '#BD00FF',
      backgroundColor: 'rgba(189, 0, 255, 0.08)',
      tension: 0.3,
      fill: true
    }]
  };

  // 3. Truck & Warehouse Occupancy (Doughnut)
  const occupancyData = {
    labels: ['Sector 7 Tokyo', 'Quantum NY', 'Frankfurt', 'Pacific SF'],
    datasets: [{
      data: [70, 99.3, 25, 45],
      backgroundColor: [
        'rgba(0, 229, 255, 0.6)',
        'rgba(255, 0, 85, 0.6)',
        'rgba(189, 0, 255, 0.6)',
        'rgba(0, 255, 102, 0.6)'
      ],
      borderColor: '#06060c',
      borderWidth: 2
    }]
  };

  // 4. Carbon Savings Trend (Bar Chart)
  const carbonData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
    datasets: [{
      label: 'Carbon Saved (kg CO₂)',
      data: [420, 580, 690, 840, 980, 1340],
      backgroundColor: 'rgba(0, 255, 102, 0.5)',
      borderColor: '#00FF66',
      borderWidth: 1
    }]
  };

  const kpis = [
    { label: 'TOTAL SHIPMENTS', val: totalShipments.toLocaleString(), color: 'text-cyber-blue', shadow: 'shadow-cyber-blue', icon: BarChart2, desc: '+18.4% from last month' },
    { label: 'ACTIVE FLEET', val: `${totalTrucks} Units`, color: 'text-cyber-purple', shadow: 'shadow-cyber-purple', icon: Truck, desc: '92% utilization rate' },
    { label: 'WAREHOUSE CENTERS', val: `${totalWarehouses} Hubs`, color: 'text-cyber-pink', shadow: 'shadow-cyber-pink', icon: Warehouse, desc: '67.4% average fill' },
    { label: 'REVENUE MATRICS', val: `$${revenue.toLocaleString()}`, color: 'text-cyber-green', shadow: 'shadow-cyber-green', icon: DollarSign, desc: '+22.1% profit margin' },
    { label: 'AI DECISIONS', val: `${aiDecisions} Repairs`, color: 'text-cyber-blue', shadow: 'shadow-cyber-blue', icon: BrainCircuit, desc: 'Self-healed disruptions' },
    { label: 'CARBON INTEL', val: `${carbonSavings.toLocaleString()} kg`, color: 'text-cyber-green', shadow: 'shadow-cyber-green', icon: Trees, desc: `Equiv. ${Math.ceil(carbonSavings / 22)} trees saved` },
    { label: 'SUCCESS RATE', val: `${successRate}%`, color: 'text-cyber-purple', shadow: 'shadow-cyber-purple', icon: ShieldCheck, desc: 'Zero human touch' }
  ];

  return (
    <div className="space-y-6">
      
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx} 
              className={`glass-panel p-4 rounded-xl border border-cyber-border transition-all duration-300 hover:scale-[1.02] hover:${kpi.shadow} relative overflow-hidden`}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-[10px] font-orbitron font-semibold tracking-wider text-gray-500">{kpi.label}</p>
                  <h3 className={`text-lg font-orbitron font-black ${kpi.color}`}>{kpi.val}</h3>
                </div>
                <div className="p-2 bg-white/5 rounded border border-white/5">
                  <Icon className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              <p className="text-[9px] text-gray-500 font-mono mt-2">{kpi.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Shipment Growth Chart */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border h-80 flex flex-col justify-between">
          <h4 className="font-orbitron font-bold text-xs tracking-widest text-white mb-2">
            GLOBAL SHIPMENT VELOCITY
          </h4>
          <div className="h-64">
            <Line data={shipmentData} options={chartOptions} />
          </div>
        </div>

        {/* Revenue Growth Chart */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border h-80 flex flex-col justify-between">
          <h4 className="font-orbitron font-bold text-xs tracking-widest text-white mb-2">
            REVENUE LOGISTICS MATRIX
          </h4>
          <div className="h-64">
            <Line data={revenueData} options={chartOptions} />
          </div>
        </div>

        {/* Warehouse Occupancy Doughnut */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border h-80 flex flex-col justify-between">
          <h4 className="font-orbitron font-bold text-xs tracking-widest text-white mb-2">
            WAREHOUSE OCCUPANCY INDEX
          </h4>
          <div className="h-64">
            <Doughnut 
              data={occupancyData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right',
                    labels: {
                      color: '#8892b0',
                      font: { family: 'Orbitron', size: 9 }
                    }
                  }
                }
              }} 
            />
          </div>
        </div>

        {/* Carbon Reduction Savings Bar */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border h-80 flex flex-col justify-between">
          <h4 className="font-orbitron font-bold text-xs tracking-widest text-white mb-2">
            CARBON intelligence EMISSIONS SAVED
          </h4>
          <div className="h-64">
            <Bar data={carbonData} options={chartOptions} />
          </div>
        </div>

      </div>
    </div>
  );
}
