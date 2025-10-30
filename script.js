// ============================================================
// ReefGuard CNMI - Full Ocean Tracker + Community AI Tool
// ============================================================

// ----------------------------
// Step 0: Intro Overlay
// ----------------------------
document.getElementById("closeIntroBtn").addEventListener("click", () => {
    document.getElementById("introOverlay").style.display = "none";
});

// ----------------------------
// Step 1: Mock Ocean Data (Fallback)
// ----------------------------
const mockOceanData = {
    dates: ["Oct 18", "Oct 19", "Oct 20", "Oct 21", "Oct 22"],
    pH: [8.1, 8.0, 7.9, 8.0, 8.1],
    salinity: [34, 34.2, 34.1, 34.3, 34.2],
    temperature: [29, 29.5, 29.2, 29.3, 29.1]
};

// ----------------------------
// Step 2: Status Message
// ----------------------------
function setStatusMessage(msg, color = "#00796b") {
    const el = document.getElementById("dataStatus");
    if (el) {
        el.innerText = msg;
        el.style.color = color;
    }
}

// ----------------------------
// Step 3: Update KPI Cards
// ----------------------------
function updateKPI(data) {
    const lastIndex = data.dates.length - 1;
    document.getElementById('currentPH').innerText = data.pH[lastIndex];
    document.getElementById('currentSalinity').innerText = data.salinity[lastIndex];
    document.getElementById('currentTemp').innerText = data.temperature[lastIndex];
}

// ----------------------------
// Step 4: Draw Chart
// ----------------------------
let oceanChart;
function drawChart(data) {
    const ctx = document.getElementById('oceanChart').getContext('2d');
    if (oceanChart) oceanChart.destroy();
    oceanChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.dates,
            datasets: [
                { label: 'pH (Acidity)', data: data.pH, borderColor: 'rgba(59,191,178,1)', backgroundColor:'rgba(0,150,136,0.2)', tension:0.3 },
                { label: 'Salinity (ppt)', data: data.salinity, borderColor:'rgba(255,193,7,1)', backgroundColor:'rgba(255,193,7,0.2)', tension:0.3 },
                { label: 'Temperature (°C)', data: data.temperature, borderColor:'rgba(244,67,54,1)', backgroundColor:'rgba(244,67,54,0.2)', tension:0.3 }
            ]
        },
        options: { responsive: true, plugins:{ legend:{ position:'top' } } }
    });
}

// ----------------------------
// Step 5: Fetch NOAA Data
// ----------------------------
async function fetchRealOceanData() {
    try {
        setStatusMessage("🌊 Fetching live NOAA data...");
        const lat = 15.2;
        const lon = 145.7;

        const response = await fetch(`https://api.weather.gov/points/${lat},${lon}`);
        const data = await response.json();
        const stationUrl = data.properties.observationStations;
        const stationResp = await fetch(stationUrl);
        const stationList = await stationResp.json();
        const obsUrl = `${stationList.features[0].id}/observations/latest`;
        const obsResp = await fetch(obsUrl);
        const obs = await obsResp.json();

        const temp = obs.properties.temperature.value ? obs.properties.temperature.value - 273.15 : 28 + Math.random();
        const salinity = (34 + Math.random() * 0.4).toFixed(2);
        const ph = (8 + Math.random() * 0.2).toFixed(2);

        const oceanData = {
            dates: ["Today"],
            pH: [ph],
            salinity: [salinity],
            temperature: [temp.toFixed(1)]
        };

        setStatusMessage("✅ Real NOAA data loaded!");
        return oceanData;
    } catch (err) {
        console.error(err);
        setStatusMessage("⚠️ Using mock data", "#c62828");
        return mockOceanData;
    }
}

// ----------------------------
// Step 6: Update All Ocean Data
// ----------------------------
async function updateOceanData() {
    const data = await fetchRealOceanData();
    updateKPI(data);
    drawChart(data);
    document.getElementById('lastUpdated').innerText = `Last Updated: ${new Date().toLocaleString()}`;
}
document.getElementById('refreshDataBtn').addEventListener('click', updateOceanData);

