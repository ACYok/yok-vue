import { createApp } from 'vue'
import './assets/main.css'
import App from './App.vue'
import { createAppRouter } from './router/index.js'

createApp(App).use(createAppRouter()).mount('#app')
