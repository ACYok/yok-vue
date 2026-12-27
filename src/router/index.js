import { createRouter, createWebHistory } from 'vue-router'
import { getProjectBySlug } from '../data/projects.js'
import { getMomentBySlug, getMomentParagraphs } from '../data/moments.js'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import MomentsView from '../views/MomentsView.vue'
import MomentDetailView from '../views/MomentDetailView.vue'
import WorksView from '../views/WorksView.vue'
import UpdatesView from '../views/UpdatesView.vue'
import ProjectDetailView from '../views/ProjectDetailView.vue'
import ContactView from '../views/ContactView.vue'
import SitesView from '../views/SitesView.vue'
import InterestsView from '../views/InterestsView.vue'
import NotFoundView from '../views/NotFoundView.vue'

export const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      title: 'YOK · 个人网站',
      description: 'YOK 的个人网站：个人介绍、作品与项目、常用站点、喜好与更新动态。',
    },
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
    meta: {
      title: '关于 · YOK',
      description: '关于 YOK：个人简介、现在在做什么、技能、经历与奖项。',
    },
  },
  {
    path: '/moments',
    name: 'moments',
    component: MomentsView,
    meta: {
      title: '碎碎念 · YOK',
      description: 'YOK 的碎碎念：随手记下的一些小事。',
    },
  },
  {
    path: '/moments/:slug',
    name: 'moment',
    component: MomentDetailView,
    props: true,
    meta: {
      title: '碎碎念 · YOK',
      description: 'YOK 的碎碎念。',
    },
  },
  {
    path: '/updates',
    name: 'updates',
    component: UpdatesView,
    meta: {
      title: '动态 · YOK',
      description: 'YOK 的个人站点与项目更新日志。',
    },
  },
  {
    path: '/works',
    name: 'works',
    component: WorksView,
    meta: {
      title: '作品 · YOK',
      description: 'YOK 的作品与项目列表，包含项目介绍、技术栈与演示链接。',
    },
  },
  {
    path: '/works/:slug',
    name: 'project',
    component: ProjectDetailView,
    props: true,
    meta: {
      title: '作品详情 · YOK',
      description: 'YOK 的作品与项目详情。',
    },
  },
  {
    path: '/contact',
    name: 'contact',
    component: ContactView,
    meta: {
      title: '联系 · YOK',
      description: '联系 YOK：邮箱、电话 / 微信、GitHub 与 CSDN。',
    },
  },
  {
    path: '/sites',
    name: 'sites',
    component: SitesView,
    alias: '/tools',
    meta: {
      title: '常用站点 · YOK',
      description: 'YOK 的常用站点导航，按开发、AI、学习、工作与工具分组。',
    },
  },
  {
    path: '/interests',
    name: 'interests',
    component: InterestsView,
    meta: {
      title: '喜好 · YOK',
      description: 'YOK 的喜好：音乐播放器、游戏与动漫。',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: {
      title: '页面不存在 · YOK',
      description: '你访问的页面不存在或已被移动。',
    },
  },
]

function resolveMeta(to) {
  if (to.name === 'moment') {
    const slug = Array.isArray(to.params.slug) ? to.params.slug[0] : to.params.slug
    const moment = getMomentBySlug(slug)
    if (moment) {
      return {
        title: `${moment.title || moment.date} · 碎碎念 · YOK`,
        description: getMomentParagraphs(moment).join(' ').slice(0, 80),
      }
    }
  }
  if (to.name === 'project') {
    const slug = Array.isArray(to.params.slug) ? to.params.slug[0] : to.params.slug
    const project = getProjectBySlug(slug)
    if (project) {
      return { title: `${project.name} · YOK`, description: project.summary }
    }
  }
  return to.meta || {}
}

export function createAppRouter(history = createWebHistory()) {
  const router = createRouter({ history, routes, scrollBehavior: () => ({ top: 0 }) })
  router.afterEach((to) => {
    if (typeof document === 'undefined') return
    const { title, description } = resolveMeta(to)
    if (title) document.title = title
    if (description) {
      let tag = document.querySelector('meta[name="description"]')
      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute('name', 'description')
        document.head.appendChild(tag)
      }
      tag.setAttribute('content', description)
    }
  })
  return router
}
