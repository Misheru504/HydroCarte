import '/src/style.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { createApp } from 'vue';
import App from '/src/App.vue';

setWorkerUrl(workerUrl);
createApp(App).mount('#app');
