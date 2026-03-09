import axios from 'axios';
import { config } from '../config/env.js';

export const whatsappService = {
    /**
     * Send a single WhatsApp message
     * This is a centralized service that can be easily replaced
     */
    sendMessage: async (phoneNumber, message) => {
        try {
            // Format phone number (remove any non-numeric characters)
            const formattedPhone = phoneNumber.replace(/\D/g, '');

            // Prepare payload for WhatsApp API
            const payload = {
                phone: formattedPhone,
                message: message,
                timestamp: new Date().toISOString()
            };

            console.log(`📤 Sending WhatsApp message to ${formattedPhone}`);

            // Send to WhatsApp API
            const response = await axios.post(config.whatsapp.apiUrl, payload, {
                timeout: 15000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 200 || response.status === 201) {
                console.log(`✅ Message sent successfully to ${formattedPhone}`);
                return {
                    success: true,
                    phone: formattedPhone,
                    response: response.data
                };
            } else {
                throw new Error(`Unexpected response status: ${response.status}`);
            }
        } catch (error) {
            console.error(`❌ Failed to send message to ${phoneNumber}:`, error.message);
            return {
                success: false,
                phone: phoneNumber,
                error: error.message
            };
        }
    },

    /**
     * Send bulk WhatsApp messages
     * Returns array of results with success/failure status
     */
    sendBulkMessages: async (recipients) => {
        console.log(`📨 Sending bulk messages to ${recipients.length} recipients`);

        const results = [];
        let successCount = 0;
        let failureCount = 0;

        // Send messages sequentially to avoid rate limiting
        // For production, consider batch processing with delays
        for (const recipient of recipients) {
            const result = await whatsappService.sendMessage(
                recipient.phone || recipient.mobile,
                recipient.message
            );

            results.push({
                ...result,
                recipientId: recipient.id,
                recipientName: recipient.name || recipient.full_name
            });

            if (result.success) {
                successCount++;
            } else {
                failureCount++;
            }

            // Add small delay to prevent rate limiting (100ms)
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        console.log(`✅ Bulk send complete: ${successCount} sent, ${failureCount} failed`);

        return {
            total: recipients.length,
            success: successCount,
            failed: failureCount,
            results: results
        };
    },

    /**
     * Parse webhook payload
     * Handle incoming webhook data from WhatsApp provider
     */
    parseWebhookPayload: (payload) => {
        try {
            // This structure depends on your WhatsApp provider
            // Adjust based on actual webhook format
            return {
                messageId: payload.id || payload.message_id,
                status: payload.status,
                phone: payload.phone || payload.from,
                timestamp: payload.timestamp,
                rawPayload: payload
            };
        } catch (error) {
            console.error('❌ Error parsing webhook payload:', error.message);
            throw error;
        }
    },

    /**
     * Validate phone number format
     */
    validatePhoneNumber: (phone) => {
        // Remove all non-numeric characters
        const cleaned = phone.replace(/\D/g, '');

        // Check if it's a valid length (10-15 digits)
        if (cleaned.length < 10 || cleaned.length > 15) {
            return false;
        }

        return true;
    }
};
