
import { ChitPlan, User, Campaign } from './types';

export const COLORS = {
  primary: '#006dbf',
  accent: '#ffc900',
  secondary: '#f78d02',
  sky: '#05aae2',
};

export const MOCK_CATEGORIES: ChitPlan[] = [
  {
    id: '1',
    name: 'Standard Gold 50k',
    totalAmount: 50000,
    durationValue: 10,
    durationUnit: 'Months',
    monthlyDue: 5000,
    enrolledUsers: 12,
    status: 'Active',
    description: 'Standard 10-month savings plan'
  },
  {
    id: '2',
    name: 'Premium Wealth 5L',
    totalAmount: 500000,
    durationValue: 20,
    durationUnit: 'Months',
    monthlyDue: 25000,
    enrolledUsers: 8,
    status: 'Active',
    description: 'High-yield premium investment circle'
  },
  {
    id: '3',
    name: 'Short Term Starter',
    totalAmount: 10000,
    durationValue: 30,
    durationUnit: 'Days',
    monthlyDue: 10000,
    enrolledUsers: 45,
    status: 'Active',
    description: 'Quick 30-day rotation chit'
  }
];

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    fullName: 'Rajesh Kumar',
    mobile: '9876543210',
    email: 'rajesh@example.com',
    categoryId: '1',
    enrollmentDate: '2023-10-01',
    paymentStatus: 'Paid'
  },
  {
    id: 'u2',
    fullName: 'Priya Sharma',
    mobile: '9876543211',
    email: 'priya@example.com',
    categoryId: '1',
    enrollmentDate: '2023-10-05',
    paymentStatus: 'Unpaid'
  },
  {
    id: 'u3',
    fullName: 'Amit Patel',
    mobile: '9876543212',
    email: 'amit@example.com',
    categoryId: '2',
    enrollmentDate: '2023-11-10',
    paymentStatus: 'Paid'
  }
];

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'c1',
    date: '2023-11-25 10:30 AM',
    targetCategory: 'Standard Gold 50k',
    messageSnippet: 'Dear [Name], your payment of ₹5000 is due on...',
    status: 'Sent',
    recipientsCount: 12
  },
  {
    id: 'c2',
    date: '2023-11-20 02:15 PM',
    targetCategory: 'Short Term Starter',
    messageSnippet: 'Reminder for your Short Term Starter chit...',
    status: 'Sent',
    recipientsCount: 45
  }
];
