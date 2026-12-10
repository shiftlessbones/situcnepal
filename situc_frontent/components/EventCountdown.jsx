"use client";

import React, { useEffect, useState } from "react";

const calculateTimeLeft = (dateTime) => {
  const difference = new Date(dateTime).getTime() - Date.now();

  if (difference <= 0) {
    return null;
  }

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

export const EventCountdown = ({ dateTime, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState(undefined);

  useEffect(() => {
    const updateCountdown = () => setTimeLeft(calculateTimeLeft(dateTime));
    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, [dateTime]);

  if (timeLeft === undefined) {
    return <p className="event-countdown-finished">Calculating event countdown…</p>;
  }

  if (timeLeft === null) {
    return <p className="event-countdown-finished">This event has started or concluded.</p>;
  }

  return (
    <div className={`event-countdown${compact ? " event-countdown--compact" : ""}`}>
      {Object.entries(timeLeft).map(([label, value]) => (
        <div key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
};