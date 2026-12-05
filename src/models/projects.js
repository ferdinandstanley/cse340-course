
import db from './db.js';

// Get all service projects
export const getAllProjects = async () => {
    const result = await db.query(`
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.location,
            sp.date,
            o.name AS organization_name
        FROM service_project AS sp
        INNER JOIN organization AS o
            ON sp.organization_id = o.organization_id
        ORDER BY sp.date ASC, sp.project_id ASC
    `);

    return result.rows;
};

// Get projects belonging to one organization
export const getProjectsByOrganizationId = async (organizationId) => {
    const result = await db.query(`
        SELECT
            project_id,
            organization_id,
            title,
            description,
            location,
            date
        FROM service_project
        WHERE organization_id = $1
        ORDER BY date ASC, project_id ASC
    `, [organizationId]);

    return result.rows;
};

// Get upcoming service projects
export const getUpcomingProjects = async (number_of_projects) => {
    const result = await db.query(`
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.date,
            sp.location,
            o.name AS organization_name
        FROM service_project AS sp
        INNER JOIN organization AS o
            ON sp.organization_id = o.organization_id
        WHERE sp.date >= CURRENT_DATE
        ORDER BY sp.date ASC, sp.project_id ASC
        LIMIT $1
    `, [number_of_projects]);

    return result.rows;
};

// Get one service project by its ID
export const getProjectDetails = async (id) => {
    const result = await db.query(`
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.date,
            sp.location,
            o.name AS organization_name
        FROM service_project AS sp
        INNER JOIN organization AS o
            ON sp.organization_id = o.organization_id
        WHERE sp.project_id = $1
    `, [id]);

    return result.rows[0];
};

// Create a new service project
export const createProject = async (
    title,
    description,
    location,
    date,
    organizationId
) => {
    const sql = `
        INSERT INTO service_project (
            title,
            description,
            location,
            date,
            organization_id
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const values = [
        title,
        description,
        location,
        date,
        organizationId
    ];

    const result = await db.query(sql, values);

    return result.rows[0];
};

// Update an existing service project
export const updateProject = async (
    projectId,
    title,
    description,
    location,
    date,
    organizationId
) => {
    const sql = `
        UPDATE service_project
        SET
            title = $1,
            description = $2,
            location = $3,
            date = $4,
            organization_id = $5
        WHERE project_id = $6
        RETURNING project_id;
    `;

    const values = [
        title,
        description,
        location,
        date,
        organizationId,
        projectId
    ];

    const result = await db.query(sql, values);

    if (result.rowCount === 0) {
        throw new Error('Service project not found');
    }

    return result.rows[0];
};

// Add a user as a volunteer for a service project
export const addVolunteer = async (userId, projectId) => {
    const sql = `
        INSERT INTO project_volunteers (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING;
    `;

    const result = await db.query(sql, [userId, projectId]);

    return result.rowCount;
};

// Remove a user as a volunteer from a service project
export const removeVolunteer = async (userId, projectId) => {
    const sql = `
        DELETE FROM project_volunteers
        WHERE user_id = $1 AND project_id = $2;
    `;

    const result = await db.query(sql, [userId, projectId]);

    return result.rowCount;
};

// Get all service projects a user has volunteered for
export const getUserVolunteeredProjects = async (userId) => {
    const sql = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            sp.location,
            sp.date,
            o.name AS organization_name
        FROM project_volunteers AS pv
        INNER JOIN service_project AS sp
            ON pv.project_id = sp.project_id
        INNER JOIN organization AS o
            ON sp.organization_id = o.organization_id
        WHERE pv.user_id = $1
        ORDER BY sp.date ASC, sp.project_id ASC;
    `;

    const result = await db.query(sql, [userId]);

    return result.rows;
};
