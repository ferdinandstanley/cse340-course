
import {
    organizationValidation,
    checkOrganizationData,
    checkNewOrganizationData,
    projectValidation,
    checkProjectData,
    checkEditProjectData,
    categoryValidation,
    checkNewCategoryData,
    checkEditCategoryData
} from './middleware/validation.js';

import express from 'express';

import { showHomePage } from './controllers/index.js';

import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm
} from './controllers/organizations.js';

import {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    processVolunteer,
    processRemoveVolunteer
} from './controllers/projects.js';

import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    showAssignCategoriesForm,
    processAssignCategoriesForm
} from './controllers/categories.js';

import { testErrorPage } from './controllers/errors.js';

import {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    showDashboard,
    requireRole,
    showAllUsers
} from './controllers/users.js';

const router = express.Router();

// Home page
router.get('/', showHomePage);

// User Registration
router.get('/register', showUserRegistrationForm);
router.post('/register', processUserRegistrationForm);

// User Login
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);

// User Logout
router.get('/logout', processLogout);

// Protected dashboard route
router.get('/dashboard', requireLogin, showDashboard);

// Admin-only users page
router.get('/users', requireRole('admin'), showAllUsers);

// Organizations
router.get('/organizations', showOrganizationsPage);
router.get('/organization/:id', showOrganizationDetailsPage);

// Create organization - Admin only
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);

router.post(
    '/new-organization',
    requireRole('admin'),
    organizationValidation,
    checkNewOrganizationData,
    processNewOrganizationForm
);

// Edit organization - Admin only
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);

router.post(
    '/edit-organization/:id',
    requireRole('admin'),
    organizationValidation,
    checkOrganizationData,
    processEditOrganizationForm
);

// Projects
router.get('/projects', showProjectsPage);

// Create project - Admin only
router.get('/new-project', requireRole('admin'), showNewProjectForm);

router.post(
    '/new-project',
    requireRole('admin'),
    projectValidation,
    checkProjectData,
    processNewProjectForm
);

// Edit project - Admin only
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm);

router.post(
    '/edit-project/:id',
    requireRole('admin'),
    projectValidation,
    checkEditProjectData,
    processEditProjectForm
);

// Individual project details
router.get('/project/:id', showProjectDetailsPage);

// Volunteer for a service project (logged-in users only)
router.get(
    '/project/:id/volunteer',
    requireLogin,
    processVolunteer
);

// Remove volunteer signup (logged-in users only)
router.get(
    '/project/:id/unvolunteer',
    requireLogin,
    processRemoveVolunteer
);

// Categories
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);

// Create category - Admin only
router.get('/new-category', requireRole('admin'), showNewCategoryForm);

router.post(
    '/new-category',
    requireRole('admin'),
    categoryValidation,
    checkNewCategoryData,
    processNewCategoryForm
);

// Edit category - Admin only
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm);

router.post(
    '/edit-category/:id',
    requireRole('admin'),
    categoryValidation,
    checkEditCategoryData,
    processEditCategoryForm
);

// Assign categories to a project - Admin only
router.get(
    '/assign-categories/:projectId',
    requireRole('admin'),
    showAssignCategoriesForm
);

router.post(
    '/assign-categories/:projectId',
    requireRole('admin'),
    processAssignCategoriesForm
);

// Test route for server errors
router.get('/test-error', testErrorPage);

export default router;
