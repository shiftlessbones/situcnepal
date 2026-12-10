"use client";

import React, { useEffect, useMemo, useState } from "react";
import { EventCountdown } from "./EventCountdown";

const toNepaliNumerals = (value) =>
  String(value).replace(/[0-9]/g, (digit) => "०१२३४५६७८९"[Number(digit)]);

export const EventCalendar = ({ calendar, events }) => {
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id ?? null);
  const [nepalTime, setNepalTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setNepalTime(
        new Intl.DateTimeFormat("ne-NP", {
          timeZone: "Asia/Kathmandu",
          dateStyle: "full",
          timeStyle: "medium",
        }).format(new Date()),
      );
    };

    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? events[0];
  const eventByDay = useMemo(
    () => new Map(events.map((event) => [event.nepaliDay, event])),
    [events],
  );
  const calendarCells = [
    ...Array.from({ length: calendar.firstWeekday }, () => null),
    ...Array.from({ length: calendar.daysInMonth }, (_, index) => index + 1),
  ];

  return (
    <main className="events-page">
      <header className="events-heading">
        <div>
          <p>Events Calendar</p>
          <h1>Upcoming events in the Nepali calendar</h1>
          <p>Select a marked date to view the event, location and live countdown.</p>
        </div>
        <div className="nepal-live-time">
          <span>नेपाल समय</span>
          <strong>{nepalTime || "Loading Nepal time…"}</strong>
        </div>
      </header>

      <div className="events-layout">
        <section className="nepali-calendar" aria-label="Nepali event calendar">
          <header>
            <div>
              <p>नेपाली पात्रो</p>
              <h2>
                {calendar.monthName} {calendar.yearLabel}
              </h2>
            </div>
            <span>
              {calendar.monthNameEnglish} {calendar.year}
              <small>{calendar.gregorianRange}</small>
            </span>
          </header>

          <div className="calendar-weekdays" aria-hidden="true">
            {calendar.weekdays.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div className="calendar-days">
            {calendarCells.map((day, index) => {
              if (!day) {
                return <span className="calendar-day calendar-day--empty" key={`empty-${index}`} />;
              }

              const event = eventByDay.get(day);
              const isSelected = event?.id === selectedEvent?.id;

              return (
                <button
                  className="calendar-day"
                  data-has-event={Boolean(event)}
                  data-selected={isSelected}
                  type="button"
                  key={day}
                  onClick={() => event && setSelectedEventId(event.id)}
                  disabled={!event}
                  aria-label={
                    event
                      ? `${event.nepaliDate}: ${event.title}`
                      : `${toNepaliNumerals(day)} ${calendar.monthName}`
                  }
                >
                  <span>{toNepaliNumerals(day)}</span>
                  {event && <i aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <footer>
            <span />
            Marked dates have scheduled events
          </footer>
        </section>

        {selectedEvent ? (
          <aside className="event-preview" aria-live="polite">
            <div className="event-preview-topline">
              <span>{selectedEvent.category}</span>
              <strong>{selectedEvent.status}</strong>
            </div>
            <p>{selectedEvent.nepaliDate}</p>
            <h2>{selectedEvent.title}</h2>
            <p>{selectedEvent.summary}</p>

            <dl>
              <div>
                <dt>Time</dt>
                <dd>{selectedEvent.time}</dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>{selectedEvent.venue}</dd>
              </div>
            </dl>

            <div className="event-preview-countdown">
              <p>Event starts in</p>
              <EventCountdown dateTime={selectedEvent.dateTime} compact />
            </div>

            <a href={`/events/${selectedEvent.id}`}>
              <span>View Event Details</span>
              <span aria-hidden="true">→</span>
            </a>
          </aside>
        ) : (
          <aside className="event-preview event-preview--empty">
            <p>No events are scheduled for this month.</p>
          </aside>
        )}
      </div>
    </main>
  );
};
