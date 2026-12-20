// Genuine short quotations from public-domain books.
// Original reflections are shown separately and are not attributed to the authors.
const seedQuotes = [
  {
    id: "book-alice-1",
    quote: "Curiouser and curiouser!",
    source: "Alice’s Adventures in Wonderland — Lewis Carroll",
    context: "Chapter II, “The Pool of Tears”. Alice says this as she discovers that she is growing taller.",
    affirmation: "I welcome curiosity and the magic of discovering something new."
  },
  {
    id: "book-alice-2",
    quote: "But if I’m not the same, the next question is, who in the world am I?",
    source: "Alice’s Adventures in Wonderland — Lewis Carroll",
    context: "Chapter II, “The Pool of Tears”. Alice wonders whether her changing size has changed who she is.",
    affirmation: "I am allowed to grow, change and discover who I am."
  },
  {
    id: "book-peter-1",
    quote: "All children, except one, grow up.",
    source: "Peter and Wendy — J. M. Barrie",
    context: "Chapter I, “Peter Breaks Through”. The narrator opens the story with this line about childhood and growing up.",
    affirmation: "I can keep a sense of wonder at every age."
  }
];

const $ = id => document.getElementById(id);
const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

let custom = read("ep-custom", []);
let favourites = read("ep-favs", []);
let current = null;
let deferredInstall = null;

const allQuotes = () => [...seedQuotes, ...custom];

function dailyIndex() {
  const d = new Date();
  const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return n % allQuotes().length;
}


const dragonStages = [
  {
    name: "The Hatchling",
    threshold: 0,
    next: 5,
    art: "dragon-hatchling.png",
    description: "Every great story begins with a little spark. Your dragon is just beginning its journey."
  },
  {
    name: "The Young Wyrm",
    threshold: 5,
    next: 15,
    art: "dragon-young-wyrm.webp",
    description: "Your young dragon has grown stronger, discovering its wings and the magic within."
  },
  {
    name: "The Moonlit Guardian",
    threshold: 15,
    next: 30,
    art: "dragon-moonlit-guardian.webp",
    description: "Moonlight surrounds your guardian as its ancient magic awakens."
  },
  {
    name: "The Starbound Dragon",
    threshold: 30,
    next: 50,
    art: "dragon-starbound-dragon.webp",
    description: "Your dragon now carries the magic of the stars and the strength of a true guardian."
  },
  {
    name: "The Ancient Midnight Dragon",
    threshold: 50,
    next: null,
    art: "dragon-ancient-midnight.webp",
    description: "An ancient midnight dragon has awakened. Its magic has reached its fullest form."
  }
];

];

function renderDragon() {
  const total = favourites.length + custom.length;
  const stageIndex = dragonStages.reduce((idx, stage, i) => total >= stage.threshold ? i : idx, 0);
  const stage = dragonStages[stageIndex];
  const progress = stage.next === null
    ? 100
    : Math.max(0, Math.min(100, ((total - stage.threshold) / (stage.next - stage.threshold)) * 100));

  const sanctuary = $("dragonSanctuary");
  if (!sanctuary) return;

  sanctuary.dataset.stage = String(stageIndex + 1);
  $("sanctuaryDragon").src = stage.art;
  $("sanctuaryDragon").alt = stageIndex === 0 ? "Your Midnight Dragon hatchling" : `Your ${stage.name}`;
  $("dragonStageTitle").textContent = stage.name;
  $("dragonStageText").textContent = stage.description;
  $("collectionCount").textContent = `${total} ${total === 1 ? "treasure" : "treasures"} collected`;
  $("nextMilestone").textContent = stage.next === null ? "All forms awakened" : `${stage.next - total} to the next form`;
  $("growthFill").style.width = `${progress}%`;
  $("growthProgress").setAttribute("aria-valuenow", String(Math.round(progress)));
  $("growthHint").textContent = stage.next === null
    ? "Your Midnight Dragon has reached its ancient form. Keep collecting to fill your library."
    : "Save favourite passages or add entries to your library to help your dragon grow.";

  document.querySelectorAll(".milestone").forEach((el, i) => {
    el.classList.toggle("active", i <= stageIndex);
  });
}

