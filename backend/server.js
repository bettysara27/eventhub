const express = require("express");
const app = express();
app.use(express.json());

// Our in-memory "database" of events
// (Hackathon has only 3 seats so you can test what happens when it's full)
let events = [
  { id: 1, title: "DevOps Workshop",       date: "2026-12-10", venue: "Seminar Hall A", seats: 30,  participants: [] },
  { id: 2, title: "AI & ML Guest Lecture", date: "2026-12-15", venue: "Main Auditorium", seats: 100, participants: [] },
  { id: 3, title: "Hackathon 2026",        date: "2026-12-20", venue: "Computer Lab 3",  seats: 3,   participants: [] },
];

// Health check: a quick "is the backend alive?" test
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// List all events (we send seats left, not the private participant details)
app.get("/api/events", (req, res) => {
  const list = events.map(e => ({
    id: e.id,
    title: e.title,
    date: e.date,
    venue: e.venue,
    seatsLeft: e.seats - e.participants.length,
  }));
  res.json(list);
});

// Register for one event
app.post("/api/events/:id/register", (req, res) => {
  const event = events.find(e => e.id === Number(req.params.id));
  const { name, email } = req.body;

  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }
  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }
  if (event.participants.length >= event.seats) {
    return res.status(400).json({ error: "Sorry, this event is full" });
  }
  if (event.participants.some(p => p.email === email)) {
    return res.status(400).json({ error: "This email is already registered for this event" });
  }

  event.participants.push({ name, email });
  res.status(201).json({ message: `${name}, you are registered for ${event.title}!` });
});

app.listen(5000, "0.0.0.0", () => {
  console.log("EventHub backend running on http://localhost:5000");
});