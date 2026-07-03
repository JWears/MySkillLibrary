/**
 * Azure Functions API Entry Point
 * 
 * This file registers all HTTP triggers with Azure Functions v4.
 * Each function handles a specific API route.
 */
import { app } from '@azure/functions';
import { skillsHandlers } from './functions/skills.js';
import { favoritesHandlers } from './functions/favorites.js';
import { usersHandlers } from './functions/users.js';
import { authHandlers } from './functions/auth.js';

// Health check endpoint (used by the extension's online/offline detection)
app.http('health', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'health',
    handler: async () => ({ status: 200, jsonBody: { status: 'ok' } })
});

// Authentication endpoints
app.http('authLogin', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'auth/login',
    handler: authHandlers.login
});

app.http('authMe', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'auth/me',
    handler: authHandlers.me
});

app.http('authRefresh', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'auth/refresh',
    handler: authHandlers.refresh
});

// Skills CRUD endpoints
app.http('getSkills', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'skills',
    handler: skillsHandlers.getAll
});

app.http('getSkill', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'skills/{id}',
    handler: skillsHandlers.getById
});

app.http('createSkill', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'skills',
    handler: skillsHandlers.create
});

app.http('updateSkill', {
    methods: ['PUT'],
    authLevel: 'anonymous',
    route: 'skills/{id}',
    handler: skillsHandlers.update
});

app.http('deleteSkill', {
    methods: ['DELETE'],
    authLevel: 'anonymous',
    route: 'skills/{id}',
    handler: skillsHandlers.remove
});

// Marketplace endpoint (public approved skills)
app.http('getMarketplace', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'marketplace',
    handler: skillsHandlers.getMarketplace
});

// Favorites sync endpoints
app.http('getFavorites', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'favorites',
    handler: favoritesHandlers.get
});

app.http('syncFavorites', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'favorites',
    handler: favoritesHandlers.sync
});

// User profile endpoint
app.http('getMe', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'users/me',
    handler: usersHandlers.getMe
});
