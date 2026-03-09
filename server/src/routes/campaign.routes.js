import express from 'express';
import { campaignController } from '../controllers/campaign.controller.js';

const router = express.Router();

// GET /api/campaigns/templates - Get available WhatsApp templates
router.get('/templates', campaignController.getTemplates);

// POST /api/campaigns/templates/refresh - Refresh template cache
router.post('/templates/refresh', campaignController.refreshTemplates);

// POST /api/campaigns/trigger - Trigger WhatsApp campaign
router.post('/trigger', campaignController.triggerCampaign);

// POST /api/campaigns/send-unpaid - Send to unpaid users only
router.post('/send-unpaid', campaignController.sendToUnpaidUsers);


// GET /api/campaigns - Get all campaigns
router.get('/', campaignController.getAllCampaigns);

// GET /api/campaigns/:id - Get campaign by ID
router.get('/:id', campaignController.getCampaignById);

// GET /api/campaigns/category/:categoryId - Get campaigns by category
router.get('/category/:categoryId', campaignController.getCampaignsByCategory);

export default router;
