
import db from './db.js';
import bcrypt from 'bcrypt';

// Create a new user with the default user role
export async function createUser(name, email, passwordHash) {
    const sql = `
        INSERT INTO users (name, email, password_hash, role_id)
        VALUES (
            $1,
            $2,
            $3,
            (SELECT role_id FROM roles WHERE role_name = 'user')
        )
        RETURNING user_id, name, email, role_id;
    `;

    const result = await db.query(sql, [name, email, passwordHash]);

    return result.rows[0];
}

// Find a user by email address
async function findUserByEmail(email) {
    const sql = `
        SELECT
            users.user_id,
            users.name,
            users.email,
            users.password_hash,
            users.role_id,
            roles.role_name
        FROM users
        INNER JOIN roles
            ON users.role_id = roles.role_id
        WHERE users.email = $1;
    `;

    const result = await db.query(sql, [email]);

    return result.rows[0];
}

// Verify a plain-text password against its hash
async function verifyPassword(password, passwordHash) {
    return await bcrypt.compare(password, passwordHash);
}

// Authenticate a user using email and password
export async function authenticateUser(email, password) {
    const user = await findUserByEmail(email);

    // Return null if the user does not exist
    if (!user) {
        return null;
    }

    // Check whether the password matches
    const passwordIsValid = await verifyPassword(
        password,
        user.password_hash
    );

    if (!passwordIsValid) {
        return null;
    }

    // Remove password_hash before returning the user
    const { password_hash, ...safeUser } = user;

    return safeUser;
}

// Get all registered users and their roles
export async function getAllUsers() {
    const sql = `
        SELECT
            users.user_id,
            users.name,
            users.email,
            roles.role_name
        FROM users
        INNER JOIN roles
            ON users.role_id = roles.role_id
        ORDER BY users.user_id ASC;
    `;

    const result = await db.query(sql);
    return result.rows;
}
