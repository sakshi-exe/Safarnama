
# Safarnama — AI-Powered Travel Companion

> **Plan less. Explore more. Make every journey memorable.**

Safarnama is an AI-powered travel planning platform designed to turn scattered travel research into one personalized travel experience.

Instead of switching between multiple platforms for destinations, itineraries, maps, weather, packing, outfits, music, and travel stories, Safarnama brings the experience together in one place.

---

## Why Safarnama?

Planning a trip sounds exciting — until you actually have to plan it.

You search for destinations on one platform, routes on another, weather somewhere else, create an itinerary manually, prepare a packing list, find attractions, and spend hours deciding what to actually do.

**Safarnama simplifies this entire process.**

Users can provide:

- Destination
- Budget
- Trip duration
- Mood
- Interests
- Travel preferences

Safarnama then helps create a personalized travel experience around those preferences.

---

## Features

### AI Travel Planner

Generate personalized travel plans based on destination, mood, interests, budget, and travel preferences.

### Smart Route Planning

Explore destinations and attractions through interactive maps and route visualization.

### Mood-Based Travel

Choose the kind of experience you want from options such as:

- Chill
- Adventure
- Romantic
- Party
- Food
- Relaxing

Recommendations can be adapted according to the selected travel mood.

### Smart Itineraries

Create structured day-wise travel plans with activities and places to explore.

### Weather Intelligence

Access weather information and receive travel-related recommendations based on conditions.

### Packing Checklist

Create and manage a personalized checklist for your journey.

### Outfit Suggestions

Get travel outfit recommendations based on destination and weather.

### Travel Music

Discover music and playlists that complement your travel mood.

### Travel Stories

Explore and create travel-inspired stories and memories.

### Share Your Journey

Create shareable travel cards for trips and experiences.

### Luxury Travel

Explore curated luxury destinations and premium travel experiences.

### Explore & Discover

Discover destinations, hidden gems, travel trends, and nearby attractions.

### Travel Assistant

Get travel assistance and recommendations throughout the planning process.

---

## User Journey

