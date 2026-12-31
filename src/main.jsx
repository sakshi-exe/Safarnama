import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { SafarnamaProvider } from "./context/SafarnamaContext";

import "./index.css";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SafarnamaProvider>
      <App />
    </SafarnamaProvider>
  </React.StrictMode>
);
