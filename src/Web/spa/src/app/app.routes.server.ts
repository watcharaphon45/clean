import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Products loads live data from the API, so it must not be prerendered at build
  // time (the backend isn't running then). Render it on the client instead.
  {
    path: 'products',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
