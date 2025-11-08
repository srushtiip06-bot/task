const express = require("express");
const router = express.Router();

// Simple chatbot endpoint that matches Chatbot.js
router.get('/chat', async (req, res) => {
    try {
        const message = req.query.message;

        if (!message) {
            return res.status(400).json({ 
                error: 'Message parameter is required' 
            });
        }

        // Simple response logic - you can replace this with actual AI processing
        let response = '';
        const lowerMessage = message.toLowerCase();

        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            response = "Hello! How can I assist you with your construction project today?";
        } else if (lowerMessage.includes('labour') || lowerMessage.includes('worker')) {
            response = "I can help you with labour management. You can register new workers, track attendance, and manage payments through the Labour section.";
        } else if (lowerMessage.includes('inventory') || lowerMessage.includes('equipment')) {
            response = "For inventory management, you can track equipment, check availability, and manage stock levels through the Inventory section.";
        } else if (lowerMessage.includes('rental') || lowerMessage.includes('rent')) {
            response = "Equipment rental features allow you to track rented items, manage returns, and monitor rental periods.";
        } else if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
            response = "Payment management includes tracking labour payments, rental fees, and generating payment reports.";
        } else if (lowerMessage.includes('help')) {
            response = "I can help you with:\n• Labour management\n• Inventory tracking\n• Equipment rentals\n• Payment processing\n• Site management\n\nJust ask about any of these topics!";
        } else {
            response = `I understand you're asking about '${message}'. For specific assistance with construction management, please use the dashboard features or ask me about labour, inventory, rentals, or payments.`;
        }

        res.json({ answer: response });

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ 
            error: 'Internal server error' 
        });
    }
});

module.exports = router; 
