import { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getCosmosService } from '../services/cosmos.js';
import { getUserIdFromRequest } from '../middleware/auth.js';

/**
 * Favorites API Handlers
 * 
 * Sync user favorites between devices
 */

/**
 * GET /api/favorites - Get user's favorites
 */
export async function get(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const userId = getUserIdFromRequest(request);
        const cosmos = getCosmosService();
        const favorites = await cosmos.getFavorites(userId);

        return {
            status: 200,
            jsonBody: { favorites }
        };
    } catch (error) {
        context.error('Error getting favorites:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to retrieve favorites' }
        };
    }
}

/**
 * POST /api/favorites - Sync favorites
 */
export async function sync(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const userId = getUserIdFromRequest(request);
        const { favorites } = await request.json() as { favorites: string[] };

        if (!Array.isArray(favorites)) {
            return {
                status: 400,
                jsonBody: { error: 'Favorites must be an array' }
            };
        }

        const cosmos = getCosmosService();
        const synced = await cosmos.syncFavorites(userId, favorites);

        return {
            status: 200,
            jsonBody: { favorites: synced }
        };
    } catch (error) {
        context.error('Error syncing favorites:', error);
        return {
            status: 500,
            jsonBody: { error: 'Failed to sync favorites' }
        };
    }
}

export const favoritesHandlers = {
    get,
    sync
};
