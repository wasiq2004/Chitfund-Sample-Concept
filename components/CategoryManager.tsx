
import React, { useState, useEffect } from 'react';
import { Plus, Search, MoreVertical, Filter, X, Calculator, AlertCircle } from 'lucide-react';
import { ChitPlan } from '../types';

interface CategoryManagerProps {
  categories: ChitPlan[];
  onAddCategory: (plan: ChitPlan) => void;
  onViewDetails: (id: string) => void;
  onDeleteCategory: (id: string) => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onAddCategory, onViewDetails, onDeleteCategory }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Modal Form State
  const [newPlan, setNewPlan] = useState<Partial<ChitPlan>>({
    name: '',
    totalAmount: 0,
    durationValue: 0,
    durationUnit: 'Months',
    status: 'Active',
    enrolledUsers: 0,
    monthlyDue: 0
  });

  // Auto-calculate suggestion but allow manual override
  useEffect(() => {
    if (newPlan.totalAmount && newPlan.durationValue && newPlan.durationValue > 0) {
      const suggested = Math.floor(newPlan.totalAmount / newPlan.durationValue);
      setNewPlan(prev => ({ ...prev, monthlyDue: suggested }));
    }
  }, [newPlan.totalAmount, newPlan.durationValue]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!newPlan.name) newErrors.name = "Plan name is required";
    if (!newPlan.totalAmount || newPlan.totalAmount <= 0) newErrors.totalAmount = "Amount must be greater than 0";
    if (newPlan.totalAmount && newPlan.totalAmount > 10000000) newErrors.totalAmount = "Cannot exceed ₹1 Crore";
    if (!newPlan.durationValue || newPlan.durationValue <= 0) newErrors.duration = "Duration must be greater than 0";
    if (newPlan.monthlyDue && newPlan.totalAmount && newPlan.monthlyDue > newPlan.totalAmount) {
      newErrors.monthlyDue = "Due cannot exceed total amount";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const plan: ChitPlan = {
      ...newPlan as ChitPlan,
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      monthlyDue: Number(newPlan.monthlyDue) || 0
    };

    onAddCategory(plan);
    setShowModal(false);
    // Reset form
    setNewPlan({
      name: '',
      totalAmount: 0,
      durationValue: 0,
      durationUnit: 'Months',
      status: 'Active',
      enrolledUsers: 0,
      monthlyDue: 0
    });
    setErrors({});
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-white border border-gray-200 rounded-xl flex items-center px-4 py-2 w-full md:w-80 shadow-sm focus-within:ring-2 focus-within:ring-brand-blue transition-all">
            <Search size={18} className="text-gray-400" />
            <input
              type="text"
              placeholder="Filter plans..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-sm ml-3 w-full"
            />
          </div>
          <button className="p-2 bg-white border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 shadow-sm transition-colors active:bg-gray-100">
            <Filter size={18} />
          </button>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-brand-yellow text-[#002b4a] font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-100 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={20} />
          Create New Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCategories.map((plan) => (
          <div key={plan.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group hover:border-brand-blue transition-all">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-bold text-[#002b4a] text-lg group-hover:text-brand-blue transition-colors">{plan.name}</h3>
                  <p className="text-xs text-gray-500 font-medium mt-1 uppercase tracking-wide">ID: {plan.id}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${plan.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                  {plan.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-3 rounded-xl">
                  <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Total Amount</p>
                  <p className="font-bold text-[#002b4a]">₹{plan.totalAmount.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl">
                  <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Duration</p>
                  <p className="font-bold text-[#002b4a]">{plan.durationValue} {plan.durationUnit}</p>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Calculator size={16} className="text-brand-sky" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Monthly Due</p>
                    <p className="text-sm font-bold text-[#002b4a]">₹{plan.monthlyDue.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Enrolled</p>
                  <p className="text-sm font-bold text-[#002b4a]">{plan.enrolledUsers} Users</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onViewDetails(plan.id)}
                  className="flex-1 bg-brand-blue/5 text-brand-blue font-bold py-2.5 rounded-xl hover:bg-brand-blue hover:text-white transition-all text-sm active:scale-95"
                >
                  View Details
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
                      onDeleteCategory(plan.id);
                    }
                  }}
                  className="px-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredCategories.length === 0 && (
          <div className="col-span-full py-20 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
            <p className="text-gray-400 font-medium italic">No plans found matching your search.</p>
          </div>
        )}
      </div>

      {/* Create Plan Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-brand-blue text-white">
              <h3 className="text-xl font-bold">Create New Chit Plan</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Plan Name</label>
                  <input
                    type="text"
                    required
                    value={newPlan.name}
                    onChange={(e) => {
                      setNewPlan({ ...newPlan, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: '' });
                    }}
                    placeholder="e.g. Premium Savings Circle"
                    className={`w-full px-4 py-3 bg-gray-50 border ${errors.name ? 'border-red-500' : 'border-gray-200'} rounded-xl outline-none focus:ring-2 focus:ring-brand-blue transition-all`}
                  />
                  {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Total Amount (₹)</label>
                    <input
                      type="number"
                      required
                      value={newPlan.totalAmount || ''}
                      onChange={(e) => {
                        setNewPlan({ ...newPlan, totalAmount: Number(e.target.value) });
                        if (errors.totalAmount) setErrors({ ...errors, totalAmount: '' });
                      }}
                      placeholder="Max 1 Crore"
                      className={`w-full px-4 py-3 bg-gray-50 border ${errors.totalAmount ? 'border-red-500' : 'border-gray-200'} rounded-xl outline-none focus:ring-2 focus:ring-brand-blue transition-all`}
                    />
                    {errors.totalAmount && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.totalAmount}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Monthly Due (₹)</label>
                    <input
                      type="number"
                      required
                      value={newPlan.monthlyDue || ''}
                      onChange={(e) => {
                        setNewPlan({ ...newPlan, monthlyDue: Number(e.target.value) });
                        if (errors.monthlyDue) setErrors({ ...errors, monthlyDue: '' });
                      }}
                      placeholder="Suggested amount..."
                      className={`w-full px-4 py-3 bg-blue-50 border ${errors.monthlyDue ? 'border-red-500' : 'border-blue-100'} rounded-xl outline-none focus:ring-2 focus:ring-brand-blue transition-all font-bold text-brand-blue`}
                    />
                    {errors.monthlyDue && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.monthlyDue}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Duration Unit</label>
                    <select
                      value={newPlan.durationUnit}
                      onChange={(e) => setNewPlan({ ...newPlan, durationUnit: e.target.value as any })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue transition-all cursor-pointer"
                    >
                      <option>Months</option>
                      <option>Days</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Duration Value</label>
                    <input
                      type="number"
                      required
                      value={newPlan.durationValue || ''}
                      onChange={(e) => {
                        setNewPlan({ ...newPlan, durationValue: Number(e.target.value) });
                        if (errors.duration) setErrors({ ...errors, duration: '' });
                      }}
                      placeholder="e.g. 10"
                      className={`w-full px-4 py-3 bg-gray-50 border ${errors.duration ? 'border-red-500' : 'border-gray-200'} rounded-xl outline-none focus:ring-2 focus:ring-brand-blue transition-all`}
                    />
                    {errors.duration && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.duration}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Description (Optional)</label>
                  <textarea
                    rows={3}
                    value={newPlan.description || ''}
                    onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue transition-all"
                    placeholder="Details about the chit group..."
                  ></textarea>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-200 text-gray-500 font-bold rounded-xl hover:bg-gray-50 transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-brand-yellow text-[#002b4a] font-bold rounded-xl shadow-lg shadow-yellow-100 hover:scale-105 active:scale-95 transition-all"
                >
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManager;
