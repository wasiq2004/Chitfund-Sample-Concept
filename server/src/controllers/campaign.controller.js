import { campaignModel } from '../models/campaign.model.js';
import { userModel } from '../models/user.model.js';
import { templateService } from '../services/template.service.js';
import { whatsappService } from '../services/whatsapp.service.js';

export const campaignController = {
    // Get available WhatsApp templates
    getTemplates: async (req, res, next) => {
        try {
            const templates = await templateService.fetchTemplates();

            res.status(200).json({
                success: true,
                count: templates.length,
                data: templates
            });
        } catch (error) {
            next(error);
        }
    },

    // Trigger WhatsApp campaign for a category
    triggerCampaign: async (req, res, next) => {
        try {
            const { category_id, template_name } = req.body;

            // Validation
            if (!category_id || !template_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Category ID and template name are required'
                });
            }

            // Fetch all users in the category
            const users = await userModel.findByCategory(category_id);

            if (users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No users found in this category'
                });
            }

            // Fetch the template
            const template = await templateService.getTemplateByName(template_name);

            if (!template) {
                return res.status(404).json({
                    success: false,
                    message: 'Template not found'
                });
            }

            // Prepare recipients with personalized messages
            const recipients = users.map(user => ({
                id: user.id,
                full_name: user.full_name,
                mobile: user.mobile,
                message: templateService.populateTemplate(template, user)
            }));

            // Send bulk messages
            const bulkResult = await whatsappService.sendBulkMessages(recipients);

            // Store campaign record
            const campaignId = await campaignModel.create({
                category_id,
                template_name,
                message_content: template.content || template.message,
                recipients_count: bulkResult.success,
                status: bulkResult.failed > 0 ? 'failed' : 'sent'
            });

            console.log(`✅ Campaign created with ID: ${campaignId}`);

            res.status(200).json({
                success: true,
                message: 'Campaign triggered successfully',
                data: {
                    campaign_id: campaignId,
                    total_recipients: bulkResult.total,
                    messages_sent: bulkResult.success,
                    messages_failed: bulkResult.failed,
                    details: bulkResult.results
                }
            });
        } catch (error) {
            next(error);
        }
    },

    // Send WhatsApp campaign to UNPAID users only
    sendToUnpaidUsers: async (req, res, next) => {
        try {
            const { category_id, template_name } = req.body;

            // Validation
            if (!template_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Template name is required'
                });
            }

            let unpaidUsers;

            // If category_id provided, get unpaid users from that category
            // Otherwise, get all unpaid users
            if (category_id) {
                unpaidUsers = await userModel.findUnpaidByCategory(category_id);
            } else {
                unpaidUsers = await userModel.findAllUnpaid();
            }

            if (unpaidUsers.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No unpaid users found'
                });
            }

            // Fetch the template
            const template = await templateService.getTemplateByName(template_name);

            if (!template) {
                return res.status(404).json({
                    success: false,
                    message: 'Template not found'
                });
            }

            // Prepare recipients with personalized messages
            const recipients = unpaidUsers.map(user => ({
                id: user.id,
                full_name: user.full_name,
                mobile: user.mobile,
                message: templateService.populateTemplate(template, user)
            }));

            console.log(`📤 Sending to ${recipients.length} unpaid users...`);

            // Send bulk messages
            const bulkResult = await whatsappService.sendBulkMessages(recipients);

            // Store campaign record
            const campaignId = await campaignModel.create({
                category_id: category_id || null,
                template_name,
                message_content: template.content || template.message,
                recipients_count: bulkResult.success,
                status: bulkResult.failed > 0 ? 'failed' : 'sent'
            });

            console.log(`✅ Unpaid users campaign created with ID: ${campaignId}`);

            res.status(200).json({
                success: true,
                message: 'Campaign sent to unpaid users successfully',
                data: {
                    campaign_id: campaignId,
                    total_unpaid_users: unpaidUsers.length,
                    messages_sent: bulkResult.success,
                    messages_failed: bulkResult.failed,
                    category_id: category_id || 'all',
                    details: bulkResult.results
                }
            });
        } catch (error) {
            console.error('❌ Error sending to unpaid users:', error.message);
            next(error);
        }
    },

    // Get all campaigns
    getAllCampaigns: async (req, res, next) => {
        try {
            const campaigns = await campaignModel.findAll();

            res.status(200).json({
                success: true,
                count: campaigns.length,
                data: campaigns
            });
        } catch (error) {
            next(error);
        }
    },

    // Get campaign by ID
    getCampaignById: async (req, res, next) => {
        try {
            const { id } = req.params;

            const campaign = await campaignModel.findById(id);

            if (!campaign) {
                return res.status(404).json({
                    success: false,
                    message: 'Campaign not found'
                });
            }

            res.status(200).json({
                success: true,
                data: campaign
            });
        } catch (error) {
            next(error);
        }
    },

    // Get campaigns by category
    getCampaignsByCategory: async (req, res, next) => {
        try {
            const { categoryId } = req.params;

            const campaigns = await campaignModel.findByCategory(categoryId);

            res.status(200).json({
                success: true,
                count: campaigns.length,
                data: campaigns
            });
        } catch (error) {
            next(error);
        }
    },

    // Clear template cache (manual refresh)
    refreshTemplates: async (req, res, next) => {
        try {
            templateService.clearCache();
            const templates = await templateService.fetchTemplates();

            res.status(200).json({
                success: true,
                message: 'Templates refreshed successfully',
                count: templates.length,
                data: templates
            });
        } catch (error) {
            next(error);
        }
    }
};
