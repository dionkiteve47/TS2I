import { HttpBackend } from '@angular/common/http';
import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { ServerApiBackend } from './core/server-api-backend';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    // API_BASE_URL stays '' (relative) on the server too, so transfer-cache keys
    // match the browser's. This backend points those relative URLs at the API.
    ServerApiBackend,
    { provide: HttpBackend, useExisting: ServerApiBackend },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
