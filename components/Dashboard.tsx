
import React, { useMemo } from 'react';
import { 
  Users, 
  Wallet, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ChitPlan, User } from '../types';

interface DashboardProps {
  categories: ChitPlan[];
  users: User[];
}

const Dashboard: React.FC<DashboardProps> = ({ categories, users }) => {
  const metrics = useMemo(() => {
    const totalActiveChits = categories.filter(c => c.status === 'Active').length;
    const totalUsers = users.length;
    const paidUsers = users.filter(u => u.paymentStatus === 'Paid').length;
    const unpaidUsers = users.length - paidUsers;
    
    // Rough calculation for amounts based on monthly dues
    const totalAmountCollected = users
      .filter(u => u.paymentStatus === 'Paid')
      .reduce((acc, user) => {
        const cat = categories.find(c => c.id === user.categoryId);
        return acc + (cat?.monthlyDue || 0);
      }, 0);

    const totalOutstanding = users
      .filter(u => u.paymentStatus === 'Unpaid')
      .reduce((acc, user) => {
        const cat = categories.find(c => c.id === user.categoryId);
        return acc + (cat?.monthlyDue || 0);
      }, 0);

    return {
      activeChits: totalActiveChits,
      enrolledUsers: totalUsers,
      paidCount: paidUsers,
      unpaidCount: unpaidUsers,
      collected: totalAmountCollected,
      outstanding: totalOutstanding,
      paidPercent: totalUsers > 0 ? Math.round((paidUsers / totalUsers) * 100) : 0
    };
  }, [categories, users]);

  const statsData = [
    { label: 'Active Chits', value: metrics.activeChits.toString(), icon: TrendingUp, color: 'bg-brand-blue text-white' },
    { label: 'Enrolled Users', value: metrics.enrolledUsers.toLocaleString(), icon: Users, color: 'bg-brand-sky text-[#0b1c2d]' },
    { label: 'Collected (Mo)', value: `₹${(metrics.collected / 100000).toFixed(2)}L`, icon: CheckCircle2, color: 'bg-green-500 text-white' },
    { label: 'Outstanding', value: `₹${(metrics.outstanding / 100000).toFixed(2)}L`, icon: Clock, color: 'bg-brand-orange text-white' },
  ];

  const pieData = [
    { name: 'Paid', value: metrics.paidPercent, color: '#006dbf' },
    { name: 'Unpaid', value: 100 - metrics.paidPercent, color: '#f78d02' },
  ];

  const barData = [
    { name: 'Jun', collection: 4000, target: 5000 },
    { name: 'Jul', collection: 3000, target: 4500 },
    { name: 'Aug', collection: 5500, target: 5000 },
    { name: 'Sep', collection: 4800, target: 5200 },
    { name: 'Oct', collection: 6200, target: 6000 },
    { name: 'Nov', collection: 5900, target: 6500 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                +12% <ArrowUpRight size={14} />
              </span>
            </div>
            <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-[#002b4a] mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collection Trend */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-[#002b4a] text-lg">Monthly Collection Trend</h4>
            <select className="bg-gray-50 border border-gray-200 rounded-lg text-sm px-3 py-1.5 focus:ring-2 focus:ring-brand-blue outline-none cursor-pointer">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f3f4f6'}} 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="top" align="right" wrapperStyle={{paddingBottom: '20px'}} />
                <Bar name="Actual Collection" dataKey="collection" fill="#006dbf" radius={[4, 4, 0, 0]} />
                <Bar name="Target" dataKey="target" fill="#05aae2" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Status Pie */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h4 className="font-bold text-[#002b4a] text-lg mb-8">Payment Status Overview</h4>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  animationDuration={800}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-[#002b4a]">{metrics.paidPercent}%</span>
              <span className="text-xs text-gray-500 font-medium">Collected</span>
            </div>
          </div>
          <div className="mt-6 space-y-3">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-600 font-medium">{item.name}</span>
                </div>
                <span className="font-bold text-[#002b4a]">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h4 className="font-bold text-[#002b4a]">Recent Enrollments</h4>
            <button className="text-xs font-bold text-brand-blue hover:underline">View All</button>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Plan ID</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.slice(0, 3).map((u, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors text-sm">
                    <td className="px-6 py-4 font-medium text-[#002b4a]">{u.fullName}</td>
                    <td className="px-6 py-4 text-gray-600">#{u.categoryId}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        u.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {u.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h4 className="font-bold text-[#002b4a] mb-6">Quick Performance</h4>
          <div className="space-y-4">
             <div className="flex items-center justify-between p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <div className="flex items-center gap-3">
                   <div className="bg-brand-blue p-2 rounded-lg text-white">
                      <Users size={18} />
                   </div>
                   <span className="font-bold text-sm">Total Potential Monthly Revenue</span>
                </div>
                <span className="font-extrabold text-[#002b4a]">₹{(metrics.collected + metrics.outstanding).toLocaleString()}</span>
             </div>
             <div className="flex items-center justify-between p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                <div className="flex items-center gap-3">
                   <div className="bg-brand-orange p-2 rounded-lg text-white">
                      <Clock size={18} />
                   </div>
                   <span className="font-bold text-sm">Target Unpaid Conversion</span>
                </div>
                <span className="font-extrabold text-brand-orange">₹{metrics.outstanding.toLocaleString()}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
