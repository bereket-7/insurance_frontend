import React from 'react';
import { useQuery } from 'urql';
import { motion } from 'framer-motion';
import { 
  Layers, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Hash, 
  Calendar,
  AlertCircle 
} from 'lucide-react';

const GET_BATCHES = `
  query GetBatches {
    claim837BatchList(limit: 50) {
      id
      batchId
      interchangeControlNo
      totalClaims
      status
      receivedAt
      processingCompletedAt
    }
  }
`;

const BatchesList = () => {
  const [result] = useQuery({ query: GET_BATCHES });
  const { data, fetching, error } = result;

  if (fetching) return <div className="p-8 text-gray-400 font-medium">Gathering EDI batches...</div>;

  const batches = data?.claim837BatchList || [];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">EDI Batch Stream</h1>
        <p className="text-gray-400">Monitoring high-volume 837/835 interchange files.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {batches.map((batch, idx) => (
          <motion.div 
            key={batch.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-gray-900 border border-gray-800 rounded-3xl p-8 hover:border-blue-500/30 transition-all shadow-xl group"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="bg-gray-800 p-4 rounded-2xl text-blue-400 border border-gray-700 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <Layers size={24} />
              </div>
              <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase tracking-widest ${
                batch.status === 'COMPLETED' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                {batch.status}
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Batch Identifier</p>
                  <p className="font-bold text-white text-lg">{batch.batchId}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Claim Count</p>
                  <p className="font-bold text-white text-lg">{batch.totalClaims}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-800/50">
                <div className="flex items-center gap-2">
                  <Hash size={14} className="text-gray-500" />
                  <span className="text-xs text-gray-400">Interchange: {batch.interchangeControlNo}</span>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <Calendar size={14} className="text-gray-500" />
                  <span className="text-xs text-gray-400">{new Date(batch.receivedAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold rounded-xl transition-all flex items-center justify-center gap-2">
                Download Log <ArrowUpRight size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default BatchesList;
