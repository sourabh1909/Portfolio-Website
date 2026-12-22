import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.Tech in AI & Machine Learning</h4>
                <h5>Kolhapur Institute Of Technology, Kolhapur</h5>
              </div>
              <h3>2024 - 2028</h3>
            </div>
            <p>
              CGPA 8.7/10 · Coursework: DSA, DBMS, ML, AI &amp; Operating Systems.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>HelloWorld KIT '26 Hackathon</h4>
                <h5>Runner-Up</h5>
              </div>
              <h3>2026</h3>
            </div>
            <p>
              Runner-Up with Team AlgoAmigos for our Support Triage &amp; Sentiment Router.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>5H Build Hackathon</h4>
                <h5>Runner-Up · SIT</h5>
              </div>
              <h3>SIT</h3>
            </div>
            <p>
              Runner-Up at the 5H Build Hackathon organized by SIT.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Project-Based Learning Competition</h4>
                <h5>2nd Runner-Up</h5>
              </div>
              <h3>PBL</h3>
            </div>
            <p>
              2nd Runner-Up for building and presenting full-stack AI applications.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
