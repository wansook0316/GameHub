import React from "react";
import ReactDOM from "react-dom/client";
import { HubApp } from "./HubApp";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <HubApp />
  </React.StrictMode>,
);
