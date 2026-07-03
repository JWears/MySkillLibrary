import { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getCosmosService } from '../services/cosmos.js';
import { authenticateRequest } from '../middleware/auth.js';

/**
 * Users API Handlers
 * 
 * User profile management
 */

/**
 * GET /api/users/me - Get current user's profile
 */
export async function getMe(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const authResult = authenticateRequest(request);
        if (!authResult.success) {
            return authResult.response;
        }
        const userId = authResult.user.userId;
        const cosmos = getCosmosService();
        const profile = await cosmos.getUserProfile(userId);

        if (!profile) {
            // Create default profile if doesn't exist
            // Use name from JWT if available
            const name = authResult.user.name || 'Unknown User';
            await cosmos.createOrUpdateUser(userId, {
                name,
                email: ''
            });
            
            return {
                status: 200,
                jsonBody: {
                    user: {
                        id: userId,
                        name,
                        email: ''
                    }
                }
            };
        }

        return {
            status: 200,
            jsonBody: { user: profile }
        };
    } catch (error) {
        context.error('Error getting user profile:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to retrieve user profile' }
        };
    }
}

export const usersHandlers = {
    getMe
};
