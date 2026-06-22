import React, { createContext, useEffect, useState } from "react";
import { doctors as localDoctors } from "../assets/assets";
import axios from "axios";

// Create the context
export const AppContext = createContext();

const AppContextProvider = (props) => {
  const [doctors, setDoctors] = useState(localDoctors);
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const getDoctors = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/doctors`);
      if (res.data) {
        setDoctors(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch doctors:", err);
    }
  };

  useEffect(() => {
    getDoctors();
  }, []);

  const value = {
    doctors,
    refreshDoctors: getDoctors,
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;
