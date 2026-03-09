import axios from 'axios';
import { config } from '../config/env.js';

// In-memory cache for templates (optional optimization)
let templateCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const templateService = {
    /**
     * Fetch WhatsApp templates from webhook/API
     * Templates are fetched dynamically, not hardcoded
     */
    fetchTemplates: async () => {
        try {
            // Check cache first
            if (templateCache && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_DURATION)) {
                console.log('📋 Returning cached templates');
                return templateCache;
            }

            console.log('🔄 Fetching templates from webhook...');

            // Fetch from webhook URL
            const response = await axios.get(config.whatsapp.webhookUrl, {
                timeout: 10000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && Array.isArray(response.data.templates)) {
                templateCache = response.data.templates;
                cacheTimestamp = Date.now();
                console.log(`✅ Fetched ${templateCache.length} templates`);
                return templateCache;
            } else if (Array.isArray(response.data)) {
                templateCache = response.data;
                cacheTimestamp = Date.now();
                console.log(`✅ Fetched ${templateCache.length} templates`);
                return templateCache;
            } else {
                throw new Error('Invalid template response format');
            }
        } catch (error) {
            console.error('❌ Error fetching templates:', error.message);

            // Return empty array or throw based on requirement
            // For now, return fallback structure
            return [];
        }
    },

    /**
     * Get a specific template by name
     */
    getTemplateByName: async (templateName) => {
        const templates = await templateService.fetchTemplates();
        return templates.find(t => t.name === templateName);
    },

    /**
     * Clear template cache (useful for manual refresh)
     */
    clearCache: () => {
        templateCache = null;
        cacheTimestamp = null;
        console.log('🗑️ Template cache cleared');
    },

    /**
     * Populate template with user data
     */
    populateTemplate: (template, userData) => {
        let message = template.content || template.message || '';

        // Replace placeholders with actual user data
        // Common placeholders: {{name}}, {{mobile}}, {{amount}}, etc.
        const replacements = {
            '{{name}}': userData.full_name || '',
            '{{mobile}}': userData.mobile || '',
            '{{email}}': userData.email || '',
            '{{category}}': userData.category_name || '',
            '{{enrollment_date}}': userData.enrollment_date || '',
            '{{payment_status}}': userData.payment_status || ''
        };

        Object.keys(replacements).forEach(placeholder => {
            message = message.replace(new RegExp(placeholder, 'g'), replacements[placeholder]);
        });

        return message;
    }
};
