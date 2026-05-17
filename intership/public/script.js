async function analyze() {
    const resume = document.getElementById("resume").value;
    const job = document.getElementById("job").value;

    const response = await fetch("/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ resume, job })
    });

    const data = await response.json();

    document.getElementById("result").innerHTML = `
        <h2>Match Score: ${data.score}%</h2>
        <p><b>Matched Skills:</b> ${data.matchedSkills.join(", ")}</p>
        <p><b>Missing Skills:</b> ${data.missingSkills.join(", ")}</p>
        <p><b>Suggestions:</b> ${data.suggestions.join(", ")}</p>
    `;
}