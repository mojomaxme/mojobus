// Service Worker for Mojobus - Cache for 1 month
const CACHE_NAME = 'mojobus-cache-v1';
const CACHE_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

// Files to cache immediately
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  // Add other static files as needed
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opening cache and adding static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Static assets cached successfully');
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('New cache activated');
      return self.clients.claim();
    })
  );
});

// Fetch event - serve from cache when possible
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Skip external requests (Nostr relays, etc.)
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Return cached version if available
        if (cachedResponse) {
          // Check if cache is still valid (30 days)
          const cachedTime = cachedResponse.headers.get('sw-cached-time');
          if (cachedTime) {
            const age = Date.now() - parseInt(cachedTime);
            if (age < CACHE_DURATION) {
              return cachedResponse;
            }
          } else {
            return cachedResponse;
          }
        }

        // Otherwise, fetch from network
        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response since streams can only be read once
            const responseToCache = response.clone();
            
            // Add to cache with timestamp
            caches.open(CACHE_NAME)
              .then((cache) => {
                // Create a new response with cache timestamp
                const headers = new Headers(responseToCache.headers);
                headers.append('sw-cached-time', Date.now().toString());
                
                const cachedResponse = new Response(responseToCache.body, {
                  status: responseToCache.status,
                  statusText: responseToCache.statusText,
                  headers: headers
                });
                
                cache.put(event.request, cachedResponse);
                console.log('Cached new resource:', event.request.url);
              });

            return response;
          })
          .catch(() => {
            // If network fails, try to serve from cache anyway
            return caches.match(event.request);
          });
      })
  );
});

// Background sync for Nostr content (optional - for future use)
self.addEventListener('sync', (event) => {
  if (event.tag === 'nostr-sync') {
    event.waitUntil(
      // Sync logic for Nostr content could go here
      console.log('Background sync for Nostr content')
    );
  }
});

// Push notification handler (optional - for future use)
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New content available',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Explore this new world',
        icon: '/favicon.ico'
      },
      {
        action: 'close',
        title: 'Close notification',
        icon: '/favicon.ico'
      },
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Mojobus - New Content', options)
  );
});