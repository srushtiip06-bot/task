require('dotenv').config();
console.log('Loading app...');
const app = require('./app');
console.log('App loaded successfully');

const PORT = process.env.PORT || 8080;
console.log(`Starting server on port ${PORT}...`);

app.listen(
    PORT, 
    () => {
        console.log(`✅ Server listening on http://localhost:${PORT}`);
        console.log(`✅ Also available at http://10.20.11.11:${PORT}`);
    }
).on('error', (err) => {
    console.error('❌ Server failed to start:', err);
});

const cors = require('cors');

// Enable CORS for all routes
app.use(cors({
  origin: '*', // In production, replace with your frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));