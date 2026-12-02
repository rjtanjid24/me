let savedUrl = "";
let savedHash = "";
let lastKnownCount = 0;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'INIT_SYNC') {
    savedUrl = event.data.scriptUrl;
    savedHash = event.data.authHash;
  }
});

// ব্রাউজার ব্যাকগ্রাউন্ডে থাকলে পিরিয়ডিক সিঙ্ক
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-letters' && savedUrl && savedHash) {
    event.waitUntil(checkNewLetters());
  }
});

async function checkNewLetters() {
  try {
    const res = await fetch(`${savedUrl}?auth=${savedHash}`);
    const data = await res.json();
    if (data.status === 'success' && data.payload) {
      const list = JSON.parse(atob(data.payload));
      if (lastKnownCount > 0 && list.length > lastKnownCount) {
        await self.registration.showNotification('নতুন চিঠি এসেছে!', {
          body: 'আপনার ইনবক্সে একটি নতুন চিঠি জমা হয়েছে।',
          icon: 'https://tanjidshuvro.pro.bd/assets/images/gallery/20240503_163901.jpg'
        });
      }
      lastKnownCount = list.length;
    }
  } catch (e) {}
}