function showQuote(q) {
  if (!q) return;
  current = q;
  $("quoteText").textContent = `“${q.quote}”`;
  $("quoteSource").textContent = `— ${q.source}`;
  $("quoteContext").textContent = q.context || "A passage saved in your personal library.";
  $("quoteContext").hidden = !q.context;
  $("affirmation").textContent = q.affirmation || "I carry this thought with me today.";
  $("favouriteBtn").textContent = favourites.some(x => x.id === q.id)
    ? "♥ Saved to favourites"
    : "♡ Save to favourites";
}

function renderFavourites() {
  $("favCount").textContent = favourites.length;
  const el = $("favouritesList");
  el.innerHTML = "";
  if (!favourites.length) {
    el.innerHTML = '<p class="muted">Your saved passages will appear here.</p>';
    return;
  }
  favourites.forEach(q => el.append(card(q, true)));
}

function renderLibrary() {
  const el = $("myLibraryList");
  el.innerHTML = "";
  if (!custom.length) {
    el.innerHTML = '<p class="muted">Your own passages will appear here after you add one.</p>';
    return;
  }
  custom.forEach(q => el.append(card(q, false)));
}

function card(q, isFav) {
  const div = document.createElement("article");
  div.className = "quote-card";
  const b = document.createElement("blockquote");
  b.textContent = `“${q.quote}”`;
  const s = document.createElement("p");
  s.className = "source";
  s.textContent = `— ${q.source}`;
  div.append(b, s);

  if (q.context) {
    const c = document.createElement("p");
    c.className = "quote-context";
    c.textContent = q.context;
    div.append(c);
  }

  const btn = document.createElement("button");
  btn.textContent = isFav ? "Remove from favourites" : "Delete from my library";
  btn.addEventListener("click", () => {
    if (isFav) {
      favourites = favourites.filter(x => x.id !== q.id);
      localStorage.setItem("ep-favs", JSON.stringify(favourites));
      renderFavourites();
      if (current && current.id === q.id) showQuote(current);
    } else {
      custom = custom.filter(x => x.id !== q.id);
      localStorage.setItem("ep-custom", JSON.stringify(custom));
      renderLibrary();
    }
    renderDragon();
  });
  div.append(btn);
  return div;
}

$("anotherBtn").addEventListener("click", () => {
  const list = allQuotes();
  let q = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1 && q.id === current?.id) q = list[(list.indexOf(q) + 1) % list.length];
  showQuote(q);
});

$("favouriteBtn").addEventListener("click", () => {
  if (!current) return;
  const exists = favourites.some(x => x.id === current.id);
  favourites = exists
    ? favourites.filter(x => x.id !== current.id)
    : [current, ...favourites];
  localStorage.setItem("ep-favs", JSON.stringify(favourites));
  showQuote(current);
  renderFavourites();
  renderDragon();
});

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === btn));
    ["today", "favourites", "library"].forEach(t => {
      $(`${t}Panel`).hidden = t !== btn.dataset.tab;
    });
  });
});

$("quoteForm").addEventListener("submit", e => {
  e.preventDefault();
  const q = {
    id: `c${Date.now()}`,
    quote: $("newQuote").value.trim(),
    source: $("newSource").value.trim(),
    affirmation: $("newAffirmation").value.trim()
  };
  if (!q.quote || !q.source) return;
  custom.unshift(q);
  localStorage.setItem("ep-custom", JSON.stringify(custom));
  e.target.reset();
  renderLibrary();
  renderDragon();
});

$("notifyBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    $("notifyStatus").textContent = "Notifications are not supported by this browser.";
    return;
  }
  const permission = await Notification.requestPermission();
  $("notifyStatus").textContent = permission === "granted"
    ? "Notifications enabled. A reminder can appear while the app is open."
    : "Notification permission was not granted.";
  if (permission === "granted") {
    new Notification("Enchanted Pages", {
      body: "A little moment of inspiration is waiting for you. ✦"
    });
  }
});

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredInstall = e;
  $("installBtn").hidden = false;
});

$("installBtn").addEventListener("click", async () => {
  if (!deferredInstall) return;
  deferredInstall.prompt();
  await deferredInstall.userChoice;
  deferredInstall = null;
  $("installBtn").hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

showQuote(allQuotes()[dailyIndex()]);
renderFavourites();
renderLibrary();
renderDragon();
