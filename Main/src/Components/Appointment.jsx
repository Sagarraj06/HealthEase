import React, { useEffect } from "react";

const Appointment = () => {
  useEffect(() => {
    // Redirect to the appointment frontend
    window.location.replace("http://localhost:5173/");
  }, []);

  return (
    <div>
      <p>Redirecting to Appointment Page...</p>
    </div>
  );
};

export default Appointment;
