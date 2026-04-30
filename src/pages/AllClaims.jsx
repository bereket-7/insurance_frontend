import React from 'react';
import { useQuery } from 'urql';
import { motion } from 'framer-motion';
import { 
  Database, 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ExternalLink 
} from 'lucide-react';

const GET_ALL_CLAIMS = `
  query GetAllClaims {
    claim837List {
      id
      claimIdentifier
      patientControlNumber
      totalClaimCharge
      createdAt
      currentStatus {
        status
        statusReason
        totalPaid
      }
    }
  }
`;

const AllClaims = () => {
  const [result] = useQuery({ query: GET_ALL_CLAIMS });
  const [searchTerm, setSearchTerm] = React.useState('');

  const { data, fetching, error } = result;

  const claims = data?.claim837List || [];
  const filteredClaims = claims.filter(c => 
    c.claimIdentifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.patientControlNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PAID': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'DENIED': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'APPROVED': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default: return 'bg-gray-800 text-gray-400 border-gray-700';
    }
  };

  if (fetching) return <div className="p-8 text-gray-400 font-medium">Scanning insurance database...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Global Claims Registry</h1>
          <p className="text-gray-400">Complete audit trail of all 837 submissions and 835 responses.</p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input 
            type="text" 
            placeholder="Search all claims..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-gray-900 border border-gray-800 focus:border-blue-500/50 rounded-2xl py-4 pl-12 pr-6 outline-none text-white w-full md:w-80 transition-all shadow-xl"
          />
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800/50 border-b border-gray-800">
              <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Claim Identifier</th>
              <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Patient</th>
              <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Amount</th>
              <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
              <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredClaims.map((claim) => (
              <tr key={claim.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                <td className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-800 rounded-lg text-blue-400">
                      <Database size={16} />
                    </div>
                    <span className="font-bold text-white">{claim.claimIdentifier}</span>
                  </div>
                </td>
                <td className="p-6 text-gray-400 font-medium">{claim.patientControlNumber}</td>
                <td className="p-6">
                  <p className="font-bold text-white">${parseFloat(claim.totalClaimCharge).toFixed(2)}</p>
                  {claim.currentStatus?.totalPaid > 0 && (
                    <p className="text-xs text-green-500 font-medium">Paid: ${parseFloat(claim.currentStatus.totalPaid).toFixed(2)}</p>
                  )}
                </td>
                <td className="p-6">
                  <span className={`px-3 py-1 text-[10px] font-black rounded-full border uppercase tracking-widest ${getStatusStyle(claim.currentStatus?.status)}`}>
                    {claim.currentStatus?.status || 'INGESTED'}
                  </span>
                </td>
                <td className="p-6 text-right">
                  <button className="p-2 hover:bg-gray-700 text-gray-500 hover:text-white rounded-lg transition-all">
                    <ExternalLink size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllClaims;
