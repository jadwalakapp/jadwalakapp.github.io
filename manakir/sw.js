/* The site moved: clear what this address kept on the phone and step aside. Touches only its own store. */
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('manakir-')) await caches.delete(k); await registration.unregister() })()));
