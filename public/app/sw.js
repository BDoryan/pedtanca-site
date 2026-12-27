// Remplace l’ancien service worker afin que les navigations reçoivent la redirection du serveur.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
