import { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getCosmosService } from '../services/cosmos.js';
import { Skill, PersonalSkillInput } from '../types/skill.js';
import { authenticateRequest } from '../middleware/auth.js';

/**
 * Skills API Handlers
 * 
 * HTTP handlers for skill CRUD operations and marketplace
 */

/**
 * GET /api/skills - Get all skills for the authenticated user
 */
export async function getAll(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const authResult = authenticateRequest(request);
        if (!authResult.success) {
            return authResult.response;
        }
        const userId = authResult.user.userId;
        const cosmos = getCosmosService();
        const skills = await cosmos.getAllSkills(userId);

        return {
            status: 200,
            jsonBody: { skills }
        };
    } catch (error) {
        context.error('Error getting skills:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to retrieve skills' }
        };
    }
}

/**
 * GET /api/skills/{id} - Get a specific skill
 */
export async function getById(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const skillId = request.params.id;
        if (!skillId) {
            return { status: 400, jsonBody: { error: 'Skill ID is required' } };
        }

        const authResult = authenticateRequest(request);
        if (!authResult.success) {
            return authResult.response;
        }
        const userId = authResult.user.userId;
        const cosmos = getCosmosService();
        const skill = await cosmos.getSkillById(skillId, userId);

        if (!skill) {
            return { status: 404, jsonBody: { error: 'Skill not found' } };
        }

        return {
            status: 200,
            jsonBody: { skill }
        };
    } catch (error) {
        context.error('Error getting skill:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to retrieve skill' }
        };
    }
}

/**
 * POST /api/skills - Create a new skill
 */
export async function create(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const authResult = authenticateRequest(request);
        if (!authResult.success) {
            return authResult.response;
        }
        const userId = authResult.user.userId;
        context.log(`[create] userId: ${userId}`);
        
        const body = await request.json() as PersonalSkillInput;
        context.log(`[create] body:`, JSON.stringify(body));

        if (!body.name || !body.content) {
            return {
                status: 400,
                jsonBody: { error: 'Name and content are required' }
            };
        }

        const cosmos = getCosmosService();
        context.log(`[create] Calling cosmos.createSkill...`);
        const skill = await cosmos.createSkill(body as any, userId);
        context.log(`[create] Created skill:`, JSON.stringify(skill));

        return {
            status: 201,
            jsonBody: { skill }
        };
    } catch (error) {
        context.error('Error creating skill:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to create skill' }
        };
    }
}

/**
 * PUT /api/skills/{id} - Update a skill
 */
export async function update(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const skillId = request.params.id;
        if (!skillId) {
            return { status: 400, jsonBody: { error: 'Skill ID is required' } };
        }

        const authResult = authenticateRequest(request);
        if (!authResult.success) {
            return authResult.response;
        }
        const userId = authResult.user.userId;
        const updates = await request.json() as Partial<Skill>;

        const cosmos = getCosmosService();
        const skill = await cosmos.updateSkill(skillId, updates, userId);

        if (!skill) {
            return { status: 404, jsonBody: { error: 'Skill not found' } };
        }

        return {
            status: 200,
            jsonBody: { skill }
        };
    } catch (error) {
        context.error('Error updating skill:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to update skill' }
        };
    }
}

/**
 * DELETE /api/skills/{id} - Delete a skill
 */
export async function remove(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const skillId = request.params.id;
        if (!skillId) {
            return { status: 400, jsonBody: { error: 'Skill ID is required' } };
        }

        const authResult = authenticateRequest(request);
        if (!authResult.success) {
            return authResult.response;
        }
        const userId = authResult.user.userId;
        const cosmos = getCosmosService();
        const deleted = await cosmos.deleteSkill(skillId, userId);

        if (!deleted) {
            return { status: 404, jsonBody: { error: 'Skill not found' } };
        }

        return {
            status: 204
        };
    } catch (error) {
        context.error('Error deleting skill:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to delete skill' }
        };
    }
}

/**
 * GET /api/marketplace - Get public approved skills
 */
export async function getMarketplace(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const cosmos = getCosmosService();
        const skills = await cosmos.getMarketplaceSkills();

        return {
            status: 200,
            jsonBody: { skills }
        };
    } catch (error) {
        context.error('Error getting marketplace skills:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to retrieve marketplace skills' }
        };
    }
}

export const skillsHandlers = {
    getAll,
    getById,
    create,
    update,
    remove,
    getMarketplace
};
