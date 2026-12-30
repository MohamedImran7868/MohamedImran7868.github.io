import { type RouteConfig, layout, route } from '@react-router/dev/routes';

// "ms?" keeps English and Bahasa Melayu on the same route, so the 3D scene stays on screen when the language changes.
export default [
  layout('layout/Shell.tsx', [
    route('ms?', 'routes/home.tsx'),
    route('ms?/quick', 'routes/quick.tsx'),
    route('ms?/projects/:slug', 'routes/project.tsx'),
    route('*', 'routes/not-found.tsx'),
  ]),
] satisfies RouteConfig;
