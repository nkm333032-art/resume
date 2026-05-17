const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// Sample skill database
const skillsDB = [
  "java", "python", "c++", "javascript", "html", "css",
  "react", "node", "sql", "mongodb", "aws", "docker"
];

// API for analysis
app.post("/analyze", (req, res) => {
  const { resume, job } = req.body;

  const resumeText = resume.toLowerCase();
  const jobText = job.toLowerCase();

  let matchedSkills = [];
  let missingSkills = [];

  skillsDB.forEach(skill => {
    if (jobText.includes(skill)) {
      if (resumeText.includes(skill)) {
        matchedSkills.push(skill);
      } else {
        missingSkills.push(skill);
      }
    }
  });

  let score = 0;
  if (matchedSkills.length + missingSkills.length > 0) {
    score = (matchedSkills.length / (matchedSkills.length + missingSkills.length)) * 100;
  }

  res.json({
    score: score.toFixed(2),
    matchedSkills,
    missingSkills,
    suggestions: missingSkills.map(s => `Learn ${s}`)
  });
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});