```text
User
  |
  v
Choose Destination
  |
  v
Select Mood & Interests
  |
  v
Set Budget & Preferences
  |
  v
Travel Planning
  |
  v
Personalized Trip
  |
  +---- Itinerary
  |
  +---- Routes & Maps
  |
  +---- Weather
  |
  +---- Packing
  |
  +---- Outfit Suggestions
  |
  +---- Music
  |
  +---- Travel Stories
  |
  v
Start the Journey
````

---

## Target Users

Safarnama is designed for:

* College students
* Budget travelers
* Solo travelers
* Families
* Couples
* Adventure seekers
* Working professionals
* Travel creators and influencers

---

## What Makes Safarnama Different?

Traditional travel platforms generally focus on **searching, comparing, and booking**.

Safarnama focuses on creating a **personalized travel experience around the journey**.

| Traditional Travel Platforms | Safarnama                        |
| ---------------------------- | -------------------------------- |
| Search destinations          | Personalized discovery           |
| Basic recommendations        | Preference-based recommendations |
| Manual itinerary             | Structured trip planning         |
| Separate map tools           | Integrated route experience      |
| Generic travel information   | Mood-based planning              |
| Separate packing lists       | Integrated packing assistance    |
| Separate travel content      | Travel storytelling              |
| Booking-focused              | Experience-focused               |

> **Safarnama doesn't just help you plan a trip — it helps you experience it.**

---

## Tech Stack

### Frontend

* React 19
* Vite
* Tailwind CSS
* Framer Motion
* React Router
* React Leaflet
* Leaflet
* Lucide React
* React Icons
* TSParticles

### APIs & Utilities

* Axios
* Google Maps integration
* Leaflet Routing Machine
* File Saver
* HTML-to-Image

### Mobile

* Capacitor
* Android

---

## Project Structure

```text
Safarnama/
│
├── android/
│
├── public/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── AIChat.jsx
│   │   ├── DestinationHero.jsx
│   │   ├── DestinationMap.jsx
│   │   ├── MoodSelector.jsx
│   │   ├── PackingChecklist.jsx
│   │   ├── SmartRouteMap.jsx
│   │   ├── TravelTrends.jsx
│   │   ├── WeatherWidget.jsx
│   │   └── ...
│   │
│   ├── data/
│   │   └── moodDestinations.js
│   │
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── Home.jsx
│   │   ├── Explore.jsx
│   │   ├── AIPlanner.jsx
│   │   ├── Planner.jsx
│   │   ├── Results.jsx
│   │   ├── DestinationPage.jsx
│   │   ├── LuxuryTrips.jsx
│   │   ├── TravelStories.jsx
│   │   ├── Profile.jsx
│   │   └── ...
│   │
│   ├── utils/
│   │   ├── extractPlaces.js
│   │   └── generateItinerary.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── capacitor.config.json
└── README.md
```

---

## Getting Started

### Clone the repository

```bash
git clone https://github.com/sakshi-exe/Safarnama.git
```

### Navigate to the project

```bash
cd Safarnama
```

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

---

## Android Development

Safarnama also includes a Capacitor-based Android project.

Build the web application:

```bash
npm run build
```

Sync the build with Android:

```bash
npx cap sync android
```

Open the Android project:

```bash
npx cap open android
```

---

## Available Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the development server |
| `npm run build`   | Create a production build    |
| `npm run preview` | Preview the production build |
| `npm run lint`    | Run ESLint                   |

---

## Design Philosophy

Safarnama follows a modern travel-editorial design philosophy focused on:

* Clean and intuitive interfaces
* Immersive destination experiences
* Smooth interactions and animations
* Personalized recommendations
* Responsive design
* Minimal friction
* A balance between exploration and utility

The goal is to make Safarnama feel less like a traditional travel dashboard and more like a **digital travel companion**.

---

## Business Model

Safarnama can follow a **Freemium + Partnership** model.

### Free

* Basic trip planning
* Limited recommendations
* Basic itinerary generation
* Destination discovery

### Premium

* Advanced personalized planning
* Extended travel assistance
* Detailed itineraries
* Premium travel experiences
* Export and sharing features

### Additional Revenue Opportunities

* Hotel affiliate partnerships
* Travel booking commissions
* Sponsored destinations
* Tourism partnerships
* Travel brand collaborations

---

## Future Roadmap

### Phase 1 — Smart Planning

* AI itinerary generation
* Personalized recommendations
* Smart maps
* Weather integration

### Phase 2 — Travel Assistance

* Real-time AI travel assistant
* Live route optimization
* Dynamic itinerary updates
* Travel alerts

### Phase 3 — Travel Marketplace

* Hotel bookings
* Transport bookings
* Activity bookings
* Travel packages

### Phase 4 — Travel Community

* User-generated travel stories
* Reviews
* Shared itineraries
* Travel communities
* Creator partnerships

### Phase 5 — Global Expansion

* Multilingual travel planning
* International destinations
* Regional travel intelligence
* Global travel partnerships

---

## Business Potential

Safarnama sits at the intersection of:

```text
Artificial Intelligence
        +
Travel Technology
        +
Personalization
        +
Digital Experiences
```

As a digital platform, Safarnama has the potential to scale across destinations and user segments without requiring significant physical infrastructure.

---

## Vision

The vision behind Safarnama is to make travel planning as simple as having a conversation with a knowledgeable travel companion.

Instead of asking:

> "Where should I go?"

Safarnama aims to answer:

> **"Where should I go, what should I do, how should I experience it, and how can I make the journey memorable?"**

---

## Developer

### Sakshi Rakhade

AI/ML Student | Developer | Research Enthusiast | Community Builder

Safarnama is a project built around a simple idea: **technology should make exploration easier, more personal, and more meaningful.**

---

## Links

**GitHub:**
[https://github.com/sakshi-exe/Safarnama](https://github.com/sakshi-exe/Safarnama)

**Live Demo:**
[https://safarnama-65wxewckk-sakshi14506s-projects.vercel.app](https://safarnama-65wxewckk-sakshi14506s-projects.vercel.app)

---

## Support

If you find Safarnama interesting, consider giving the repository a star on GitHub.

---

# Safarnama

### **Plan less. Explore more. Make every journey memorable.**

Built with curiosity, code, and a love for exploration.
