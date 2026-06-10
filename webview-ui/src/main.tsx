import React from 'react';
import ReactDOM from 'react-dom/client';
import '@vscode/codicons/dist/codicon.css';
import './App.css';
import App from './App';

/**
 * React Entry Point
 * 
 * This is where React mounts to the DOM.
 * Similar to Angular's bootstrapApplication() or platformBrowserDynamic().bootstrapModule()
 * 
 * ReactDOM.createRoot() creates a root for React to render into
 * .render() renders the App component into that root
 */
ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
