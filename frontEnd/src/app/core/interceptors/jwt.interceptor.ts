import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  if (typeof window === 'undefined') {
    return next(req);
  }

  // Endpoints qui ne nécessitent pas d'authentification
  const publicEndpoints = [
    '/login',
    '/forgot-password',
    '/reset-password',
    '/register', // endpoints de registration
    '/parents/register',
    '/doctors/register',
    '/patients/register'
  ];
  
  // Extraire le chemin de l'URL (sans query params et hash)
  let urlPath = req.url.toLowerCase();
  try {
    // Si c'est une URL complète, extraire le chemin
    const urlObj = new URL(req.url);
    urlPath = urlObj.pathname.toLowerCase();
  } catch {
    // Si ce n'est pas une URL complète, enlever les query params manuellement
    const queryIndex = urlPath.indexOf('?');
    if (queryIndex !== -1) {
      urlPath = urlPath.substring(0, queryIndex);
    }
    const hashIndex = urlPath.indexOf('#');
    if (hashIndex !== -1) {
      urlPath = urlPath.substring(0, hashIndex);
    }
  }
  
  // Vérifier si le chemin correspond à un endpoint public
  // On cherche soit directement l'endpoint, soit avec le préfixe /mic1
  const isPublicEndpoint = publicEndpoints.some(endpoint => {
    const endpointLower = endpoint.toLowerCase();
    // Vérifier si le chemin se termine par l'endpoint (avec ou sans /mic1)
    return urlPath === endpointLower || 
           urlPath.endsWith('/mic1' + endpointLower) ||
           urlPath.endsWith(endpointLower) ||
           urlPath.includes('/mic1' + endpointLower + '/') ||
           urlPath.includes('/mic1' + endpointLower + '?') ||
           urlPath.includes('/mic1' + endpointLower + '#') ||
           urlPath.includes('/' + endpointLower + '/') ||
           urlPath.includes('/' + endpointLower + '?') ||
           urlPath.includes('/' + endpointLower + '#');
  });

  // Ne pas ajouter le token pour les endpoints publics
  if (isPublicEndpoint) {
    console.log('[JWT Interceptor] Endpoint public détecté, pas de token ajouté. URL:', req.url, 'Path:', urlPath);
    return next(req);
  }

  const token = localStorage.getItem('token');
  
  if (token) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedRequest);
  }
  
  return next(req);
};
