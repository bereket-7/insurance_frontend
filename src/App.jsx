import React from 'react';
import { useQuery, useMutation } from 'urql';
import { 
  ClipboardList, 
  CheckCircle, 
  XCircle, 
  User, 
  CreditCard, 
  RefreshCw, 
  ShieldCheck 
} from 'lucide-react';

const GET_PENDING_CLAIMS = `
  query GetPendingClaims {
    claim837List(filters: { statusIn: ["PARSED", "VALIDATED"] }) {
      id
      claimIdentifier
      totalClaimCharge
      patientControlNumber
      createdAt
      currentStatus {
        status
        statusReason
        totalPaid
        totalAllowed
        payerName
      }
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

function App() {
  const [result, reexecute] = useQuery({ query: GET_PENDING_CLAIMS });
  const [adjudicateResult, adjudicate] = useMutation(ADJUDICATE_CLAIM);

  const { data, fetching, error } = result;

  const handleAdjudicate = async (claimId, action) => {
    const res = await adjudicate({
      input: {
        claimId: claimId,
        action: action,
        reason: action === 'APPROVE' ? 'Approved via Dashboard' : 'Denied via Dashboard',
        totalAllowed: action === 'APPROVE' ? null : 0 // Adjudication service handles defaults or specific amounts
      }
    });
    
    if (res.data?.adjudicateClaim?.success) {
      reexecute({ requestPolicy: 'network-only' });
    } else {
      alert(res.data?.adjudicateClaim?.message || 'Error adjudicating claim');
    }
  };

  if (fetching) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <RefreshCw className="animate-spin mr-2" /> Loading pending claims...
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-red-500">
      Error: {error.message}
    </div>
  );

  const claims = data?.claim837List || [];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-8 font-sans">
      <header className="max-w-6xl mx-auto mb-12 flex justify-between items-center bg-gray-900 p-6 rounded-2xl shadow-2xl border border-gray-800">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-500/20">
            <ShieldCheck size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Insurance Officer</h1>
            <p className="text-gray-400">Claim Management Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-full border border-gray-700">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-sm font-medium text-gray-300">Live Backend Stream</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <ClipboardList className="text-blue-500" />
          <h2 className="text-xl font-semibold">Pending Adjudication ({claims.length})</h2>
        </div>

        {claims.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-20 text-center flex flex-col items-center">
            <div className="bg-gray-800 p-6 rounded-full mb-6">
              <CheckCircle size={48} className="text-gray-600" />
            </div>
            <h3 className="text-2xl font-medium text-gray-300">All caught up!</h3>
            <p className="text-gray-500 mt-2 max-w-sm">No claims are currently pending adjudication. High five!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {claims.map((claim) => (
              <div 
                key={claim.id} 
                className="group bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 shadow-xl"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <span className="px-3 py-1 bg-gray-800 text-blue-400 text-xs font-bold rounded-full uppercase tracking-widest border border-gray-700">
                      {claim.claimIdentifier}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(claim.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700">
                        <User size={20} className="text-gray-400" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-tight">Patient Control</p>
                        <p className="font-medium text-gray-200">{claim.patientControlNumber}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700">
                        <CreditCard size={20} className="text-gray-400" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-tight">Billed Amount</p>
                        <p className="text-2xl font-bold text-white">${parseFloat(claim.totalClaimCharge).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-800/50">
                    <button 
                      onClick={() => handleAdjudicate(claim.id, 'APPROVE')}
                      disabled={adjudicateResult.fetching}
                      className="flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-900/40 disabled:opacity-50"
                    >
                      <CheckCircle size={18} />
                      Approve
                    </button>
                    <button 
                      onClick={() => handleAdjudicate(claim.id, 'DENY')}
                      disabled={adjudicateResult.fetching}
                      className="flex items-center justify-center gap-2 py-3 bg-gray-800 hover:bg-red-900 text-white font-bold rounded-xl transition-all border border-gray-700 hover:border-red-500 disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Deny
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
