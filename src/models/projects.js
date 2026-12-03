
import db from './db.js';


const getAllProjects = async () => {
const query = `
    SELECT
        sp.project_id,
        sp.organization_id,
        sp.title,
        sp.description,
        sp.location,
        sp.date,
        o.name AS organization_name
    FROM public.service_projects sp
    JOIN public.organization o
        ON sp.organization_id = o.organization_id
    ORDER BY sp.date ASC;
`;

    const result = await db.query(query);

    return result.rows;
};


const getProjectsByOrganizationId = async (organizationId) => {
      const query = `
        SELECT
          project_id,
          organization_id,
          title,
          description,
          location,
          date
        FROM public.service_projects
        WHERE organization_id = $1
        ORDER BY date;
      `;
      
      const queryParams = [organizationId];
      const result = await db.query(query, queryParams);

      return result.rows;
};


const getProjectDetails = async (projectId) => {
    const query = `
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.location,
            sp.date,
            o.name AS organization_name
        FROM public.service_projects sp
        JOIN public.organization o
            ON sp.organization_id = o.organization_id
        WHERE sp.project_id = $1;
    `;

    const queryParams = [projectId];
    const result = await db.query(query, queryParams);

    return result.rows.length > 0 ? result.rows[0] : null;
};

/**
 * Creates a new service project in the database.
 */
const createProject = async (title, description, location, date, organizationId) => {
    const query = `
        INSERT INTO public.service_projects (
            title,
            description,
            location,
            date,
            organization_id
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const queryParams = [
        title,
        description,
        location,
        date,
        organizationId
    ];

    const result = await db.query(query, queryParams);

    return result.rows[0].project_id;
};


/**
 * Updates an existing service project in the database.
 */
const updateProject = async (projectId, title, description, location, date, organizationId) => {
    const query = `
        UPDATE public.service_projects
        SET
            title = $1,
            description = $2,
            location = $3,
            date = $4,
            organization_id = $5
        WHERE project_id = $6
        RETURNING project_id;
    `;

    const queryParams = [
        title,
        description,
        location,
        date,
        organizationId,
        projectId
    ];

    const result = await db.query(query, queryParams);

    return result.rows[0];
};


/**
 * Adds a user as a volunteer for a project.
 */
const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO public.project_volunteers (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING;
    `;

    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

/**
 * Removes a user from a project's volunteer list.
 */
const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM public.project_volunteers
        WHERE user_id = $1 AND project_id = $2;
    `;

    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

/**
 * Gets all projects a user has volunteered for.
 */
const getVolunteerProjects = async (userId) => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            sp.location,
            sp.date,
            o.name AS organization_name
        FROM public.project_volunteers pv
        JOIN public.service_projects sp
            ON pv.project_id = sp.project_id
        JOIN public.organization o
            ON sp.organization_id = o.organization_id
        WHERE pv.user_id = $1
        ORDER BY sp.date ASC;
    `;

    const queryParams = [userId];
    const result = await db.query(query, queryParams);

    return result.rows;
};


export { getAllProjects, getProjectsByOrganizationId, getProjectDetails, createProject, updateProject, addVolunteer, removeVolunteer, getVolunteerProjects };
 