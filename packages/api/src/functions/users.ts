import { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getCosmosService } from '../services/cosmos.js';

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
        const userId = getUserId(request);
        const cosmos = getCosmosService();
        const profile = await cosmos.getUserProfile(userId);

        if (!profile) {
            // Create default profile if doesn't exist
            await cosmos.createOrUpdateUser(userId, {
                name: 'Unknown User',
                email: ''
            });
            
            return {
                status: 200,
                jsonBody: {
                    user: {
                        id: userId,
                        name: 'Unknown User',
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

function getUserId(request: HttpRequest): string {
    return request.headers.get('x-user-id') || 'default-user';
}

export const usersHandlers = {
    getMe
};
