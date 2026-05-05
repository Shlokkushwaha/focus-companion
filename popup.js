const btn = document.getElementById("toggleBtn");
const input = document.getElementById("siteInput");
const addBtn = document.getElementById("addSite");
const list = document.getElementById("siteList");


// ================= TIMER =================
let time = 25 * 60; // 25 min
let interval = null;

const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("startTimer");
const stopBtn = document.getElementById("stopTimer");

const sessionCount = document.getElementById("sessionCount");
const focusTimeDisplay = document.getElementById("focusTime");

function loadAnalytics() {
  chrome.storage.local.get(["sessions", "focusTime"], (result) => {
    sessionCount.innerText = result.sessions || 0;
    focusTimeDisplay.innerText = result.focusTime || 0;
  });
}

function updateTimer() {
  let minutes = Math.floor(time / 60);
  let seconds = time % 60;

  timerDisplay.innerText =
    `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}




// ================= NOTIFICATION =================
function showNotification(title, message) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon.png",
    title: title,
    message: message,
    priority: 2
  });
}


// ================= TOGGLE STATE LOAD =================
chrome.storage.local.get(["blocked"], (result) => {
  const isBlocked = result.blocked || false;
  btn.innerText = isBlocked ? "Turn OFF" : "Turn ON";
});


// ================= TOGGLE BUTTON =================
btn.addEventListener("click", () => {
  chrome.storage.local.get(["blocked"], (result) => {

    let newState = !(result.blocked || false);

    chrome.storage.local.set({
      blocked: newState
    });

    btn.innerText = newState ? "Turn OFF" : "Turn ON";

    chrome.tabs.query({
      active: true,
      currentWindow: true
    }, (tabs) => {
      chrome.tabs.reload(tabs[0].id);
    });

  });
});


// ================= START TIMER =================
startBtn.addEventListener("click", () => {
  if (interval) return;

  //Auto block on
  chrome.storage.local.set({
    blocked: true
  });
  btn.innerText = "Turn OFF";

  chrome.tabs.query({
    active: true,
    currentWindow: true
  }, (tabs) => {
    chrome.tabs.reload(tabs[0].id);
  });

  showNotification("Focus Mode", " Focus session started"); //showNotification is a custome notification

  interval = setInterval(() => {

    if (time > 0) {
      time--;
      updateTimer();
    } else {
      clearInterval(interval);
      interval = null;

      // 🔥 RESET TIMER
      time = 25 * 60;
      updateTimer();

      //Auto block off
      chrome.storage.local.set({
        blocked: false
      });
      btn.innerText = "Turn ON";

      chrome.tabs.query({
        active: true,
        currentWindow: true
      }, (tabs) => {
        chrome.tabs.reload(tabs[0].id);
      });

      showNotification("Break Time", " Time's up! Take a break!");

      chrome.storage.local.get(["sessions"], (result) => {
        let sessions = result.sessions || 0;
        sessions++;

        chrome.storage.local.set({
          sessions: sessions
        });
      });

      chrome.storage.local.get(["focusTime"], (result) => {
        let focusTime = result.focusTime || 0;
        focusTime += 25;

        chrome.storage.local.set({
          focusTime: focusTime
        });
        loadAnalytics();
      });
    }

  }, 1000);
});


// ================= STOP TIMER =================
stopBtn.addEventListener("click", () => {
  clearInterval(interval);
  interval = null;

  time = 25 * 60;
  updateTimer();

  showNotification("Focus Mode", " Focus session stopped");
  chrome.storage.local.set({
    blocked: false
  });
  btn.innerText = "Turn ON";

  chrome.tabs.query({
    active: true,
    currentWindow: true
  }, (tabs) => {
    chrome.tabs.reload(tabs[0].id);
  });
});


// ================= DELETE SITE =================
function deleteSite(siteToDelete) {

  chrome.storage.local.get(["sites"], (result) => {

    let sites = result.sites || [];

    sites = sites.filter(site => site !== siteToDelete);

    chrome.storage.local.set({
      sites: sites
    });

    loadSites();

  });
}


// ================= LOAD SITES =================
function loadSites() {

  chrome.storage.local.get(["sites"], (result) => {

    const sites = result.sites || [];

    list.innerHTML = "";

    sites.forEach(site => {

      const li = document.createElement("li");
      li.innerText = site + " ";

      const delBtn = document.createElement("button");
      delBtn.innerText = "X";

      delBtn.addEventListener("click", () => {
        deleteSite(site);
      });

      li.appendChild(delBtn);
      list.appendChild(li);

    });

  });
}


// ================= ADD SITE =================
addBtn.addEventListener("click", () => {

  const newSite = input.value.trim().toLowerCase();

  if (!newSite) return;

  chrome.storage.local.get(["sites"], (result) => {

    const sites = result.sites || [];

    if (sites.includes(newSite)) {
      alert(newSite + " is already in the list");
      return;
    }

    sites.push(newSite);

    chrome.storage.local.set({
      sites: sites
    });

    input.value = "";
    loadSites();

  });

});


// ================= INITIAL LOAD =================
updateTimer();
loadSites();
