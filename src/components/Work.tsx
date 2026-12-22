import { useRef } from "react";
import "./styles/Work.css";
import WorkImage, { ProjectVariant } from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap-trial/ScrollSmoother";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Project {
  id: string;
  name: string;
  category: string;
  tools: string;
  image: string;
  description: string;
  variant: ProjectVariant;
  link?: string;
}

const PROJECTS_DATA: Project[] = [
  {
    id: "01",
    name: "Predictive Customer Support Triage & Sentiment Router",
    category: "AI / NLP & Fullstack",
    tools: "Python · FastAPI · React · PostgreSQL · RoBERTa · MiniLM · SSE",
    image: "/images/placeholder.webp",
    variant: "triage",
    description:
      "Scores tickets 0–100 to route urgent & high-value customers live — 0.97 escalation precision, −84% high-value wait, late replies 11 → 0.",
    link: "https://github.com/sourabh1909/Predictive-Customer-Support-Triage-Sentiment-Router",
  },
  {
    id: "02",
    name: "Mentorise",
    category: "Fullstack Collaboration",
    tools: "Express.js · EJS · WebRTC · Gemini API · HTML/CSS",
    image: "/images/placeholder.webp",
    variant: "mentorise",
    description:
      "Mentor-mentee platform with built-in WebRTC video calls, session scheduling, and Gemini AI assistance.",
    link: "https://github.com/sourabh1909/mentorise",
  },
  {
    id: "03",
    name: "Adaptive Financial Crime Intelligence (AFCI)",
    category: "FinTech AI & Fraud Analytics",
    tools: "Python · FastAPI · SQLite · React · Drift Monitor · Groq API",
    image: "/images/placeholder.webp",
    variant: "afci",
    description:
      "End-to-end fraud detection, case timelines, drift monitoring, and human-approved threshold review.",
  },
  {
    id: "04",
    name: "Next-Gen PDF RAG Assistant",
    category: "RAG & Generative AI",
    tools: "Python · Streamlit · LangChain · Llama 3.3 · PyMuPDF · RAG",
    image: "/images/placeholder.webp",
    variant: "rag",
    description:
      "Multi-PDF Q&A with in-memory PyMuPDF parsing, parallel indexing, and a glassmorphic Streamlit UI.",
    link: "https://github.com/sourabh1909/PDF-Chat",
  },
];

const Work = () => {
  const workRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = workRef.current;
      if (!section) return;

      const getTranslateX = () => {
        const boxes = section.getElementsByClassName("work-box");
        const container = section.querySelector(
          ".work-container"
        ) as HTMLElement | null;
        if (boxes.length === 0 || !container) return 0;

        const firstBox = boxes[0] as HTMLElement;
        const flexEl = firstBox.parentElement as HTMLElement | null;
        if (!flexEl) return 0;

        // Use untransformed layout dimensions so ScrollTrigger refreshes stay exact.
        const totalCardsWidth = firstBox.offsetWidth * boxes.length;
        const visibleWidth = container.clientWidth;
        const paddingLeft =
          parseFloat(window.getComputedStyle(firstBox).paddingLeft) || 0;
        const marginOffset = Math.abs(
          parseFloat(window.getComputedStyle(flexEl).marginLeft) || 0
        );

        return Math.max(
          0,
          totalCardsWidth - visibleWidth - marginOffset + paddingLeft / 2
        );
      };

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(1, getTranslateX())}`,
          scrub: true,
          pin: true,
          pinSpacing: true,
          pinType: ScrollSmoother.get() ? "transform" : "fixed",
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: "work",
        },
      });

      timeline.to(".work-flex", {
        x: () => -getTranslateX(),
        ease: "none",
      });

      const rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => {
        cancelAnimationFrame(rafId);
        timeline.kill();
        ScrollTrigger.getById("work")?.kill();
      };
    },
    { scope: workRef }
  );

  return (
    <div className="work-section" id="work" ref={workRef}>
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {PROJECTS_DATA.map((project) => (
            <div className="work-box" key={project.id}>
              <div className="work-info">
                <div className="work-title">
                  <h3>{project.id}</h3>

                  <div>
                    <h4>{project.name}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <p className="work-description-text">{project.description}</p>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
              </div>
              <WorkImage
                image={project.image}
                alt={project.name}
                variant={project.variant}
                link={project.link}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
