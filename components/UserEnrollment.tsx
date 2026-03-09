
import React, { useState } from 'react';
import { UserPlus, Mail, Phone, MapPin, Calendar, CreditCard, ChevronRight, CheckCircle, AlertCircle } from 'lucide-react';
import { ChitPlan, User } from '../types';

interface UserEnrollmentProps {
  categories: ChitPlan[];
  onAddUser: (user: User) => void;
}

const UserEnrollment: React.FC<UserEnrollmentProps> = ({ categories, onAddUser }) => {
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    address: '',
    categoryId: '',
    enrollmentDate: new Date().toISOString().split('T')[0],
    initialPayment: 'Unpaid' as 'Paid' | 'Unpaid'
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Name is required";
    if (!formData.mobile.trim()) newErrors.mobile = "Mobile is required";
    if (formData.mobile.length < 10) newErrors.mobile = "Invalid mobile number";
    if (!formData.categoryId) newErrors.categoryId = "Please select a category";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const newUser: User = {
      ...formData,
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      paymentStatus: formData.initialPayment
    };

    onAddUser(newUser);
    setSuccess(true);
    // Reset form after a delay
    setTimeout(() => {
      setSuccess(false);
      setFormData({
        fullName: '',
        mobile: '',
        email: '',
        address: '',
        categoryId: '',
        enrollmentDate: new Date().toISOString().split('T')[0],
        initialPayment: 'Unpaid'
      });
      setErrors({});
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-500">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="bg-brand-blue p-8 md:p-12 text-white flex flex-col justify-between">
            <div>
              <h3 className="text-3xl font-bold leading-tight">Enroll New Participant</h3>
              <p className="mt-4 text-white/70 text-sm leading-relaxed">
                Complete the details below to add a new member to an active chit rotation circle.
              </p>
            </div>
            
            <div className="hidden md:block space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 border border-white/20 rounded-xl flex items-center justify-center font-bold bg-white/10">1</div>
                <span className="text-xs uppercase font-bold tracking-widest text-white">Contact Info</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 border border-white/20 rounded-xl flex items-center justify-center font-bold bg-white/10">2</div>
                <span className="text-xs uppercase font-bold tracking-widest text-white">Chit Allocation</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 border border-white/20 rounded-xl flex items-center justify-center font-bold bg-white/10">3</div>
                <span className="text-xs uppercase font-bold tracking-widest text-white">Final Review</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 p-8 md:p-12 relative min-h-[600px]">
            {success ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center py-12 text-center space-y-6 bg-white rounded-r-3xl animate-in zoom-in-95 duration-300">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-500 animate-bounce">
                  <CheckCircle size={48} />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-[#002b4a]">User Enrolled Successfully!</h4>
                  <p className="text-gray-500 mt-2">Participant has been added and metrics updated.</p>
                </div>
                <button 
                  onClick={() => setSuccess(false)}
                  className="px-8 py-3 bg-brand-blue text-white font-bold rounded-xl shadow-lg shadow-blue-100 active:scale-95 transition-all"
                >
                  Enroll Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-6">
                  <h4 className="text-xs font-bold text-brand-blue uppercase tracking-widest border-b border-blue-50 pb-2">Personal Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Full Name</label>
                      <div className="relative">
                        <UserPlus className={`absolute left-4 top-1/2 -translate-y-1/2 ${errors.fullName ? 'text-red-400' : 'text-gray-300'}`} size={18} />
                        <input 
                          type="text" 
                          required
                          value={formData.fullName}
                          onChange={e => {
                            setFormData({...formData, fullName: e.target.value});
                            if(errors.fullName) setErrors({...errors, fullName: ''});
                          }}
                          placeholder="Enter name"
                          className={`w-full pl-12 pr-4 py-3 bg-gray-50 border ${errors.fullName ? 'border-red-500' : 'border-gray-100'} rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue transition-all`}
                        />
                      </div>
                      {errors.fullName && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.fullName}</p>}
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Mobile Number</label>
                      <div className="relative">
                        <Phone className={`absolute left-4 top-1/2 -translate-y-1/2 ${errors.mobile ? 'text-red-400' : 'text-gray-300'}`} size={18} />
                        <input 
                          type="tel" 
                          required
                          value={formData.mobile}
                          onChange={e => {
                            setFormData({...formData, mobile: e.target.value});
                            if(errors.mobile) setErrors({...errors, mobile: ''});
                          }}
                          placeholder="Phone number"
                          className={`w-full pl-12 pr-4 py-3 bg-gray-50 border ${errors.mobile ? 'border-red-500' : 'border-gray-100'} rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue transition-all`}
                        />
                      </div>
                      {errors.mobile && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.mobile}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Email (Optional)</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                          type="email" 
                          value={formData.email}
                          onChange={e => setFormData({...formData, email: e.target.value})}
                          placeholder="Email address"
                          className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Address (Optional)</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                          type="text" 
                          value={formData.address}
                          onChange={e => setFormData({...formData, address: e.target.value})}
                          placeholder="Full address"
                          className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-xs font-bold text-brand-blue uppercase tracking-widest border-b border-blue-50 pb-2">Chit Allocation</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Select Chit Category</label>
                      <div className="relative">
                        <select 
                          required
                          value={formData.categoryId}
                          onChange={e => {
                            setFormData({...formData, categoryId: e.target.value});
                            if(errors.categoryId) setErrors({...errors, categoryId: ''});
                          }}
                          className={`w-full px-5 py-3.5 bg-white border-2 ${errors.categoryId ? 'border-red-500' : 'border-brand-blue'} rounded-2xl outline-none focus:ring-4 focus:ring-brand-blue/10 text-[#002b4a] font-bold appearance-none cursor-pointer transition-all hover:bg-blue-50/30`}
                        >
                          <option value="" disabled className="text-gray-400">Select Category</option>
                          {categories.map(cat => (
                            <option key={cat.id} value={cat.id} className="bg-white text-[#002b4a] py-2">
                              {cat.name} — (₹{cat.monthlyDue}/mo)
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-brand-blue">
                           <ChevronRight size={18} className="rotate-90" />
                        </div>
                      </div>
                      {errors.categoryId && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.categoryId}</p>}
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Enrollment Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                          type="date" 
                          required
                          value={formData.enrollmentDate}
                          onChange={e => setFormData({...formData, enrollmentDate: e.target.value})}
                          className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-xs font-bold text-brand-blue uppercase tracking-widest border-b border-blue-50 pb-2">Initial Status</h4>
                  <div className="flex gap-4">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, initialPayment: 'Paid'})}
                      className={`flex-1 py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 ${
                        formData.initialPayment === 'Paid' 
                        ? 'bg-green-500 text-white shadow-lg shadow-green-100 ring-2 ring-offset-2 ring-green-500' 
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-gray-100'
                      }`}
                    >
                      <CreditCard size={20} />
                      Mark Paid
                    </button>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, initialPayment: 'Unpaid'})}
                      className={`flex-1 py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 ${
                        formData.initialPayment === 'Unpaid' 
                        ? 'bg-brand-orange text-white shadow-lg shadow-orange-100 ring-2 ring-offset-2 ring-brand-orange' 
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-gray-100'
                      }`}
                    >
                      <AlertCircle size={20} />
                      Unpaid
                    </button>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => {
                      setFormData({
                        fullName: '',
                        mobile: '',
                        email: '',
                        address: '',
                        categoryId: '',
                        enrollmentDate: new Date().toISOString().split('T')[0],
                        initialPayment: 'Unpaid'
                      });
                      setErrors({});
                    }}
                    className="flex-1 py-4 text-gray-400 font-bold border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all active:scale-95"
                  >
                    Clear All
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] py-4 bg-brand-yellow text-[#002b4a] font-extrabold rounded-2xl shadow-xl shadow-yellow-100 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
                  >
                    Finalize Enrollment
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserEnrollment;
