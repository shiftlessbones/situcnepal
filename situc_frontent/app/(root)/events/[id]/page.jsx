"use client";

import { EventCountdown } from "@/components/EventCountdown";
import { useParams } from "next/navigation";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function EventDetailPage() {
  const { id } = useParams();
  const { eventsData = [] } = useWebsiteContent();
  const event = eventsData.find((item) => String(item.id) === String(id));

  if (!event) {
    return (
      <main className="event-detail event-detail--missing">
        <p>Event not found.</p>
      </main>
    );
  }

  return (
    <main className="event-detail">
      <header className="event-detail-heading">
        <div>
          <p>
            {event.category} · {event.status}
          </p>
          <h1>{event.title}</h1>
          <p>{event.description}</p>
        </div>

        <div className="event-date-block">
          <span>{event.nepaliDate}</span>
          <strong>{event.time}</strong>
          <small>{event.location}</small>
        </div>
      </header>

      <section className="event-detail-countdown">
        <p>Countdown to the event</p>
        <EventCountdown dateTime={event.dateTime} />
      </section>

      <section className="event-detail-visual">
        {event.photo ? (
          <img src={event.photo} alt={event.photoAlt || event.title} />
        ) : (
          <div aria-hidden="true">
            <span>{event.nepaliDay}</span>
            <small>{event.nepaliDate}</small>
          </div>
        )}
      </section>

      <div className="event-detail-content">
        <section>
          <p>Programme</p>
          <h2>Event Agenda</h2>
          <ol>
            {event.agenda.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>

        <aside>
          <p>Event Information</p>
          <dl>
            <div>
              <dt>Venue</dt>
              <dd>{event.venue}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{event.location}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>{event.contact}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </main>
  );
}