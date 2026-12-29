import type { StaticImageData } from "next/image";
import devTasks from "@/assets/projects/devtasks.webp";
import interviewMaster from "@/assets/projects/interview-master.webp";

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
    slug: "devtasks",
    title: "DevTasks",
    kind: "Full-stack web app",
    year: "2026",
    summary: "Plan your day on a drag-and-drop board, get reminded before things are due, and see what you got through.",
    metaDescription:
      "DevTasks is a full-stack task manager by Rajesh Thapa, built with Next.js, TypeScript, Express and MongoDB, with reminders and a 3D view of your board.",
    intro:
      "Tasks move from To do to Done on a board, by dragging their cards or the matching blocks on a flight of 3D stairs. It reminds you in the app and by email before something is due, times focus sessions with breaks in between, and charts what you finished each week. The start page works without an account.",
    image: devTasks,
    imageAlt:
      "DevTasks start page with the heading Your day on one board, beside tasks shown as coloured blocks on 3D stairs",
    live: "https://devtask.trajesh.com.np",
    source: "https://github.com/rtjsh-dev/DevTasks",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js", "Node.js", "Express", "MongoDB"],
    layers: [
      { name: "Interface", detail: "Next.js, React and Tailwind CSS: board, table and calendar" },
      { name: "3D stairs", detail: "Three.js draws every task as a block you can drag" },
      { name: "API", detail: "Express, with cookie sessions and Google sign-in" },
      { name: "Reminders", detail: "Checked every minute, sent in the app and by email" },
      { name: "Storage", detail: "MongoDB holds tasks, reminders and focus sessions" },
    ],
    notes: [
      {
        heading: "Cards move before the server answers",
        body: "Dropping a card updates the board straight away and saves in the background. If saving fails, the card goes back to where it was.",
      },
      {
        heading: "Reminders follow the task",
        body: "Every change to a task works out its reminders again: the morning before it's due, 15 minutes before it starts, and after three days of waiting. Each one is claimed in a single database update, so running several servers doesn't send it twice.",
      },
      {
        heading: "The focus timer survives a reload",
        body: "It counts down to a saved end time, so it carries on after a reload and shows the same in every tab. Sessions that can't be sent wait in the browser, and each has its own id, so sending one again doesn't count it twice.",
      },
      {
        heading: "You can try it before signing up",
        body: "The start page has a working board with sample tasks. Any you add wait in the browser tab, then move to your own board when you create an account.",
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
