import React from 'react';
import { useQuery } from 'urql';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  FileCheck, 
  FileWarning, 
  DollarSign, 
  Clock 
} from 'lucide-react';

const ANALYTICS_QUERY = `
  query GetAnalytics {
    claim837Analytics {
      total
      processed
      denied
      paid
    }
    claim837RevenueAnalytics {
      totalRevenue
    }
  }
`;

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-gray-900 border border-gray-800 p-6 rounded-3xl shadow-xl hover:border-gray-700 transition-all group"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl bg-${color}-500/10 border border-${color}-500/20 text-${color}-400 group-hover:scale-110 transition-transform`}>
        <Icon size={24} />
      </div>
      <span className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1">
        <TrendingUp size={12} className="text-green-500" /> +12%
      </span>
    </div>
    <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
    <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
  </motion.div>
);

const Overview = () => {
  const [result] = useQuery({ query: ANALYTICS_QUERY });
  const { data, fetching, error } = result;

  if (fetching) return <div className="p-8 text-gray-400">Loading metrics...</div>;
  if (error) return <div className="p-8 text-red-400">Error loading analytics</div>;

  const stats = data?.claim837Analytics || { total: 0, processed: 0, denied: 0, paid: 0 };
  const revenue = data?.claim837RevenueAnalytics?.totalRevenue || 0;

  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Executive Overview</h1>
        <p className="text-gray-400">Real-time metrics from the insurance engine.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard title="Total Claims" value={stats.total} icon={Clock} color="blue" delay={0.1} />
        <StatCard title="Processed" value={stats.processed} icon={FileCheck} color="green" delay={0.2} />
        <StatCard title="Denied" value={stats.denied} icon={FileWarning} color="red" delay={0.3} />
        <StatCard title="Total Revenue" value={`$${revenue.toLocaleString()}`} icon={DollarSign} color="amber" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-6">Processing Velocity</h2>
          <div className="h-64 flex items-end gap-3 px-4">
            {[40, 70, 45, 90, 65, 80, 50, 60, 75, 40, 85, 95].map((h, i) => (
              <motion.div 
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: i * 0.05, duration: 0.8 }}
                className="flex-1 bg-gradient-to-t from-blue-600/20 to-blue-500 rounded-t-lg"
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest px-2">
            <span>Jan</span>
            <span>Jun</span>
            <span>Dec</span>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl flex flex-col items-center justify-center text-center">
          <div className="relative w-48 h-48 mb-8">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-800" />
              <motion.circle 
                cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                strokeDasharray="552.92"
                initial={{ strokeDashoffset: 552.92 }}
                animate={{ strokeDashoffset: 552.92 - (552.92 * 0.78) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="text-blue-500" 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-white">78%</span>
              <span className="text-xs font-bold text-gray-500 uppercase">Success Rate</span>
            </div>
          </div>
          <p className="text-gray-400 text-sm">Adjudication efficiency has improved by <span className="text-green-500 font-bold">+5%</span> this week.</p>
        </div>
      </div>
    </div>
  );
};

export default Overview;
