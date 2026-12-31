import type { StaticImageData } from "next/image";
import interviewMaster from "@/assets/projects/interview-master.webp";
import jobTracker from "@/assets/projects/job-tracker.webp";
import movieRecommender from "@/assets/projects/movie-recommender.webp";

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
    slug: "job-tracker",
    title: "Job Tracker",
    kind: "Front-end web app",
    year: "2025",
    summary: "A place to log every job application and see where each one stands, with no account needed.",
    metaDescription:
      "Job Tracker is a React and Tailwind CSS app by Rajesh Thapa for logging job applications, following eight stages and seeing your offer rate.",
    intro:
      "Add an application with the company, role and source, then move it through eight stages from applied to offer, rejected or withdrawn. A dashboard shows how many are still active, how many you sent in the last 30 days and your offer rate.",
    image: jobTracker,
    imageAlt: "Job Tracker home page with the heading Stay Updated on Your Job Hunt",
    live: "https://job-tracker-9hfg.vercel.app/",
    source: "https://github.com/rtjsh-dev/Job-Tracker",
    stack: ["React", "React Router", "Tailwind CSS", "localStorage"],
    layers: [
      { name: "Interface", detail: "React and Tailwind CSS: dashboard, list and form" },
      { name: "Pages", detail: "React Router moves between home, jobs and dashboard" },
      { name: "Storage", detail: "localStorage, so the data stays in your browser" },
    ],
    notes: [
      {
        heading: "No backend needed",
        body: "Applications are saved to localStorage. There is nothing to sign up for, and your job hunt never leaves your own browser.",
      },
      {
        heading: "The dashboard is worked out from the list",
        body: "Totals, active applications, the 30-day count and the offer rate are all calculated from the saved applications, so they can't fall out of step.",
      },
    ],
  },
  {
    slug: "movie-recommender",
    title: "Movie Recommender",
    kind: "Front-end web app",
    year: "2025",
    summary: "Search for a film, see its rating and year, and find out what other visitors are looking up.",
    metaDescription:
      "Movie Recommender is a React app by Rajesh Thapa that searches films through the TMDB API and ranks what's trending from real visitor searches with Appwrite.",
    intro:
      "The home page lists popular films from TMDB with their poster, rating, language and year. Search narrows it down as you type, and a trending row shows the five films visitors search for most.",
    image: movieRecommender,
    imageAlt: "Movie Recommender home page with three film posters above the search heading",
    live: "https://movie-recommender-inky-iota.vercel.app",
    source: "https://github.com/rtjsh-dev/Movie-Recommender",
    stack: ["React", "Tailwind CSS", "TMDB API", "Appwrite"],
    layers: [
      { name: "Interface", detail: "React and Tailwind CSS: search, cards and trending row" },
      { name: "Film data", detail: "TMDB API for posters, ratings and search" },
      { name: "Search counts", detail: "Appwrite records what people look for" },
    ],
    notes: [
      {
        heading: "Trending comes from visitors",
        body: "Each successful search adds one to a counter in Appwrite. The trending row is the five highest counts, not a list copied from somewhere else.",
      },
      {
        heading: "Search waits for you to finish typing",
        body: "Input is debounced by 500 milliseconds, so typing a full title sends one request to TMDB and not one for every letter.",
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
