import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './style.css'
import { Localization } from './services/Localization'

// Fire and forget locale bootstrap so UI strings can use translations quickly.
Localization.bootstrap()

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
