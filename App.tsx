
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import CategoryManager from './components/CategoryManager';
import CategoryDetail from './components/CategoryDetail';
import UserEnrollment from './components/UserEnrollment';
import WhatsAppCampaign from './components/WhatsAppCampaign';
import { ChitPlan, User, Campaign } from './types';

const API_URL = 'http://localhost:5000';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  // State from Backend
  const [categories, setCategories] = useState<ChitPlan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch categories from backend
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/api/categories`);
      const data = await response.json();
      if (data.success) {
        setCategories(data.data.map((cat: any) => ({
          id: cat.id.toString(),
          name: cat.name,
          totalAmount: parseFloat(cat.total_chit_amount),
          durationValue: cat.duration_value,
          durationUnit: cat.duration_type === 'months' ? 'Months' : 'Days',
          monthlyDue: parseFloat(cat.monthly_due_amount),
          status: 'Active',
          enrolledUsers: cat.total_users || 0
        })));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Fetch users from backend
  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users`);
      const data = await response.json();
      if (data.success) {
        setUsers(data.data.map((user: any) => ({
          id: user.id.toString(),
          name: user.full_name,
          mobile: user.mobile,
          email: user.email,
          categoryId: user.category_id?.toString(),
          categoryName: user.category_name,
          enrollmentDate: user.enrollment_date,
          paymentStatus: user.payment_status === 'paid' ? 'Paid' : 'Unpaid'
        })));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  // Fetch campaigns from backend
  const fetchCampaigns = async () => {
    try {
      const response = await fetch(`${API_URL}/api/campaigns`);
      const data = await response.json();
      if (data.success) {
        setCampaigns(data.data.map((camp: any) => ({
          id: camp.id.toString(),
          categoryId: camp.category_id?.toString(),
          categoryName: camp.category_name,
          templateName: camp.template_name,
          sentCount: camp.recipients_count,
          status: camp.status === 'sent' ? 'Sent' : 'Failed',
          sentAt: camp.created_at
        })));
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  // Load all data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchCategories(), fetchUsers(), fetchCampaigns()]);
      setLoading(false);
    };
    loadData();
  }, []);

  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'category': return selectedPlanId ? 'Plan Details' : 'Chit Categories';
      case 'add-user': return 'User Enrollment';
      case 'campaign': return 'WhatsApp Campaigns';
      default: return 'Admin CRM';
    }
  };

  const handleAddCategory = async (newPlan: ChitPlan) => {
    try {
      const response = await fetch(`${API_URL}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPlan.name,
          total_chit_amount: newPlan.totalAmount,
          duration_type: newPlan.durationUnit.toLowerCase(),
          duration_value: newPlan.durationValue,
          monthly_due_amount: newPlan.monthlyDue
        })
      });

      const data = await response.json();
      if (data.success) {
        await fetchCategories(); // Refresh list
        alert('Category created successfully!');
      }
    } catch (error) {
      console.error('Error creating category:', error);
      alert('Failed to create category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/api/categories/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        await fetchCategories(); // Refresh list
        alert('Category deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Failed to delete category');
    }
  };

  const handleAddUser = async (newUser: User) => {
    try {
      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: newUser.name,
          mobile: newUser.mobile,
          email: newUser.email,
          address: newUser.address || '',
          category_id: parseInt(newUser.categoryId),
          enrollment_date: newUser.enrollmentDate,
          payment_status: newUser.paymentStatus.toLowerCase()
        })
      });

      const data = await response.json();
      if (data.success) {
        await Promise.all([fetchUsers(), fetchCategories()]); // Refresh both
        alert('User enrolled successfully!');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Failed to enroll user');
    }
  };

  const handleAddCampaign = async (newCampaign: Campaign) => {
    try {
      const response = await fetch(`${API_URL}/api/campaigns/trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_id: parseInt(newCampaign.categoryId),
          template_name: newCampaign.templateName
        })
      });

      const data = await response.json();
      if (data.success) {
        await fetchCampaigns(); // Refresh list
        alert(`Campaign sent to ${data.data.messages_sent} users!`);
      }
    } catch (error) {
      console.error('Error sending campaign:', error);
      alert('Failed to send campaign');
    }
  };

  const renderContent = () => {
    if (loading) {
      return <div className="text-center py-20">Loading...</div>;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard categories={categories} users={users} />;
      case 'category':
        if (selectedPlanId) {
          const plan = categories.find(p => p.id === selectedPlanId) || categories[0];
          return <CategoryDetail plan={plan} users={users} onBack={() => setSelectedPlanId(null)} />;
        }
        return (
          <CategoryManager
            categories={categories}
            onAddCategory={handleAddCategory}
            onViewDetails={(id) => setSelectedPlanId(id)}
            onDeleteCategory={handleDeleteCategory}
          />
        );
      case 'add-user':
        return (
          <UserEnrollment
            categories={categories}
            onAddUser={handleAddUser}
          />
        );
      case 'campaign':
        return (
          <WhatsAppCampaign
            categories={categories}
            campaigns={campaigns}
            onAddCampaign={handleAddCampaign}
          />
        );
      default:
        return <Dashboard categories={categories} users={users} />;
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSelectedPlanId(null);
  };

  return (
    <div className="min-h-screen flex bg-[#f9fafb] text-[#002b4a]">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />

      <div className="flex-1 ml-64 min-w-0">
        <Header title={getTitle()} />

        <main className="mt-20 p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>

        <footer className="py-8 px-8 border-t border-gray-100 flex justify-between items-center text-gray-400">
          <p className="text-xs font-medium">&copy; 2024 ChitAdmin CRM. All rights reserved.</p>
          <div className="flex gap-6 text-xs font-bold uppercase tracking-widest">
            <a href="#" className="hover:text-brand-blue">Security</a>
            <a href="#" className="hover:text-brand-blue">API Docs</a>
            <a href="#" className="hover:text-brand-blue">Terms</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
