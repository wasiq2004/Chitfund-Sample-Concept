import app from './app.js';
import { initializeDatabase } from './config/db.js';
import { config } from './config/env.js';

const startServer = async () => {
    try {
        // Initialize database connection
        await initializeDatabase();

        // Start server
        const PORT = config.server.port;
        app.listen(PORT, () => {
            console.log('');
            console.log('═══════════════════════════════════════════════════════');
            console.log('🚀 Chit CRM Server Started Successfully');
            console.log('═══════════════════════════════════════════════════════');
            console.log(`📍 Server running on: http://localhost:${PORT}`);
            console.log(`🌍 Environment: ${config.server.env}`);
            console.log(`💾 Database: ${config.db.database}`);
            console.log('═══════════════════════════════════════════════════════');
            console.log('');
            console.log('📋 Available Endpoints:');
            console.log('  GET    /health');
            console.log('  GET    /api/dashboard/stats');
            console.log('  GET    /api/dashboard/category-breakdown');
            console.log('  POST   /api/categories');
            console.log('  GET    /api/categories');
            console.log('  GET    /api/categories/:id');
            console.log('  POST   /api/users');
            console.log('  GET    /api/users');
            console.log('  GET    /api/users/:id');
            console.log('  GET    /api/users/category/:categoryId');
            console.log('  PATCH  /api/users/:id/payment-status');
            console.log('  GET    /api/campaigns/templates');
            console.log('  POST   /api/campaigns/templates/refresh');
            console.log('  POST   /api/campaigns/trigger');
            console.log('  POST   /api/campaigns/send-unpaid');
            console.log('  GET    /api/campaigns');
            console.log('  GET    /api/campaigns/:id');
            console.log('  GET    /api/campaigns/category/:categoryId');
            console.log('═══════════════════════════════════════════════════════');
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Promise Rejection:', err);
    process.exit(1);
});

// Start the server
startServer();