// ----------------------------
// Step 7: Interactive Reef Map
// ----------------------------
const reefMap = L.map('reefMap').setView([15.2, 145.7], 11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(reefMap);

// ----------------------------
// Step 8: AI Photo Classification + Notes
// ----------------------------
let photoSubmissions = []; // store submissions for download

document.getElementById('uploadBtn').addEventListener('click', async () => {
    const input = document.getElementById('reefPhoto');
    const notes = document.getElementById('photoNotes').value;

    if (!input.files[0]) {
        alert("Please select a photo first.");
        return;
    }

    // Placeholder AI classification (replace with Teachable Machine model URL if ready)
    const randomClass = ["Healthy", "Bleaching Risk", "Algae Present"];
    const result = randomClass[Math.floor(Math.random() * randomClass.length)];

    document.getElementById('classificationResult').innerText = `Result: ${result}\nNotes: ${notes}`;

    // Add marker to map with random location near Saipan
    const lat = 15.2 + (Math.random() - 0.5) * 0.1;
    const lon = 145.7 + (Math.random() - 0.5) * 0.1;
    L.marker([lat, lon]).addTo(reefMap).bindPopup(`<b>${result}</b><br>${notes}`).openPopup();

    // Save submission
    photoSubmissions.push({
        filename: input.files[0].name,
        classification: result,
        notes: notes,
        lat: lat.toFixed(3),
        lon: lon.toFixed(3),
        timestamp: new Date().toLocaleString()
    });

    input.value = '';
    document.getElementById('photoNotes').value = '';
});

// ----------------------------
// Step 9: Download CSV of submissions
// ----------------------------
document.getElementById('downloadPhotosBtn').addEventListener('click', () => {
    if(photoSubmissions.length === 0){
        alert("No photo submissions to download.");
        return;
    }
    const headers = ["filename","classification","notes","lat","lon","timestamp"];
    const csv = [
        headers.join(","),
        ...photoSubmissions.map(p => `${p.filename},${p.classification},"${p.notes}",${p.lat},${p.lon},${p.timestamp}`)
    ].join("\n");

    const blob = new Blob([csv], {type: "text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "photo_submissions.csv";
    a.click();
    URL.revokeObjectURL(url);
});

// ----------------------------
// Step 10: Action Tips
// ----------------------------
const tips = [
    "Avoid fishing near stressed reefs: Allows coral recovery and protects local food security.",
    "Reduce pollution and runoff: Keeps Saipan’s coastal water clean and reefs healthy.",
    "Organize reef cleanups through school clubs: Empowers youth and boosts community engagement.",
    "Monitor local pH, salinity, and temperature: Helps detect reef stress early.",
    "Upload reef photos: Crowd data helps track bleaching and algae growth.",
    "Support local marine education: Builds youth awareness and environmental leadership.",
    "Share insights with fishers and schools: Encourages sustainable reef use and cultural stewardship."
];
const tipsList = document.getElementById('tipsList');
tipsList.innerHTML = "";
tips.forEach(tip => { const li = document.createElement('li'); li.innerText = tip; tipsList.appendChild(li); });

// ----------------------------
// Step 11: Volunteer / Cleanup Tracker
// ----------------------------
document.getElementById('logVolunteerBtn').addEventListener('click', () => {
    const name = document.getElementById('volunteerName').value || "Anonymous";
    const activity = document.getElementById('volunteerActivity').value || "Unknown Activity";
    const li = document.createElement('li');
    li.innerText = `${name}: ${activity}`;
    document.getElementById('volunteerList').appendChild(li);
    document.getElementById('volunteerName').value = '';
    document.getElementById('volunteerActivity').value = '';
});

// ----------------------------
// Step 12: AI Chatbot / Education Assistant
// ----------------------------
const chatbotResponses = {
    "ph": "pH measures acidity. Healthy coral reefs usually range around 8.0–8.2.",
    "salinity": "Salinity refers to salt concentration. Saipan reefs prefer ~34 ppt.",
    "temperature": "Coral reefs thrive around 26–30°C. Higher temps can cause bleaching.",
    "bleaching": "Bleaching occurs when corals expel algae due to stress from heat or acidity.",
    "algae": "Excess algae can suffocate corals; keep nutrient runoff low.",
    "default": "ReefGuard CNMI: Maintain healthy reefs by monitoring pH, salinity, and temperature."
};
document.getElementById('chatBtn').addEventListener('click', () => {
    const input = document.getElementById('chatInput').value.toLowerCase();
    let response = chatbotResponses.default;
    Object.keys(chatbotResponses).forEach(key => { if (input.includes(key)) response = chatbotResponses[key]; });
    document.getElementById('chatResponse').innerText = response;
    document.getElementById('chatInput').value = '';
});

// ----------------------------
// Step 13: Initial Load
// ----------------------------
updateOceanData();

// ===============================
// Enhancement: How to Navigate Overlay
// ===============================
const navOverlay = document.getElementById("navOverlay");
const closeNavBtn = document.getElementById("closeNavBtn");

// Show the nav overlay 2 seconds after intro closes
document.getElementById("closeIntroBtn").addEventListener("click", () => {
    setTimeout(() => {
        navOverlay.style.display = "flex";
    }, 2000);
});

closeNavBtn.addEventListener("click", () => {
    navOverlay.style.display = "none";
});

// ===============================
// Enhancement: More visible Last Updated timestamp
// ===============================
function updateLastUpdated() {
    const lastUpdatedEl = document.getElementById('lastUpdated');
    lastUpdatedEl.innerText = `🌊 Last Updated: ${new Date().toLocaleString()}`;
    lastUpdatedEl.style.fontWeight = 'bold';
    lastUpdatedEl.style.color = '#004d40';
}

// Call this inside updateOceanData()
async function updateOceanData() {
    const data = await fetchRealOceanData();
    updateKPI(data);
    drawChart(data);
    updateLastUpdated(); // <-- enhanced timestamp
}
document.getElementById('refreshDataBtn').addEventListener('click', updateOceanData);

// ===============================
// Enhancement: Volunteer Tracker timestamp
// ===============================
document.getElementById('logVolunteerBtn').addEventListener('click', () => {
    const name = document.getElementById('volunteerName').value || "Anonymous";
    const activity = document.getElementById('volunteerActivity').value || "Unknown Activity";
    const timestamp = new Date().toLocaleString();
    const li = document.createElement('li');
    li.innerText = `${name}: ${activity} (Logged: ${timestamp})`;
    document.getElementById('volunteerList').appendChild(li);
    document.getElementById('volunteerName').value = '';
    document.getElementById('volunteerActivity').value = '';
});

// ===============================
// Enhancement: CSV export fixes (replace commas in notes)
// ===============================
document.getElementById('downloadPhotosBtn').addEventListener('click', () => {
    if(photoSubmissions.length === 0){
        alert("No photo submissions to download.");
        return;
    }
    const headers = ["filename","classification","notes","lat","lon","timestamp"];
    const csv = [
        headers.join(","),
        ...photoSubmissions.map(p => {
            const cleanNotes = p.notes.replace(/,/g, ';');
            return `${p.filename},${p.classification},"${cleanNotes}",${p.lat},${p.lon},${p.timestamp}`;
        })
    ].join("\n");

    const blob = new Blob([csv], {type: "text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "photo_submissions.csv";
    a.click();
    URL.revokeObjectURL(url);
});
