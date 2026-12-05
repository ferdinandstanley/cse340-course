-- IMPORTANT:
-- Run this file once when setting up a fresh database.
-- Do not rerun against an already-populated database.
-- ========================================
-- Create Organization Table
-- ========================================

CREATE TABLE organization (
    organization_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_filename VARCHAR(255) NOT NULL
);

INSERT INTO organization (
    name,
    description,
    contact_email,
    logo_filename
)
VALUES
(
    'BrightFuture Builders',
    'A nonprofit focused on improving community infrastructure through sustainable construction projects.',
    'info@brightfuturebuilders.org',
    'brightfuture-logo.png'
),
(
    'GreenHarvest Growers',
    'An urban farming collective promoting food sustainability and education in local neighborhoods.',
    'contact@greenharvest.org',
    'greenharvest-logo.png'
),
(
    'UnityServe Volunteers',
    'A volunteer coordination group supporting local charities and service initiatives.',
    'hello@unityserve.org',
    'unityserve-logo.png'
);


-- Create Service Project Table

CREATE TABLE service_project (
    project_id SERIAL PRIMARY KEY,
    organization_id INTEGER NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    date DATE NOT NULL,

    CONSTRAINT fk_organization
        FOREIGN KEY (organization_id)
        REFERENCES organization(organization_id)
);


-- ==========================================
-- INSERT SERVICE PROJECTS
-- ==========================================

INSERT INTO service_project (
    organization_id,
    title,
    description,
    location,
    date
)
VALUES

-- BrightFuture Builders (ID: 1)

(1, 'Community School Renovation',
 'Renovating classrooms and improving learning facilities for children.',
 'Lagos, Nigeria', '2026-12-05'),

(1, 'Rural Road Improvement',
 'Improving rural roads to provide safer access to local communities.',
 'Ogun State, Nigeria', '2026-12-12'),

(1, 'Safe Drinking Water Initiative',
 'Providing clean and safe drinking water to underserved communities.',
 'Oyo State, Nigeria', '2026-12-19'),

(1, 'Community Health Center Construction',
 'Building a health center to improve access to basic healthcare.',
 'Abuja, Nigeria', '2027-01-10'),

(1, 'Affordable Housing Project',
 'Supporting the construction of affordable homes for low-income families.',
 'Port Harcourt, Nigeria', '2027-01-17'),


-- GreenHarvest Growers (ID: 2)

(2, 'Urban Community Garden',
 'Creating community gardens to promote local food production.',
 'Lagos, Nigeria', '2026-12-06'),

(2, 'School Vegetable Garden Program',
 'Teaching students how to grow vegetables and practice sustainable farming.',
 'Ibadan, Nigeria', '2026-12-13'),

(2, 'Sustainable Farming Workshop',
 'Training farmers on sustainable agricultural practices.',
 'Abeokuta, Nigeria', '2026-12-20'),

(2, 'Tree Planting Initiative',
 'Planting trees to improve the environment and promote greener communities.',
 'Lagos, Nigeria', '2027-01-11'),

(2, 'Community Composting Project',
 'Teaching residents how to convert organic waste into useful compost.',
 'Enugu, Nigeria', '2027-01-18'),


-- UnityServe Volunteers (ID: 3)

(3, 'Neighborhood Cleanup',
 'Organizing volunteers to clean streets and public spaces.',
 'Lagos, Nigeria', '2026-12-07'),

(3, 'Food Donation Drive',
 'Collecting and distributing food to families in need.',
 'Abuja, Nigeria', '2026-12-14'),

(3, 'Elderly Care Outreach',
 'Supporting elderly residents through visits and community assistance.',
 'Port Harcourt, Nigeria', '2026-12-21'),

(3, 'Community Tutoring Program',
 'Providing free tutoring and educational support to young students.',
 'Ibadan, Nigeria', '2027-01-12'),

(3, 'Homeless Support Initiative',
 'Providing essential supplies and support to people experiencing homelessness.',
 'Lagos, Nigeria', '2027-01-19');

-- ==========================================
-- VERIFY ORGANIZATION RECORDS
-- ==========================================

SELECT * FROM organization;

-- ==========================================
-- VERIFY SERVICE PROJECT RECORDS
-- ==========================================

SELECT * FROM service_project;


-- ==========================================
-- CREATE CATEGORY TABLE
-- ==========================================

CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- ==========================================
-- INSERT CATEGORIES
-- ==========================================

INSERT INTO category (name)
VALUES
    ('Community Development'),
    ('Environmental'),
    ('Education'),
    ('Health and Welfare'),
    ('Food Security');

-- ==========================================
-- CREATE PROJECT_CATEGORY TABLE
-- Many-to-many relationship between projects and categories
-- ==========================================

CREATE TABLE project_category (
    project_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,

    PRIMARY KEY (project_id, category_id),

    CONSTRAINT fk_project
        FOREIGN KEY (project_id)
        REFERENCES service_project(project_id),

    CONSTRAINT fk_category
        FOREIGN KEY (category_id)
        REFERENCES category(category_id)
);

-- ==========================================
-- ASSOCIATE PROJECTS WITH CATEGORIES
-- ==========================================

INSERT INTO project_category (project_id, category_id)
SELECT
    sp.project_id,
    c.category_id
FROM (
    VALUES
        ('Community School Renovation', 'Community Development'),
        ('Community School Renovation', 'Education'),
        ('Rural Road Improvement', 'Community Development'),
        ('Safe Drinking Water Initiative', 'Community Development'),
        ('Safe Drinking Water Initiative', 'Health and Welfare'),
        ('Community Health Center Construction', 'Health and Welfare'),
        ('Community Health Center Construction', 'Community Development'),
        ('Affordable Housing Project', 'Community Development'),
        ('Urban Community Garden', 'Environmental'),
        ('Urban Community Garden', 'Food Security'),
        ('School Vegetable Garden Program', 'Education'),
        ('School Vegetable Garden Program', 'Food Security'),
        ('Sustainable Farming Workshop', 'Education'),
        ('Sustainable Farming Workshop', 'Food Security'),
        ('Tree Planting Initiative', 'Environmental'),
        ('Community Composting Project', 'Environmental'),
        ('Neighborhood Cleanup', 'Environmental'),
        ('Neighborhood Cleanup', 'Community Development'),
        ('Food Donation Drive', 'Food Security'),
        ('Food Donation Drive', 'Health and Welfare'),
        ('Elderly Care Outreach', 'Health and Welfare'),
        ('Community Tutoring Program', 'Education'),
        ('Homeless Support Initiative', 'Health and Welfare'),
        ('Homeless Support Initiative', 'Community Development')
) AS project_categories(project_title, category_name)
INNER JOIN service_project AS sp
    ON sp.title = project_categories.project_title
INNER JOIN category AS c
    ON c.name = project_categories.category_name;

-- ==========================================
-- VERIFY CATEGORY RECORDS
-- ==========================================

SELECT * FROM category;

-- ==========================================
-- VERIFY PROJECT-CATEGORY RELATIONSHIPS
-- ==========================================

SELECT
    sp.title AS project_title,
    c.name AS category_name
FROM project_category AS pc
INNER JOIN service_project AS sp
    ON pc.project_id = sp.project_id
INNER JOIN category AS c
    ON pc.category_id = c.category_id
ORDER BY sp.project_id, c.category_id;

-- ==========================================
-- VERIFY TOTAL ASSOCIATIONS
-- Expected: 24
-- ==========================================

SELECT COUNT(*) AS total_associations
FROM project_category;

-- ==========================================
-- VERIFY EVERY PROJECT HAS A CATEGORY
-- Expected: 0
-- ==========================================

SELECT COUNT(*) AS projects_without_categories
FROM service_project AS sp
LEFT JOIN project_category AS pc
    ON sp.project_id = pc.project_id
WHERE pc.project_id IS NULL;

-- Create the roles table
CREATE TABLE IF NOT EXISTS roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);

-- Insert initial roles
INSERT INTO roles (role_name, role_description)
VALUES
    ('user', 'Standard user with basic access'),
    ('admin', 'Administrator with full system access')
ON CONFLICT (role_name) DO NOTHING;

-- Create the users table
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER REFERENCES roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table to track users volunteering for service projects
CREATE TABLE IF NOT EXISTS project_volunteers (
    user_id INTEGER NOT NULL,
    project_id INTEGER NOT NULL,

    PRIMARY KEY (user_id, project_id),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (project_id)
        REFERENCES service_project(project_id)
        ON DELETE CASCADE
);
