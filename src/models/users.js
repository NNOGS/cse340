
import db from './db.js';
import bcrypt from 'bcrypt';

/**
 * Creates a new user in the database.
 */
const createUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO public.users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3, (
            SELECT role_id
            FROM public.roles
            WHERE role_name = 'user'
        ))
        RETURNING user_id;
    `;

    const queryParams = [name, email, passwordHash];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create user');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID:', result.rows[0].user_id);
    }

    return result.rows[0].user_id;
};


/**
 * Finds a user by email address.
 */
const findUserByEmail = async (email) => {
    const query = `
        SELECT
    users.user_id,
    users.name,
    users.email,
    users.password_hash,
    users.role_id,
    roles.role_name
FROM public.users
INNER JOIN public.roles
    ON users.role_id = roles.role_id
WHERE users.email = $1;
    `;

    const queryParams = [email];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        return null;
    }

    return result.rows[0];
};

/**
 * Retrieves all registered users and their roles.
 */
const getAllUsers = async () => {
    const query = `
        SELECT
            users.user_id,
            users.name,
            users.email,
            roles.role_name
        FROM public.users
        INNER JOIN public.roles
            ON users.role_id = roles.role_id
        ORDER BY users.user_id;
    `;

    const result = await db.query(query);

    return result.rows;
};

/**
 * Verifies a password against its stored hash.
 */
const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

/**
 * Authenticates a user using email and password.
 */
const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        return null;
    }

    const passwordMatches = await verifyPassword(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        return null;
    }

    const { password_hash, ...authenticatedUser } = user;

    return authenticatedUser;
};

export { createUser, authenticateUser, getAllUsers };
