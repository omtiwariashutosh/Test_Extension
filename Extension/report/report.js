const totalHoursEl = document.getElementById("total-hours");
const workingHoursEl = document.getElementById("working-hours");
// NEW ELEMENT REFERENCE ADDED HERE
const totalBreakEl = document.getElementById("total-break"); 
const historyBody = document.getElementById("history-body");
const resetBtn = document.getElementById("reset-btn");

function format(ms){
    let s = Math.floor(ms/1000);
    let h = Math.floor(s/3600);
    s%=3600;
    let m = Math.floor(s/60);
    s%=60;
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

function renderTable(){
    chrome.storage.local.get(["sessions"], data=>{
        let sessions = data.sessions || [];
        historyBody.innerHTML="";
        sessions.forEach(session=>{
            let tr = document.createElement("tr");
            tr.innerHTML=`
                <td>${session.checkinRaw? new Date(session.checkinRaw).toLocaleString() : "---"}</td>
                <td>${session.checkoutRaw? new Date(session.checkoutRaw).toLocaleString() : "---"}</td>
                <td>${session.worked? format(session.worked) : "---"}</td>
                <td>${session.break !== undefined ? (typeof session.break==="number"? format(session.break): session.break) : "---"}</td>
            `;
            historyBody.appendChild(tr);
        });
    });
}

resetBtn.addEventListener("click", ()=>{
    if(confirm("Are you sure you want to reset all data?")){
        chrome.storage.local.set({
            sessions: [],
            checkInTime: null,
            workElapsed: 0,
            totalElapsed: 0,
            workingTimerLeft: 8*3600*1000,
            totalRunning:false,
            alert8h:null
        });
        renderTable();
        totalHoursEl.textContent="00:00:00";
        workingHoursEl.textContent="08:00:00";
        // RESET NEW ELEMENT ON MANUAL RESET
        totalBreakEl.textContent="00:00:00"; 
    }
});

// Update timers live - RENAMED to updateDisplay for better clarity on its role
function updateDisplay(){
    chrome.storage.local.get(["sessions", "totalElapsed","workingTimerLeft"], data=>{
        const sessions = data.sessions || [];
        
        // 1. Calculate Total Break Time
        let totalBreakMs = 0;
        sessions.forEach(session => {
            // Only sum up if the break time is a number (milliseconds)
            if (typeof session.break === "number") {
                totalBreakMs += session.break;
            }
        });
        
        // 2. Update Display Elements
        totalHoursEl.textContent = format(data.totalElapsed || 0);
        workingHoursEl.textContent = format(data.workingTimerLeft ?? 8*3600*1000);
        
        // Update the new Total Break Time element
        totalBreakEl.textContent = format(totalBreakMs); 
    });
}

// Initial render
renderTable();
updateDisplay(); // Use the new function

// Listen for storage changes
chrome.storage.onChanged.addListener(()=>{
    renderTable();
    updateDisplay(); // Use the new function
});