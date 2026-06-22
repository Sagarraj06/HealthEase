import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import Maps from "./Components/Maps";
import Askai from "./Components/Askai";
import Appointment from "./Components/Appointment";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/maps" element={<Maps />} />
        <Route path="/askai" element={<Askai />} />
        <Route path="/appointment" element={<Appointment />} />
      </Routes>
    </Router>
  );
}
