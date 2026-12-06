
import 'dotenv/config';
import express from 'express';
import session from 'express-session';

import { testConnection } from './src/models/db.js';
import router from './src/routes.js';
import flashMiddleware from './src/middleware/flash.js';

const app = express();

// Trust Render's reverse proxy for secure HTTPS cookies
app.set('trust proxy', 1);

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Set the view engine
app.set('view engine', 'ejs');

// Set the views directory
app.set('views', './src/views');

// Make NODE_ENV available in EJS templates
app.locals.NODE_ENV = NODE_ENV;

// ========================================
// MIDDLEWARE CONFIGURATION
// ========================================

// Parse incoming form submissions
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public folder
app.use(express.static('public'));

// Configure session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'development-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// Make login status available to EJS templates
app.use((req, res, next) => {
    res.locals.isLoggedIn = !!req.session.user;
    res.locals.currentUser = req.session.user || null;
    next();
});

// Configure flash messages
app.use(flashMiddleware);

// ========================================
// APPLICATION ROUTES
// ========================================

app.use(router);

// ========================================
// ERROR HANDLING
// ========================================

// Handle requests for pages that do not exist (404)
app.use((req, res, next) => {
    const err = new Error('Page Not Found');
    err.status = 404;
    next(err);
});

// Global error handler (404 and 500)
app.use((err, req, res, next) => {
    console.error('Error occurred:', err.message);
    console.error('Stack trace:', err.stack);

    const status = err.status || 500;
    const template = status === 404 ? '404' : '500';

    const context = {
        title: status === 404 ? 'Page Not Found' : 'Server Error',
        error: err.message,
        stack: err.stack
    };

    res.status(status).render(`errors/${template}`, context);
});

// ========================================
// START EXPRESS SERVER
// ========================================

const server = app.listen(PORT, () => {
    console.log(`Server is running at http://127.0.0.1:${PORT}`);
    console.log(`Environment: ${NODE_ENV}`);
});

// Listen for server errors
server.on('error', (error) => {
    console.error('SERVER ERROR:', error);
});

// ========================================
// TEST DATABASE CONNECTION
// ========================================

testConnection()
    .then(() => {
        console.log('Database connection test completed.');
    })
    .catch((error) => {
        console.error('DATABASE CONNECTION TEST FAILED:', error);
    });
