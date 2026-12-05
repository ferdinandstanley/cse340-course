
import bcrypt from 'bcrypt';
import { createUser } from '../models/users.js';
import {
    authenticateUser,
    getAllUsers
} from '../models/users.js';
import { getUserVolunteeredProjects } from '../models/projects.js';

// Display the registration form
export function showUserRegistrationForm(req, res) {
    res.render('register', {
        title: 'Register'
    });
}

// Process user registration
export async function processUserRegistrationForm(req, res) {
    try {
        const { name, email, password } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).render('register', {
                title: 'Register',
                error: 'All fields are required.'
            });
        }

        // Hash the password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create the user in the database
        await createUser(name, email, passwordHash);

        // Redirect after successful registration
        return res.redirect('/');

    } catch (error) {
        console.error('Registration error:', error);

        // Handle duplicate email
        if (error.code === '23505') {
            return res.status(409).render('register', {
                title: 'Register',
                error: 'This email is already registered.'
            });
        }

        return res.status(500).render('register', {
            title: 'Register',
            error: 'Something went wrong. Please try again.'
        });
    }
}

// Display the login form
export function showLoginForm(req, res) {
    res.render('login', {
        title: 'Login'
    });
}

// Process user login
export async function processLoginForm(req, res) {
    try {
        const { email, password } = req.body;

        const user = await authenticateUser(email, password);

        if (user) {
            req.session.user = user;

            req.flash('success', 'You have successfully logged in.');

            console.log('Logged in user:', user);

            // Redirect to dashboard after successful login
            return res.redirect('/dashboard');
        }

        req.flash('error', 'Invalid email or password.');

        return res.redirect('/login');

    } catch (error) {
        console.error('Login error:', error);

        req.flash('error', 'Something went wrong. Please try again.');

        return res.redirect('/login');
    }
}

// Process user logout
export function processLogout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.redirect('/');
        }

        res.redirect('/login');
    });
}

// Middleware to protect routes that require authentication
export const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }

    next();
};

// Middleware to restrict access based on user role
export const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access that page.');
            return res.redirect('/login');
        }

        if (req.session.user.role_name !== role) {
            req.flash('error', 'You do not have permission to access that page.');
            return res.redirect('/dashboard');
        }

        next();
    };
};

// Display the user's dashboard
export async function showDashboard(req, res) {
    const user = req.session.user;

    // Get all projects the user has volunteered for
    const volunteeredProjects = await getUserVolunteeredProjects(user.user_id);

    res.render('dashboard', {
        title: 'Dashboard',
        name: user.name,
        email: user.email,
        volunteeredProjects
    });
}

// Display all registered users
export async function showAllUsers(req, res) {
    try {
        const users = await getAllUsers();

        res.render('users', {
            title: 'All Registered Users',
            users
        });

    } catch (error) {
        console.error('Error retrieving users:', error);

        req.flash('error', 'Unable to retrieve users.');

        return res.redirect('/dashboard');
    }
}
