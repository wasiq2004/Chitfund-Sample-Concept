import { categoryModel } from '../models/category.model.js';
import { userModel } from '../models/user.model.js';
import { paymentModel } from '../models/payment.model.js';
import { campaignModel } from '../models/campaign.model.js';

export const dashboardController = {
    // Get comprehensive dashboard statistics - 100% DB-DRIVEN
    getDashboardStats: async (req, res, next) => {
        try {
            console.log('📊 Fetching dashboard statistics...');

            // Fetch all statistics in parallel for optimization
            const [
                categories,
                allUsers,
                paymentStats,
                campaignStats
            ] = await Promise.all([
                categoryModel.findAll(),
                userModel.findAll({}),
                paymentModel.getStats(),
                campaignModel.getStats()
            ]);

            console.log(`✅ Fetched: ${categories.length} categories, ${allUsers.length} users`);

            // Calculate user statistics from database
            const paidUsers = allUsers.filter(u => u.payment_status === 'paid').length;
            const unpaidUsers = allUsers.filter(u => u.payment_status === 'unpaid').length;

            // Prepare response
            const dashboardData = {
                overview: {
                    total_categories: categories.length,
                    total_users: allUsers.length,
                    paid_users: paidUsers,
                    unpaid_users: unpaidUsers
                },
                financial: {
                    total_collected: parseFloat(paymentStats.total_collected || 0),
                    total_outstanding: parseFloat(paymentStats.total_outstanding || 0),
                    paid_payments_count: parseInt(paymentStats.paid_count || 0),
                    unpaid_payments_count: parseInt(paymentStats.unpaid_count || 0)
                },
                campaigns: {
                    total_campaigns: parseInt(campaignStats.total_campaigns || 0),
                    total_messages_sent: parseInt(campaignStats.total_messages_sent || 0),
                    successful_campaigns: parseInt(campaignStats.successful_campaigns || 0),
                    failed_campaigns: parseInt(campaignStats.failed_campaigns || 0)
                },
                categories: categories.map(cat => ({
                    id: cat.id,
                    name: cat.name,
                    total_chit_amount: parseFloat(cat.total_chit_amount),
                    monthly_due_amount: parseFloat(cat.monthly_due_amount),
                    duration: `${cat.duration_value} ${cat.duration_type}`
                })),
                timestamp: new Date().toISOString()
            };

            console.log('✅ Dashboard stats compiled successfully');

            res.status(200).json({
                success: true,
                data: dashboardData
            });
        } catch (error) {
            console.error('❌ Error fetching dashboard stats:', error.message);
            next(error);
        }
    },

    // Get category-wise breakdown - 100% DB-DRIVEN
    getCategoryBreakdown: async (req, res, next) => {
        try {
            console.log('📊 Fetching category breakdown...');

            const categories = await categoryModel.findAll();

            const breakdown = await Promise.all(
                categories.map(async (category) => {
                    const users = await userModel.findByCategory(category.id, {});
                    const payments = await paymentModel.findByCategory(category.id);

                    const paidUsers = users.filter(u => u.payment_status === 'paid').length;
                    const unpaidUsers = users.filter(u => u.payment_status === 'unpaid').length;

                    const totalCollected = payments
                        .filter(p => p.status === 'paid')
                        .reduce((sum, p) => sum + parseFloat(p.amount), 0);

                    const totalOutstanding = payments
                        .filter(p => p.status === 'unpaid')
                        .reduce((sum, p) => sum + parseFloat(p.amount), 0);

                    return {
                        category_id: category.id,
                        category_name: category.name,
                        total_users: users.length,
                        paid_users: paidUsers,
                        unpaid_users: unpaidUsers,
                        total_collected: totalCollected,
                        total_outstanding: totalOutstanding,
                        total_chit_amount: parseFloat(category.total_chit_amount),
                        monthly_due_amount: parseFloat(category.monthly_due_amount)
                    };
                })
            );

            console.log(`✅ Category breakdown compiled for ${breakdown.length} categories`);

            res.status(200).json({
                success: true,
                data: breakdown
            });
        } catch (error) {
            console.error('❌ Error fetching category breakdown:', error.message);
            next(error);
        }
    }
};
