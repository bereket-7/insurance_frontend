import React from 'react';
import { useQuery, useMutation } from 'urql';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ClipboardList, 
  CheckCircle, 
  XCircle, 
  User, 
  CreditCard, 
  AlertCircle,
  MoreVertical,
  Search
} from 'lucide-react';

const GET_PENDING_CLAIMS = `
  query GetPendingClaims {
    claim837List(filters: { statusIn: ["PARSED", "VALIDATED", "RECEIVED"] }) {
      id
      claimIdentifier
      totalClaimCharge
      patientControlNumber
      createdAt
      currentStatus {
        status
        statusReason
      }
    }
  }
`;

const POLL_CLAIMS = `
  mutation PollClaims {
    pollIncomingClaims {
      success
      message
    }
  }
`;

const ADJUDICATE_CLAIM = `
  mutation Adjudicate($input: AdjudicateClaimInput!) {
    adjudicateClaim(input: $input) {
      success
      message
    }
  }
`;

const Claims = () => {
  const [result, reexecute] = useQuery({ query: GET_PENDING_CLAIMS });
  const [adjudicateResult, adjudicate] = useMutation(ADJUDICATE_CLAIM);
  const [pollResult, poll] = useMutation(POLL_CLAIMS);
  const [searchTerm, setSearchTerm] = React.useState('');

  const { data, fetching, error } = result;

  const handlePoll = async () => {
    try {
      const res = await poll({});
      if (res.data?.pollIncomingClaims?.success) {
        alert(res.data.pollIncomingClaims.message);
        reexecute({ requestPolicy: 'network-only' });
      } else {
        alert(`Polling failed: ${res.data?.pollIncomingClaims?.message || res.error?.message}`);
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleAdjudicate = async (claimId, action) => {
    try {
      const res = await adjudicate({
        input: {
          claimId: claimId,
          action: action,
          reason: action === 'APPROVE' ? 'Approved via Antigravity Dashboard' : 'Denied via Antigravity Dashboard'
        }
      });
      
      if (res.data?.adjudicateClaim?.success) {
        alert(`Claim ${action === 'APPROVE' ? 'Approved' : 'Denied'} successfully!`);
        reexecute({ requestPolicy: 'network-only' });
      } else {
        alert(`Failed to adjudicate: ${res.data?.adjudicateClaim?.message || res.error?.message || 'Unknown error'}`);
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const claims = data?.claim837List || [];
  const filteredClaims = claims.filter(c => 
    c.claimIdentifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.patientControlNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (fetching) return <div className="p-8 text-gray-400">Fetching claims stream...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Claim Queue</h1>
            <p className="text-gray-400">Manage incoming 837 submissions and trigger 835 dispatch.</p>
          </div>
          <button 
            onClick={handlePoll}
            disabled={pollResult.fetching}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-900/40 disabled:opacity-50"
          >
            <ClipboardList size={18} /> Sync Claims
          </button>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search Identifier..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-gray-900 border border-gray-800 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 rounded-2xl py-4 pl-12 pr-6 outline-none text-white w-full md:w-80 transition-all shadow-xl"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {filteredClaims.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-gray-900/50 border border-dashed border-gray-800 rounded-3xl p-20 text-center"
            >
              <AlertCircle size={48} className="mx-auto text-gray-600 mb-6" />
              <p className="text-xl font-medium text-gray-400">No matching claims found in queue.</p>
            </motion.div>
          ) : (
            filteredClaims.map((claim, idx) => (
              <motion.div
                key={claim.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:bg-gray-800/50 transition-all group shadow-lg"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 text-gray-400">
                      <ClipboardList size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg text-white">{claim.claimIdentifier}</h3>
                        <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-[10px] font-bold rounded uppercase tracking-wider border border-blue-500/20">
                          {claim.currentStatus?.status || 'PENDING'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 font-medium">Recipient ID: {claim.patientControlNumber}</p>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-12">
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 text-center">Billed Amount</p>
                      <p className="text-xl font-bold text-white">${parseFloat(claim.totalClaimCharge).toFixed(2)}</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleAdjudicate(claim.id, 'APPROVE')}
                        disabled={adjudicateResult.fetching}
                        className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-900/40 disabled:opacity-50"
                      >
                        <CheckCircle size={18} /> Approve
                      </button>
                      <button 
                        onClick={() => handleAdjudicate(claim.id, 'DENY')}
                        disabled={adjudicateResult.fetching}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-red-900 text-white font-bold rounded-xl transition-all border border-gray-700 hover:border-red-500 disabled:opacity-50"
                      >
                        <XCircle size={18} /> Deny
                      </button>
                      <button className="p-3 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl border border-gray-700 transition-all">
                        <MoreVertical size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Claims;
