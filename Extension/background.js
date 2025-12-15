chrome.alarms.create("tick", { periodInMinutes: 1 / 60 });

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name !== "tick") return;

    chrome.storage.local.get(
        ["checkInTime", "workElapsed", "totalElapsed", "workingTimerLeft", "totalRunning", "alert8h"],
        data => {

        // Use data object for reliable access, or initialize alert8h explicitly.
        let checkInTime = data.checkInTime;
        let workElapsed = data.workElapsed || 0;
        let totalElapsed = data.totalElapsed || 0;
        let workingTimerLeft = data.workingTimerLeft ?? 8 * 3600 * 1000;
        let totalRunning = data.totalRunning || false;
        
        // FIX: Ensure alert8h defaults to null if not set, preventing it from becoming 'undefined' 
        // which could overwrite a persistent value. We use 'data.alert8h' directly here.
        let alert8h = data.alert8h || null; 

        if (totalRunning) totalElapsed += 1000;

        if (checkInTime) {
            workElapsed += 1000;
            workingTimerLeft -= 1000;
            
            // FIX: Use alert8h !== "sent" for clarity and safety, though !alert8h also works 
            // if alert8h is guaranteed to be null or "sent". 
            // Since we initialized alert8h to null above, we can use the clean check.
            if (workingTimerLeft <= 0 && alert8h !== "sent") { 
                chrome.notifications.create({
                    type: "basic",
                    iconUrl: "icons/icon16.png",
                    title: "🎉 8 Hours Completed!",
                    message: "You have successfully completed 8 hours of work today. Great job! 💪",
                    priority: 2
                });

                alert8h = "sent"; // Update the local variable
            }
        }

        // Save the state variables back, including the correctly initialized/updated alert8h
        chrome.storage.local.set({ 
            checkInTime, 
            workElapsed, 
            totalElapsed, 
            workingTimerLeft, 
            totalRunning,
            alert8h 
        });

    });
});

function scheduleMidnightReset() {
    const now = new Date();
    const nextMidnight = new Date();
    nextMidnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = nextMidnight - now;

    setTimeout(() => {
        chrome.storage.local.clear(() => {
            chrome.storage.local.set({
                workingTimerLeft: 8 * 3600 * 1000,
                alert8h: null
            });
        });
        scheduleMidnightReset();
    }, msUntilMidnight);
}

scheduleMidnightReset();