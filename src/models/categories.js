import db from './db.js';


const createCategory = async (name) => {
    const query = `
        INSERT INTO public.categories (name)
        VALUES ($1)
        RETURNING *;
    `;

    const queryParams = [name];

    const result = await db.query(query, queryParams);

    return result.rows[0];
};


const updateCategory = async (categoryId, name) => {
    const query = `
        UPDATE public.categories
        SET name = $1
        WHERE category_id = $2
        RETURNING *;
    `;

    const queryParams = [name, categoryId];

    const result = await db.query(query, queryParams);

    return result.rows[0];
};


const getAllCategories = async () => {
    const query = `
     SELECT category_id, name
        FROM public.categories
        ORDER BY category_id;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getCategoryDetails = async (categoryId) => {
    const query = `
        SELECT category_id, name
        FROM public.categories
        WHERE category_id = $1;
    `;

    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);

    return result.rows.length > 0 ? result.rows[0] : null;
};

const getCategoriesByProjectId = async (projectId) => {
    const query = `
        SELECT
            c.category_id,
            c.name
        FROM public.project_categories pc
        JOIN public.categories c
            ON pc.category_id = c.category_id
        WHERE pc.project_id = $1
        ORDER BY c.category_id;
    `;

    const queryParams = [projectId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getProjectsByCategoryId = async (categoryId) => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            sp.location,
            sp.date
        FROM public.project_categories pc
        JOIN public.service_projects sp
            ON pc.project_id = sp.project_id
        WHERE pc.category_id = $1
        ORDER BY sp.date ASC;
    `;

    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

/**
 * Assigns a category to a service project.
 */
const assignCategoryToProject = async (projectId, categoryId) => {
    const query = `
        INSERT INTO public.project_categories (
            project_id,
            category_id
        )
        VALUES ($1, $2);
    `;

    const queryParams = [projectId, categoryId];

    await db.query(query, queryParams);
};

/**
 * Updates all category assignments for a service project.
 */
const updateCategoryAssignments = async (projectId, categoryIds) => {
    const deleteQuery = `
        DELETE FROM public.project_categories
        WHERE project_id = $1;
    `;

    await db.query(deleteQuery, [projectId]);

    for (const categoryId of categoryIds) {
        await assignCategoryToProject(projectId, categoryId);
    }
};
export { createCategory, updateCategory, getAllCategories, getCategoryDetails, getCategoriesByProjectId, getProjectsByCategoryId, updateCategoryAssignments };