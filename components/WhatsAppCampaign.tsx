
import React, { useState } from 'react';
import { MessageSquare, Users, Send, History, CheckCircle, Info, Layout, X, AlertCircle } from 'lucide-react';
import { ChitPlan, Campaign } from '../types';

interface WhatsAppCampaignProps {
  categories: ChitPlan[];
  campaigns: Campaign[];
  onAddCampaign: (campaign: Campaign) => void;
}

const WhatsAppCampaign: React.FC<WhatsAppCampaignProps> = ({ categories, campaigns, onAddCampaign }) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [message, setMessage] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const charLimit = 500;
  
  const handleSendRequest = () => {
    if (!selectedCategory) {
       setError("Please select a target group first.");
       return;
    }
    if (!message.trim()) {
       setError("Message content cannot be empty.");
       return;
    }
    setError("");
    setShowConfirm(true);
  };

  const handleConfirmSend = () => {
    setSending(true);
    // Simulate processing
    setTimeout(() => {
      const cat = categories.find(c => c.id === selectedCategory);
      const newCampaign: Campaign = {
        id: Math.random().toString(36).substr(2, 6).toUpperCase(),
        date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        targetCategory: cat?.name || 'Unknown',
        messageSnippet: message.substring(0, 60) + (message.length > 60 ? '...' : ''),
        status: 'Sent',
        recipientsCount: cat?.enrolledUsers || 0
      };
      
      onAddCampaign(newCampaign);
      setSending(false);
      setShowConfirm(false);
      setMessage('');
      setSelectedCategory('');
    }, 1500);
  };

  const getTargetUserCount = () => {
    return categories.find(c => c.id === selectedCategory)?.enrolledUsers || 0;
  };

  const addPlaceholder = (placeholder: string) => {
    setMessage(prev => prev + placeholder);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Campaign Builder */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-8 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#002b4a] flex items-center gap-2">
              <MessageSquare size={24} className="text-brand-blue" />
              Campaign Setup
            </h3>
            <span className="bg-blue-50 text-brand-blue px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">WhatsApp Bulk</span>
          </div>

          <div className="p-8 space-y-8">
            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm font-bold animate-in slide-in-from-top-2">
                 <AlertCircle size={18} />
                 {error}
              </div>
            )}

            {/* Target Group */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <Users size={14} />
                Step 1: Select Target Group
              </label>
              <select 
                className="w-full px-5 py-4 bg-white border-2 border-brand-blue rounded-2xl outline-none focus:ring-4 focus:ring-brand-blue/5 font-bold text-[#002b4a] appearance-none cursor-pointer"
                value={selectedCategory}
                onChange={e => {
                  setSelectedCategory(e.target.value);
                  setError("");
                }}
              >
                <option value="" disabled>Choose Chit Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name} ({cat.enrolledUsers} members)</option>
                ))}
              </select>
            </div>

            {/* Composer */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <Layout size={14} />
                Step 2: Message Composer
              </label>
              <div className="relative">
                <textarea 
                  rows={6}
                  value={message}
                  onChange={e => {
                    setMessage(e.target.value.slice(0, charLimit));
                    setError("");
                  }}
                  placeholder="e.g. Hi {name}, a quick reminder for your {plan_name} installment of ₹{amount} due on {due_date}."
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue resize-none text-[#002b4a] font-medium"
                ></textarea>
                <div className="absolute bottom-4 right-4 text-[10px] font-bold text-gray-400 bg-white/80 px-2 py-1 rounded-md backdrop-blur-sm border border-gray-50">
                  {message.length} / {charLimit}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {['{name}', '{amount}', '{due_date}', '{plan_name}'].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => addPlaceholder(tag)}
                    className="text-[10px] font-bold px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg border border-gray-100 hover:border-brand-blue hover:text-brand-blue transition-all active:scale-95"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Preview Tooltip */}
            <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex items-start gap-4">
              <Info size={20} className="text-brand-blue mt-0.5 shrink-0" />
              <div>
                <h5 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-1">Campaign Audience</h5>
                <p className="text-sm text-gray-600">
                  Total Reach: <span className="font-bold text-[#002b4a]">{getTargetUserCount()} users</span>. 
                  Messages will be sent sequentially to the registered WhatsApp numbers.
                </p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                onClick={() => setMessage('')}
                className="flex-1 py-4 text-gray-400 font-bold border border-gray-100 rounded-2xl hover:bg-gray-50 active:scale-95 transition-all"
              >
                Clear
              </button>
              <button 
                onClick={handleSendRequest}
                className="flex-[2] py-4 bg-brand-blue text-white font-extrabold rounded-2xl shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                Launch Campaign
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* History Section */}
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
            <h3 className="text-lg font-bold text-[#002b4a] flex items-center gap-2 mb-6">
              <History size={20} className="text-brand-blue" />
              Execution History
            </h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {campaigns.length > 0 ? campaigns.map(item => (
                <div key={item.id} className="p-5 border-2 border-gray-50 rounded-2xl hover:border-brand-blue/20 transition-all bg-white group">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-extrabold text-[#002b4a] text-sm group-hover:text-brand-blue transition-colors">{item.targetCategory}</p>
                      <p className="text-[10px] text-gray-400 font-bold tracking-tight mt-1">{item.date}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-widest border border-green-100 shadow-sm">
                      {item.status}
                    </span>
                  </div>
                  <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-50">
                    <p className="text-xs text-gray-500 italic line-clamp-2 leading-relaxed">"{item.messageSnippet}"</p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-extrabold text-[#002b4a] mt-4 uppercase tracking-widest">
                    <Users size={12} className="text-brand-blue" />
                    {item.recipientsCount} Total Recipients
                  </div>
                </div>
              )) : (
                <div className="py-12 text-center text-gray-400 italic">No campaigns sent yet.</div>
              )}
            </div>
          </div>

          <div className="bg-brand-sky p-8 rounded-3xl text-[#0b1c2d] shadow-lg shadow-sky-50 relative overflow-hidden group border border-sky-100">
            <div className="relative z-10">
              <h4 className="text-lg font-bold">Smart Templates</h4>
              <p className="mt-2 text-[#0b1c2d]/80 text-sm leading-relaxed font-medium">
                Try adding a payment link placeholder to your message to enable instant one-click settlements for your users.
              </p>
            </div>
            <MessageSquare size={80} className="absolute -bottom-4 -right-4 text-[#0b1c2d]/10 group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500" />
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-gray-100">
            <div className="p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-brand-blue mx-auto ring-8 ring-blue-50/50">
                <Send size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#002b4a]">Confirm Broadcast</h3>
                <p className="text-gray-500 mt-2">Ready to reach <span className="font-extrabold text-brand-blue">{getTargetUserCount()} users</span> via WhatsApp?</p>
              </div>

              <div className="p-5 bg-gray-50 rounded-2xl text-left border border-gray-100 max-h-40 overflow-y-auto">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2 tracking-widest">Preview Body</p>
                <p className="text-sm text-gray-700 italic font-medium leading-relaxed">"{message}"</p>
              </div>

              <div className="flex gap-4">
                <button 
                  disabled={sending}
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-4 text-gray-500 font-bold border-2 border-gray-100 rounded-2xl hover:bg-gray-50 transition-all active:scale-95"
                >
                  Edit Content
                </button>
                <button 
                  disabled={sending}
                  onClick={handleConfirmSend}
                  className="flex-[2] py-4 bg-brand-blue text-white font-extrabold rounded-2xl shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  {sending ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Broadcasting...
                    </>
                  ) : (
                    <>Blast Now</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatsAppCampaign;
