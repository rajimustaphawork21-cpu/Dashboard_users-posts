import { createApp } from 'vue'

import App from '@/App.vue'
import { registerPlugins } from '@core/utils/plugins'

// Styles
import '@core/scss/template/index.scss'
import '@styles/styles.scss'

import ToastPlugin from 'vue-toast-notification'
import 'vue-toast-notification/dist/theme-sugar.css'

// Create vue app
const app = createApp(App)

// Register plugins
registerPlugins(app)
app.use(ToastPlugin)
// Mount vue app
app.mount('#app')
