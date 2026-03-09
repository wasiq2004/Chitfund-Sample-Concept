import React, { useState, useEffect } from 'react';
import { ChevronLeft, Users, Calendar, Wallet, CheckCircle, Search, ArrowUpDown, Filter } from 'lucide-react';
import { ChitPlan, User } from '../types';

const API_URL = 'http://localhost:5000';

interface CategoryDetailProps {
  plan: ChitPlan;
  users: User[];
  onBack: () => void;
}

const CategoryDetail: React.FC<CategoryDetailProps> = ({ plan, users: initialUsers, onBack }) => {
  const [planUsers, setPlanUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('full_name');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  // Fetch users for this category from backend
  useEffect(() => {
    fetchCategoryUsers();
  }, [plan.id, searchTerm, sortBy, sortOrder]);

  const fetchCategoryUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: searchTerm,
        sortBy: sortBy,
        order: sortOrder
      });

      const response = await fetch(`${API_URL}/api/users/category/${plan.id}?${params}`);
      const data = await response.json();
      if (data.success) {
        setPlanUsers(data.data.map((user: any) => ({
          id: user.id.toString(),
          name: user.full_name,
          fullName: user.full_name,
          mobile: user.mobile,
          email: user.email,
          categoryId: user.category_id?.toString(),
          categoryName: user.category_name,
          enrollmentDate: user.enrollment_date,
          paymentStatus: user.payment_status === 'paid' ? 'Paid' : 'Unpaid'
        })));
      }
    } catch (error) {
      console.error('Error fetching category users:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePaymentStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Paid' ? 'unpaid' : 'paid';

    try {
      const response = await fetch(`${API_URL}/api/users/${userId}/payment-status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_status: newStatus })
      });

      const data = await response.json();
      if (data.success) {
        // Update local state with returned user data
        setPlanUsers(prev => prev.map(u =>
          u.id === userId
            ? { ...u, paymentStatus: data.data.payment_status === 'paid' ? 'Paid' : 'Unpaid' }
            : u
        ));
        alert(`Payment status updated to ${newStatus}!`);
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update payment status');
    }
  };

  const paidCount = planUsers.filter(u => u.paymentStatus === 'Paid').length;
  const paidPercent = planUsers.length > 0 ? Math.round((paidCount / planUsers.length) * 100) : 0;

  return (
    <div className="space-y-8 animate-in slide-in-from-left-4 duration-500 pb-12">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-brand-blue font-bold transition-colors group"
      >
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to All Plans
      </button>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Plan Summary Card */}
        <div className="lg:w-1/3 space-y-6">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
            <div className="bg-brand-blue p-6 text-white text-center">
              <h3 className="text-2xl font-bold">{plan.name}</h3>
              <p className="text-white/70 text-sm font-bold mt-1 uppercase tracking-widest">ID: {plan.id}</p>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Goal</p>
                  <p className="text-lg font-bold text-[#002b4a]">₹{plan.totalAmount.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Monthly</p>
                  <p className="text-lg font-bold text-[#002b4a]">₹{plan.monthlyDue.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm py-2 border-b border-gray-50">
                  <div className="flex items-center gap-3 text-gray-500 font-medium">
                    <Calendar size={18} />
                    <span>Duration</span>
                  </div>
                  <span className="font-bold text-[#002b4a]">{plan.durationValue} {plan.durationUnit}</span>
                </div>
                <div className="flex items-center justify-between text-sm py-2 border-b border-gray-50">
                  <div className="flex items-center gap-3 text-gray-500 font-medium">
                    <Users size={18} />
                    <span>Participants</span>
                  </div>
                  <span className="font-bold text-[#002b4a]">{planUsers.length} Enrolled</span>
                </div>
                <div className="flex items-center justify-between text-sm py-2 border-b border-gray-50">
                  <div className="flex items-center gap-3 text-gray-500 font-medium">
                    <CheckCircle size={18} />
                    <span>Paid (Month)</span>
                  </div>
                  <span className={`font-bold ${paidPercent === 100 ? 'text-green-600' : 'text-brand-orange'}`}>{paidPercent}%</span>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Description</p>
                <p className="text-sm text-gray-600 leading-relaxed font-medium">
                  {plan.description || "Active chit group managed under super-admin credentials with automated rotation cycle."}
                </p>
              </div>

              <button
                onClick={fetchCategoryUsers}
                className="w-full bg-brand-orange text-white font-extrabold py-4 rounded-2xl shadow-lg shadow-orange-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Refresh Data
              </button>
            </div>
          </div>
        </div>

        {/* Details and User List */}
        <div className="lg:w-2/3 space-y-8">
          {/* Progress Section */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h4 className="font-bold text-[#002b4a] text-lg mb-6 flex items-center gap-2">
              <Wallet size={20} className="text-brand-blue" />
              Monthly Collection Progress
            </h4>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span className="text-gray-500 uppercase tracking-wider">Payments Received</span>
                  <span className="text-brand-blue">{paidCount} / {planUsers.length}</span>
                </div>
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-blue transition-all duration-1000 ease-out rounded-full shadow-inner"
                    style={{ width: `${paidPercent}%` }}
                  ></div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Target Mo.</span>
                  <span className="text-xl font-extrabold text-[#002b4a]">₹{(planUsers.length * plan.monthlyDue).toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Received</span>
                  <span className="text-xl font-extrabold text-green-600">₹{(paidCount * plan.monthlyDue).toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Outstanding</span>
                  <span className="text-xl font-extrabold text-brand-orange">₹{((planUsers.length - paidCount) * plan.monthlyDue).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enrolled Users Table */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <h4 className="font-bold text-[#002b4a] flex items-center gap-2">
                <Users size={20} className="text-brand-blue" />
                Active Participants
              </h4>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-blue w-full sm:w-48"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-blue cursor-pointer"
                >
                  <option value="full_name">Name</option>
                  <option value="enrollment_date">Date</option>
                  <option value="payment_status">Status</option>
                </select>

                <button
                  onClick={() => setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC')}
                  className="p-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
                  title={`Sort ${sortOrder === 'ASC' ? 'Ascending' : 'Descending'}`}
                >
                  <ArrowUpDown size={16} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="text-center py-12 text-gray-400">Loading...</div>
              ) : (
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <tr>
                      <th className="px-8 py-4">Name & Contact</th>
                      <th className="px-8 py-4">Phone</th>
                      <th className="px-8 py-4">Enrolled On</th>
                      <th className="px-8 py-4 text-center">Current Status</th>
                      <th className="px-8 py-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {planUsers.length > 0 ? planUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-8 py-4">
                          <div className="font-bold text-[#002b4a]">{user.fullName || user.name}</div>
                          <div className="text-[10px] text-gray-400 font-bold mt-0.5 uppercase">{user.email || 'Email missing'}</div>
                        </td>
                        <td className="px-8 py-4 text-sm font-bold text-gray-600 tracking-tight">{user.mobile}</td>
                        <td className="px-8 py-4 text-sm font-medium text-gray-500">{user.enrollmentDate}</td>
                        <td className="px-8 py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${user.paymentStatus === 'Paid' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                            }`}>
                            {user.paymentStatus}
                          </span>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <button
                            onClick={() => togglePaymentStatus(user.id, user.paymentStatus)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all hover:scale-105 active:scale-95 ${user.paymentStatus === 'Paid'
                              ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                          >
                            {user.paymentStatus === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-8 py-16 text-center text-gray-400 italic">
                          No participants are currently enrolled in this specific plan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryDetail;
