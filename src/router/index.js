import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import WorksView from '../views/WorksView.vue'
import UpdatesView from '../views/UpdatesView.vue'
import ProjectDetailView from '../views/ProjectDetailView.vue'
import ContactView from '../views/ContactView.vue'
import SitesView from '../views/SitesView.vue'
import InterestsView from '../views/InterestsView.vue'
import NotFoundView from '../views/NotFoundView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/about', name: 'about', component: AboutView },
  { path: '/updates', name: 'updates', component: UpdatesView },
  { path: '/works', name: 'works', component: WorksView },
  { path: '/works/:slug', name: 'project', component: ProjectDetailView, props: true },
  { path: '/contact', name: 'contact', component: ContactView },
  { path: '/sites', name: 'sites', component: SitesView, alias: '/tools' },
  { path: '/interests', name: 'interests', component: InterestsView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

export function createAppRouter(history = createWebHistory()) {
  return createRouter({ history, routes, scrollBehavior: () => ({ top: 0 }) })
}
