const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

/* ================================
   SKILLS DATABASE
================================ */

const skillsDB = [
    "java",
    "python",
    "c++",
    "javascript",
    "typescript",
    "html",
    "css",
    "react",
    "node",
    "express",
    "mongodb",
    "sql",
    "mysql",
    "postgresql",
    "aws",
    "docker",
    "kubernetes",
    "git",
    "github",
    "firebase",
    "machine learning",
    "artificial intelligence",
    "data science",
    "power bi",
    "tableau",
    "figma",
    "ui/ux",
    "rest api",
    "graphql"
];

/* ================================
   HELPER FUNCTIONS
================================ */

// Extract skills from text
function extractSkills(text) {
    return skillsDB.filter(skill =>
        text.includes(skill)
    );
}

// Count words
function wordCount(text) {
    return text.trim().split(/\s+/).length;
}

// Experience Detection
function detectExperience(resumeText) {

    const experiencePatterns = [
        /(\d+)\+?\s*years?/gi,
        /experience/gi,
        /internship/gi,
        /worked/gi
    ];

    let score = 0;

    experiencePatterns.forEach(pattern => {
        if (pattern.test(resumeText)) {
            score += 10;
        }
    });

    return Math.min(score, 40);
}

// Project Detection
function detectProjects(resumeText) {

    const keywords = [
        "project",
        "developed",
        "built",
        "created",
        "designed"
    ];

    let count = 0;

    keywords.forEach(word => {
        if (resumeText.includes(word)) {
            count++;
        }
    });

    return count * 5;
}

// ATS Score Calculation
function calculateATS(resumeText, matchedSkills, totalSkills) {

    let ats = 0;

    // Skill Match
    ats += (matchedSkills.length / totalSkills) * 60;

    // Resume Length
    const words = wordCount(resumeText);

    if (words > 300) ats += 10;
    if (words > 500) ats += 10;

    // Experience
    ats += detectExperience(resumeText);

    // Projects
    ats += detectProjects(resumeText);

    return Math.min(Math.round(ats), 100);
}

/* ================================
   ANALYZE API
================================ */

app.post("/analyze", (req, res) => {

    try {

        const { resume, job } = req.body;

        if (!resume || !job) {
            return res.status(400).json({
                error: "Resume and Job Description are required"
            });
        }

        const resumeText = resume.toLowerCase();
        const jobText = job.toLowerCase();

        // Extract Skills
        const jobSkills = extractSkills(jobText);

        const matchedSkills = [];
        const missingSkills = [];

        jobSkills.forEach(skill => {

            if (resumeText.includes(skill)) {
                matchedSkills.push(skill);
            } else {
                missingSkills.push(skill);
            }

        });

        // Match Score
        let score = 0;

        if (jobSkills.length > 0) {

            score = (
                matchedSkills.length /
                jobSkills.length
            ) * 100;

        }

        // ATS Score
        const atsScore = calculateATS(
            resumeText,
            matchedSkills,
            jobSkills.length || 1
        );

        // Suggestions
        const suggestions = [];

        if (missingSkills.length > 0) {

            missingSkills.forEach(skill => {
                suggestions.push(
                    `Add or learn ${skill}`
                );
            });

        }

        if (wordCount(resumeText) < 250) {
            suggestions.push(
                "Increase resume content and add more details"
            );
        }

        if (!resumeText.includes("project")) {
            suggestions.push(
                "Add project experience section"
            );
        }

        if (!resumeText.includes("github")) {
            suggestions.push(
                "Add GitHub or portfolio links"
            );
        }

        // AI Feedback
        let feedback = "";

        if (score >= 80) {
            feedback =
                "Excellent match! Your resume strongly aligns with the job description.";
        }
        else if (score >= 60) {
            feedback =
                "Good profile. Improve missing skills to increase selection chances.";
        }
        else {
            feedback =
                "Low match detected. Focus on improving technical skills and resume quality.";
        }

        // Response
        res.json({

            success: true,

            score: score.toFixed(2),

            atsScore,

            matchedSkills,

            missingSkills,

            suggestions,

            feedback,

            totalJobSkills: jobSkills.length,

            resumeWordCount: wordCount(resumeText)

        });

    }
    catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Internal Server Error"
        });

    }

});

/* ================================
   SERVER
================================ */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`
========================================
🚀 Smart Resume Analyzer AI Running
🌐 http://localhost:${PORT}
========================================
    `);

});