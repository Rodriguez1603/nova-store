import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, ViewTransitionInfo } from '@angular/router';

function deepest(route: ActivatedRouteSnapshot) {
  while (route.firstChild) route = route.firstChild;
  return route;
}

export function onViewTransition({ transition, from, to }: ViewTransitionInfo) {
  const navigation = inject(Router).currentNavigation();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || navigation?.trigger === 'popstate' || to.fragment) {
    transition.skipTransition();
    return;
  }

  transition.updateCallbackDone.then(() => window.scrollTo({ top: 0, behavior: 'instant' }));

  const target = deepest(to);
  const origin = deepest(from);
  if (target.routeConfig?.path !== 'producto/:id' || origin.routeConfig?.path === 'producto/:id') return;

  const photo = document.querySelector<HTMLElement>(`[data-product="${target.params['id']}"] .media img`);
  if (!photo) return;
  photo.style.viewTransitionName = 'product-photo';
  transition.finished.finally(() => photo.style.removeProperty('view-transition-name'));
}
