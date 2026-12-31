import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OTP from "./pages/OTP";
import Personalize from "./pages/Personalize";
import Home from "./pages/Home";
import Planner from "./pages/Planner";
import AIPlanner from "./pages/AIPlanner";
import Results from "./pages/Results";
import Explore from "./pages/Explore";
import MyTrips from "./pages/MyTrips";
import About from "./pages/About";

import DestinationPage from "./pages/DestinationPage";
import LuxuryTrips from "./pages/LuxuryTrips";
import PackageDetails from "./pages/PackageDetails";
import TravelStories from "./pages/TravelStories";
import TrendPage from "./pages/TrendPage";

import Profile from "./pages/Profile";
import Share from "./pages/Share";
import NotFound from "./pages/NotFound";
import AIChatBubble from "./components/AIChatBubble";
import ProtectedRoute from "./components/ProtectedRoute";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function FloatingConcierge() {
  const { pathname } = useLocation();
  const hiddenRoutes = ["/ai-planner", "/login", "/register", "/otp", "/personalize"];
  if (hiddenRoutes.includes(pathname)) return null;
  return <AIChatBubble />;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* LANDING & AUTH */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/otp" element={<OTP />} />
        <Route
          path="/personalize"
          element={
            <ProtectedRoute>
              <Personalize />
            </ProtectedRoute>
          }
        />

        {/* CORE APP */}
        <Route path="/home" element={<Home />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/ai-planner" element={<AIPlanner />} />
        <Route path="/results" element={<Results />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/my-trips" element={<MyTrips />} />
        <Route path="/about" element={<About />} />

        {/* DESTINATION & EDITORIAL PAGES */}
        <Route path="/destination" element={<DestinationPage />} />
        <Route path="/luxury" element={<LuxuryTrips />} />
        <Route path="/package" element={<PackageDetails />} />
        <Route path="/story" element={<TravelStories />} />
        <Route path="/trend" element={<TrendPage />} />

        {/* USER & FALLBACK */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="/share" element={<Share />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <FloatingConcierge />
    </BrowserRouter>
  );
}

export default App;
