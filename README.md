# DogTok
# 🐶 DogTok

DogTok is a lightweight **React + TypeScript** app delivering a full-screen, vertical feed of random dog images and videos.  
It feels fast, native, and tactile — with smooth scroll-snap navigation, smart prefetching, and precise autoplay/pause behavior.

---

## 🚀 Features

- **Native-feel feed behavior** – full-screen vertical snap per item that works with touch, mouse wheel, trackpad, keyboard arrows, and click-and-drag.  
- **Seamless autoplay/pause** – videos play automatically when in view and pause when out of view.  
- **Smart prefetching & deduplication** – caches seen URLs to reduce flicker and bandwidth waste.  
- **Lightweight & performant** – uses native browser APIs (`IntersectionObserver`, `scroll-snap`) for responsiveness and minimal dependencies.  
- **Polished UX** – per-item loading spinners, smooth transitions, and a status indicator (e.g. “3 / 12”).  
- **Clean architecture** – fetching, caching, and paging handled by a single custom hook: `useDogFeed`.  

---

## 🧠 Technical Highlights

- **IntersectionObserver** – detects the active item efficiently without heavy scroll listeners.  
- **Native scroll-snap** – provides buttery-smooth momentum scrolling on mobile and desktop.  
- **Hook-based data flow** – `useDogFeed` encapsulates fetching, caching, and prefetch logic for maintainability.  
- **Autoplay compliance** – videos are muted and use `playsInline` to respect browser autoplay rules.  
- **Graceful edge handling** – duplicate URLs skipped, fetch errors retried, and loading states shown per item.  

---

## 🛠️ Getting Started

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
