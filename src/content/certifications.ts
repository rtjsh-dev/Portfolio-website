import type { StaticImageData } from "next/image";
import internship from "@/assets/certificates/sayapatri-frontend-internship.webp";
import jsIntermediate from "@/assets/certificates/programiz-javascript-intermediate.webp";
import jsBasics from "@/assets/certificates/programiz-javascript-basics.webp";
import javaBasics from "@/assets/certificates/programiz-java-basics.webp";
import pythonIntermediate from "@/assets/certificates/programiz-python-intermediate.webp";
import pythonBasics from "@/assets/certificates/programiz-python-basics.webp";
import aiConference from "@/assets/certificates/ai-conference-2025.webp";
import responsive from "@/assets/certificates/freecodecamp-responsive-web-design.webp";
import nodeWorkshop from "@/assets/certificates/nodejs-workshop.webp";
import reactWorkshop from "@/assets/certificates/aces-react-workshop.webp";
import mentor from "@/assets/certificates/html-css-boot-camp-mentor.webp";

export type Certification = {
  title: string;
  issuer: string;
  /** ISO date. Leave out when the certificate itself has none. */
  issued?: string;
  image: StaticImageData;
  link: string;
};

const cloud = "https://res.cloudinary.com/dqmkdv7ho/image/upload";

/** Newest first. The undated internship leads because it's the most relevant. */
export const certifications: Certification[] = [
  {
    title: "Frontend internship, three months",
    issuer: "Sayapatri Group",
    image: internship,
    link: "/certificate.png",
  },
  {
    title: "Learn JavaScript Intermediate",
    issuer: "Programiz",
    issued: "2025-10-10",
    image: jsIntermediate,
    link: `${cloud}/v1762186737/JS_intermediate_tugx1e.png`,
  },
  {
    title: "Learn Java Basics",
    issuer: "Programiz",
    issued: "2025-10-10",
    image: javaBasics,
    link: `${cloud}/v1762186737/Java_Basics_zkzzkt.png`,
  },
  {
    title: "Learn JavaScript Basics",
    issuer: "Programiz",
    issued: "2025-10-09",
    image: jsBasics,
    link: `${cloud}/v1762186737/JS_Basics_drvjh9.png`,
  },
  {
    title: "Conference on Recent Trends in Artificial Intelligence, participant",
    issuer: "Numa Digital Farm",
    issued: "2025-06-29",
    image: aiConference,
    link: `${cloud}/v1762194314/Screenshot_2025-11-04_000914_uxrmyp.png`,
  },
  {
    title: "Learn Python Intermediate",
    issuer: "Programiz",
    issued: "2025-05-02",
    image: pythonIntermediate,
    link: `${cloud}/v1762186737/Python_Intermediate_fffvob.png`,
  },
  {
    title: "Learn Python Basics",
    issuer: "Programiz",
    issued: "2024-12-20",
    image: pythonBasics,
    link: `${cloud}/v1762186736/Python_Basics_w0l1tv.png`,
  },
  {
    title: "Responsive Web Design",
    issuer: "freeCodeCamp",
    issued: "2024-09-20",
    image: responsive,
    link: "https://www.freecodecamp.org/certification/rtjsh/responsive-web-design",
  },
  {
    title: "Seven-day Node.js workshop",
    issuer: "Code for Change Koshi and ACES",
    issued: "2024-09-12",
    image: nodeWorkshop,
    link: `${cloud}/v1762186188/node_of2gsj.jpg`,
  },
  {
    title: "React JS workshop",
    issuer: "ACES and Programiz",
    issued: "2024-08-23",
    image: reactWorkshop,
    link: `${cloud}/v1762186315/React_law6ew.png`,
  },
  {
    title: "Mentor, five-day HTML/CSS boot camp",
    issuer: "ACES, at Sushma Godawori College",
    issued: "2023-04-19",
    image: mentor,
    link: `${cloud}/v1762186238/mentor_cd5vgw.jpg`,
  },
];

export const formatIssued = (iso?: string) =>
  iso
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";
