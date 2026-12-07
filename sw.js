const VERSI = "nura-v1";
const INTI = ["./", "index.html", "quran-halaman.html", "tafsir.html", "tajwid.html", "makharij.html", "target.html", "qibla.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
    e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(INTI); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
    e.waitUntil(caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
    const r = e.request;
    if (r.method !== "GET") return;
    const u = new URL(r.url);

    // Berkas website sendiri: tampilkan dari cache lebih dulu, perbarui di latar
    if (u.origin === location.origin) {
        e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (ada) {
            const jaringan = fetch(r).then(function (res) {
                if (res.ok) { const salinan = res.clone(); caches.open(VERSI).then(function (c) { c.put(r, salinan); }); }
                return res;
            }).catch(function () { return ada; });
            return ada || jaringan;
        }));
        return;
    }

    // Data Al-Qur'an, jadwal sholat, dan font: utamakan jaringan, cadangan dari cache (agar bisa dibuka tanpa internet)
    if (/alquran\.cloud|aladhan|gstatic|googleapis/.test(u.hostname)) {
        e.respondWith(fetch(r).then(function (res) {
            if (res.ok) { const salinan = res.clone(); caches.open(VERSI).then(function (c) { c.put(r, salinan); }); }
            return res;
        }).catch(function () { return caches.match(r); }));
    }
});
