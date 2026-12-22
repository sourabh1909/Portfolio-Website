import { useEffect, useRef, useState } from "react";
import { MdArrowOutward } from "react-icons/md";

export type ProjectVariant = "triage" | "mentorise" | "afci" | "rag";

interface Props {
  image: string;
  alt?: string;
  video?: string;
  link?: string;
  variant?: ProjectVariant;
}

const WorkImage = (props: Props) => {
  const [isVideo, setIsVideo] = useState(false);
  const [video, setVideo] = useState("");
  const blobUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  const handleMouseEnter = async () => {
    if (!props.video) return;
    setIsVideo(true);
    if (blobUrlRef.current) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const path =
        props.video.startsWith("/") || props.video.startsWith("http")
          ? props.video
          : `/videos/${props.video}`;
      const response = await fetch(path, { signal: controller.signal });
      if (response.ok) {
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        const blobUrl = URL.createObjectURL(blob);
        blobUrlRef.current = blobUrl;
        setVideo(blobUrl);
      }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") {
        console.error("Error loading hover video asset:", error);
      }
    }
  };

  const handleMouseLeave = () => {
    abortRef.current?.abort();
    setIsVideo(false);
  };

  const renderTechBoard = () => {
    const lowerAlt = props.alt?.toLowerCase() ?? "";
    const isTriage =
      props.variant === "triage" ||
      lowerAlt.includes("triage") ||
      lowerAlt.includes("sentiment");
    const isMentorise =
      props.variant === "mentorise" || lowerAlt.includes("mentorise");
    const isAfci =
      props.variant === "afci" ||
      lowerAlt.includes("financial crime") ||
      lowerAlt.includes("afci");
    const isRag =
      props.variant === "rag" ||
      lowerAlt.includes("rag") ||
      lowerAlt.includes("pdf");

    if (isTriage) {
      return (
        <div className="tech-board triage-board">
          <div className="tech-board-glow bg-violet"></div>
          <div className="tech-board-content">
            <div className="tech-main-icon">
              <svg viewBox="0 0 100 100" width="80" height="80">
                {/* Priority gauge arc */}
                <path
                  d="M 18 62 A 34 34 0 1 1 82 62"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.35"
                />
                <path
                  d="M 18 62 A 34 34 0 0 1 76 32"
                  fill="none"
                  stroke="#A78BFA"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                {/* Routing branches */}
                <line
                  x1="50"
                  y1="52"
                  x2="24"
                  y2="82"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1="50"
                  y1="52"
                  x2="50"
                  y2="84"
                  stroke="#A78BFA"
                  strokeWidth="2.5"
                />
                <line
                  x1="50"
                  y1="52"
                  x2="76"
                  y2="82"
                  stroke="#F472B6"
                  strokeWidth="2.5"
                  strokeDasharray="3 3"
                />
                {/* Score hub */}
                <circle
                  cx="50"
                  cy="52"
                  r="14"
                  fill="rgba(167,139,250,0.18)"
                  stroke="#C4B5FD"
                  strokeWidth="2.5"
                />
                <text
                  x="50"
                  y="56"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="11"
                  fontWeight="800"
                >
                  0–100
                </text>
                {/* Queue tier nodes */}
                <circle cx="24" cy="82" r="5" fill="#38BDF8" />
                <circle cx="50" cy="84" r="5" fill="#A78BFA" />
                <circle cx="76" cy="82" r="5" fill="#F472B6" />
              </svg>
              <span className="tech-center-title">SENTIMENT &amp; TRIAGE ROUTER</span>
            </div>

            <div className="tech-badges-grid">
              <span className="tech-pill bg-fastapi">FastAPI</span>
              <span className="tech-pill bg-roberta">RoBERTa</span>
              <span className="tech-pill bg-minilm">MiniLM</span>
              <span className="tech-pill bg-postgres">PostgreSQL</span>
              <span className="tech-pill bg-react">React</span>
              <span className="tech-pill bg-sse">SSE</span>
            </div>
          </div>
        </div>
      );
    }

    if (isMentorise) {
      return (
        <div className="tech-board mentorise-board">
          <div className="tech-board-glow bg-emerald"></div>
          <div className="tech-board-content">
            <div className="tech-main-icon">
              <svg viewBox="0 0 100 100" width="80" height="80">
                <polygon
                  points="50,15 80,32 80,68 50,85 20,68 20,32"
                  fill="none"
                  stroke="#009688"
                  strokeWidth="4"
                />
                <circle cx="50" cy="50" r="14" fill="#009688" opacity="0.2" />
                <circle cx="50" cy="50" r="6" fill="#009688" />
                <line
                  x1="50"
                  y1="15"
                  x2="50"
                  y2="85"
                  stroke="#009688"
                  strokeWidth="1"
                  strokeDasharray="3"
                />
                <line
                  x1="20"
                  y1="32"
                  x2="80"
                  y2="68"
                  stroke="#009688"
                  strokeWidth="1"
                  strokeDasharray="3"
                />
                <line
                  x1="20"
                  y1="68"
                  x2="80"
                  y2="32"
                  stroke="#009688"
                  strokeWidth="1"
                  strokeDasharray="3"
                />
                <circle cx="50" cy="15" r="5" fill="#B4CA65" />
                <circle cx="80" cy="32" r="5" fill="#B4CA65" />
                <circle cx="80" cy="68" r="5" fill="#8AB4F8" />
                <circle cx="50" cy="85" r="5" fill="#8AB4F8" />
                <circle cx="20" cy="68" r="5" fill="#8AB4F8" />
                <circle cx="20" cy="32" r="5" fill="#B4CA65" />
              </svg>
              <span className="tech-center-title">COLLABORATION PLATFORM</span>
            </div>

            <div className="tech-badges-grid">
              <span className="tech-pill bg-express">Express.js</span>
              <span className="tech-pill bg-gemini">Gemini API</span>
              <span className="tech-pill bg-webrtc">WebRTC</span>
              <span className="tech-pill bg-ejs">EJS Templates</span>
              <span className="tech-pill bg-html5">HTML5 / CSS3</span>
            </div>
          </div>
        </div>
      );
    }

    if (isAfci) {
      return (
        <div className="tech-board afci-board">
          <div className="tech-board-glow bg-amber"></div>
          <div className="tech-board-content">
            <div className="tech-main-icon">
              <svg viewBox="0 0 100 100" width="80" height="80">
                {/* Shield outline */}
                <path
                  d="M 50 12 L 82 24 L 82 52 C 82 71 67 83 50 89 C 33 83 18 71 18 52 L 18 24 Z"
                  fill="rgba(245,158,11,0.08)"
                  stroke="#F59E0B"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                {/* Drift waveform */}
                <path
                  d="M 27 56 L 37 56 L 44 39 L 53 66 L 61 48 L 73 48"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Connected entity nodes */}
                <circle cx="37" cy="30" r="3.5" fill="#FBBF24" />
                <circle cx="63" cy="30" r="3.5" fill="#FBBF24" />
                <line
                  x1="37"
                  y1="30"
                  x2="63"
                  y2="30"
                  stroke="#FBBF24"
                  strokeWidth="1.5"
                  strokeDasharray="2.5 2.5"
                  opacity="0.7"
                />
                <circle cx="53" cy="66" r="3.5" fill="#FB7185" />
              </svg>
              <span className="tech-center-title">FRAUD &amp; DRIFT INTELLIGENCE</span>
            </div>

            <div className="tech-badges-grid">
              <span className="tech-pill bg-python">Python</span>
              <span className="tech-pill bg-fastapi">FastAPI</span>
              <span className="tech-pill bg-sqlite">SQLite</span>
              <span className="tech-pill bg-react">React</span>
              <span className="tech-pill bg-drift">Drift Monitor</span>
              <span className="tech-pill bg-groq">Groq API</span>
            </div>
          </div>
        </div>
      );
    }

    if (isRag) {
      return (
        <div className="tech-board rag-board">
          <div className="tech-board-glow bg-cyan"></div>
          <div className="tech-board-content">
            <div className="tech-main-icon">
              <svg viewBox="0 0 100 100" width="80" height="80">
                {/* Stacked PDF document layers */}
                <rect
                  x="22"
                  y="14"
                  width="44"
                  height="56"
                  rx="6"
                  fill="rgba(56,189,248,0.08)"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  opacity="0.55"
                />
                <rect
                  x="30"
                  y="22"
                  width="44"
                  height="58"
                  rx="6"
                  fill="rgba(15,23,42,0.85)"
                  stroke="#22D3EE"
                  strokeWidth="3"
                />
                {/* Document text lines */}
                <line x1="39" y1="36" x2="65" y2="36" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="39" y1="45" x2="62" y2="45" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="39" y1="54" x2="54" y2="54" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
                {/* Vector search / retrieval lens */}
                <circle
                  cx="67"
                  cy="66"
                  r="13"
                  fill="rgba(167,139,250,0.22)"
                  stroke="#A78BFA"
                  strokeWidth="3"
                />
                <line
                  x1="76"
                  y1="75"
                  x2="86"
                  y2="85"
                  stroke="#C4B5FD"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Spark node */}
                <circle cx="67" cy="66" r="3" fill="#FDE047" />
              </svg>
              <span className="tech-center-title">PDF RAG ASSISTANT</span>
            </div>

            <div className="tech-badges-grid">
              <span className="tech-pill bg-streamlit">Streamlit</span>
              <span className="tech-pill bg-langchain">LangChain</span>
              <span className="tech-pill bg-llama">Llama 3.3</span>
              <span className="tech-pill bg-pymupdf">PyMuPDF</span>
              <span className="tech-pill bg-hf">HF Embeddings</span>
              <span className="tech-pill bg-rag">RAG</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="tech-board fallback-board">
        <div className="tech-board-glow"></div>
        <div className="tech-board-content">
          <img src={props.image} alt={props.alt} />
        </div>
      </div>
    );
  };

  const hasValidLink = Boolean(props.link && props.link !== "#");
  const content = (
    <>
      {hasValidLink && (
        <div className="work-link">
          <MdArrowOutward />
        </div>
      )}
      {renderTechBoard()}
      {isVideo && video && (
        <video src={video} autoPlay muted playsInline loop></video>
      )}
    </>
  );

  return (
    <div className="work-image">
      {hasValidLink ? (
        <a
          className="work-image-in"
          href={props.link}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="disable"
        >
          {content}
        </a>
      ) : (
        <div
          className="work-image-in work-image-static"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          data-cursor="disable"
        >
          {content}
        </div>
      )}
    </div>
  );
};

export default WorkImage;
