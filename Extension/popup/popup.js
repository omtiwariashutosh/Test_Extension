const checkBtn = document.getElementById("check-btn");
const reportBtn = document.getElementById("report-btn");
const liveTimer = document.getElementById("live-timer");

function format(ms){
    let s = Math.floor(ms/1000);
    let h = Math.floor(s/3600);
    s %=3600;
    let m = Math.floor(s/60);
    s %=60;
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

function updateBtn(checkInTime) {
    if (checkInTime) {
        checkBtn.innerHTML = '<i class="fa-regular fa-circle-xmark"></i>Check Out';
        checkBtn.classList.remove("green");
        checkBtn.classList.add("red");
    } else {
        checkBtn.innerHTML = '<i class="fa-regular fa-circle-check"></i>Check In';
        checkBtn.classList.remove("red");
        checkBtn.classList.add("green");
    }
}

chrome.storage.local.get(["checkInTime","workingTimerLeft","totalRunning"], data=>{
    updateBtn(data.checkInTime);
    liveTimer.textContent = format(data.workingTimerLeft ?? 8*3600*1000);
});
checkBtn.addEventListener("click", ()=>{
    chrome.storage.local.get(["checkInTime","sessions","totalRunning"], data=>{
        let { checkInTime, sessions, totalRunning } = data;
        sessions = sessions || [];
        let now = Date.now();

        if(!checkInTime){
            let last = sessions[sessions.length-1];
            let breakTime = last && last.checkoutRaw ? now - last.checkoutRaw : "---";

            sessions.push({checkinRaw: now, checkoutRaw:null, worked:null, break: breakTime});
            chrome.storage.local.set({checkInTime: now, sessions, totalRunning:true});
        } else {
            let last = sessions[sessions.length-1];
            last.checkoutRaw = now;
            last.worked = now - last.checkinRaw;
            chrome.storage.local.set({checkInTime:null, sessions});
        }
        updateBtn(!checkInTime);
    });
});

// Report 
reportBtn.addEventListener("click", ()=>{
    chrome.tabs.create({url: "report/report.html"});
});

// Live timer
chrome.storage.onChanged.addListener(changes=>{
    if(changes.workingTimerLeft) liveTimer.textContent = format(changes.workingTimerLeft.newValue);
});
