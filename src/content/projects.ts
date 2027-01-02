import type { StaticImageData } from "next/image";
import devTask from "@/assets/projects/devtask.webp";
import interviewMaster from "@/assets/projects/interview-master.webp";
import ticketReel from "@/assets/projects/ticketreel.webp";

export type Project = {
  slug: string;
  title: string;
  kind: string;
  year: string;
  /** One sentence for cards, and the start of the meta description. */
  summary: string;
  metaDescription: string;
  intro: string;
  image: StaticImageData;
  imageAlt: string;
  live: string;
  source: string;
  stack: string[];
  /** Top to bottom: the first layer is the interface and carries the screenshot. */
  layers: { name: string; detail: string }[];
  notes: { heading: string; body: string }[];
};

export const projects: Project[] = [
  {
    slug: "interview-master",
    title: "Interview Master",
    kind: "Full-stack web app",
    year: "2026",
    summary:
      "Paste a job description, upload your resume, and get a report on how to prepare for that exact interview.",
    metaDescription:
      "Interview Master is a full-stack interview preparation app by Rajesh Thapa, built with React, Node.js, Express, MongoDB and the Gemini API.",
    intro:
      "You give it a job description, your resume as a PDF and a few sentences about yourself. It returns a report for that specific role: a match score, technical and behavioural questions with the reason each one gets asked, the skills you're missing ranked by severity, and a day-by-day plan.",
    image: interviewMaster,
    imageAlt:
      "Interview Master home page with the heading Answer it here first, beside a practice interview question on a card",
    live: "https://interviewmaster.trajesh.com.np",
    source: "https://github.com/rtjsh-dev/interview-master",
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini API", "Zod", "Puppeteer"],
    layers: [
      { name: "Interface", detail: "React, Vite and React Router, styled with Sass" },
      { name: "API", detail: "Express, with JWT cookies and Google sign-in" },
      { name: "Report generation", detail: "Gemini, with every response checked by Zod" },
      { name: "Resume PDF", detail: "Puppeteer prints cleaned HTML to A4" },
      { name: "Storage", detail: "MongoDB holds each user's reports and finished PDFs" },
    ],
    notes: [
      {
        heading: "AI output is checked before it's saved",
        body: "Gemini is asked for JSON that follows a schema, and the response is validated with Zod. If a question arrives without its reasoning or its answer, the report is generated again.",
      },
      {
        heading: "One model going down doesn't stop it",
        body: "Requests retry with a growing delay, then move down a list of four Gemini models when one is overloaded or rate-limited.",
      },
      {
        heading: "Resumes are cleaned, printed once and cached",
        body: "Generated resume HTML is stripped to a short list of safe tags before Puppeteer turns it into a PDF. The finished file is stored with the report, so a second download doesn't call the model again.",
      },
      {
        heading: "Reports stay private",
        body: "Every report lookup is filtered by the signed-in user, and PDF downloads are limited to five every 15 minutes.",
      },
    ],
  },
  {
    slug: "devtask",
    title: "Dev Task",
    kind: "Full-stack web app",
    year: "2026",
    summary:
      "A daily task manager. Keep what you have to do on a drag-and-drop board, get reminded before it is due, and see what you got through.",
    metaDescription:
      "Dev Task is a full-stack daily task manager by Rajesh Thapa, built with Next.js, React, TypeScript, Tailwind CSS, Node.js, Express, REST, MongoDB and Mongoose.",
    intro:
      "A daily task manager. Tasks sit on a drag-and-drop board, moving from one stage to the next as the day goes on. It reminds you before a task is due, and keeps a record of what you got through so you can see how far you've come.",
    image: devTask,
    imageAlt:
      "Dev Task home page with the heading Your day on one board, beside task blocks stacked on steps for To do, Doing, Waiting, Done and Dropped",
    live: "https://devtask.trajesh.com.np/",
    source: "https://github.com/rtjsh-dev/DevTasks.git",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "REST",
      "MongoDB",
      "Mongoose",
    ],
    layers: [
      { name: "Interface", detail: "Next.js, React, TypeScript and Tailwind CSS: the drag-and-drop board" },
      { name: "API", detail: "Node.js and Express, exposing the tasks over a REST API" },
      { name: "Database", detail: "MongoDB with Mongoose for tasks, due dates and finished work" },
    ],
    notes: [
      {
        heading: "Cards move before the server answers",
        body: "Dragging a task to another column updates the board straight away and saves in the background. If saving fails, the card goes back to where it was.",
      },
      {
        heading: "Reminders come before the deadline",
        body: "Every task has a due date, and a reminder is raised before that time. Changing a task works its reminder out again, so it never points at the old deadline.",
      },
      {
        heading: "You can see what you got through",
        body: "Finished work stays on the board instead of disappearing, so there is a record of what you completed and how the day went.",
      },
    ],
  },
  {
    slug: "ticketreel",
    title: "Ticket Reel",
    kind: "Full-stack web app",
    year: "2026",
    summary:
      "A booking site for a small chain of cinemas: pick a film and a time, choose seats on a live map of the hall, pay and get a ticket with a QR code.",
    metaDescription:
      "Ticket Reel is a cinema booking site by Rajesh Thapa with live seat maps and QR tickets, built with React, Vite, TypeScript, Fastify, Prisma, PostgreSQL and Redis.",
    intro:
      "A booking site for a small chain of cinemas. People pick a film and a time, choose seats on a live map of the hall, pay and get a ticket with a QR code. Three rules hold even when many people want the same seats at once: a seat is never sold twice, a retried request never books or charges twice, and seats that are held or booked but not paid for free themselves.",
    image: ticketReel,
    imageAlt:
      "TicketReel film page with the heading Nine Floors Down, its poster and a row of film posters along the bottom",
    live: "https://ticketreel.trajesh.com.np",
    source: "https://github.com/rtjsh-dev/cinema_booking.git",
    stack: ["TypeScript", "Fastify", "Prisma", "PostgreSQL", "Redis", "React", "Vite"],
    layers: [
      { name: "Interface", detail: "React and Vite: film listings, showtimes and a live map of the hall" },
      { name: "API", detail: "Fastify in TypeScript, serving showtimes, seat holds and bookings" },
      { name: "Data", detail: "Prisma with PostgreSQL for films, halls, showtimes and tickets" },
      { name: "Holds", detail: "Redis keeps seat holds and frees the ones that go unpaid" },
    ],
    notes: [
      {
        heading: "A seat is never sold twice",
        body: "When two people go for the same seat at once, only one claim can succeed. Every hold and booking is checked against the seat, so the second customer can't pay for a seat that's already gone.",
      },
      {
        heading: "A retry never books or charges twice",
        body: "A request sent again, because the connection dropped or the button was pressed twice, resolves to the booking that already exists instead of creating another one.",
      },
      {
        heading: "Unpaid seats free themselves",
        body: "Seats that are held or booked but not paid for return to the hall when their time runs out, so an abandoned checkout doesn't keep a seat out of reach.",
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
