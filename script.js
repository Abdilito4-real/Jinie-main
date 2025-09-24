// =============================
// NAVIGATION TOGGLE + SCROLL
// =============================
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const navClose = document.getElementById("nav-close");
  const navOverlay = document.getElementById("nav-overlay");

  function openMenu() {
    navLinks.classList.add("active");
    navToggle.classList.add("hide");
    navClose.style.display = "block";
    navOverlay.classList.add("active");
  }

  function closeMenu() {
    navLinks.classList.remove("active");
    navToggle.classList.remove("hide");
    navClose.style.display = "none";
    navOverlay.classList.remove("active");
  }

  if (navToggle && navLinks && navClose && navOverlay) {
    navToggle.addEventListener("click", openMenu);
    navClose.addEventListener("click", closeMenu);
    navOverlay.addEventListener("click", closeMenu);
  }
});

window.addEventListener("scroll", () => {
  const nav = document.querySelector("nav");
  if (!nav) return;
  if (window.scrollY > 40) {
    nav.classList.add("scrolled");
  } else {
    nav.classList.remove("scrolled");
  }
});

// =============================
// SUPABASE CONNECTION
// =============================
const SUPABASE_URL = "https://ozkieqbidtjlzlyuqjfq.supabase.co";
const SUPABASE_ANON_KEY = "YeyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96a2llcWJpZHRqbHpseXVxamZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NTQ1NzksImV4cCI6MjA3NDEzMDU3OX0.ywLKu6Bjcjb12Cnttnv2i347YTyc3zUCYSovySnFACE";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =============================
// IMAGE UPLOAD
// =============================
async function uploadImage(file, folder = "uploads") {
  const filePath = `${folder}/${Date.now()}-${file.name}`;
  const { error } = await supabase.storage.from("media").upload(filePath, file);

  if (error) {
    console.error("Upload failed:", error);
    return null;
  }

  const { data: urlData } = supabase.storage.from("media").getPublicUrl(filePath);
  return urlData.publicUrl;
}

// =============================
// ADD FUNCTIONS (ADMIN)
// =============================
async function addNews(title, content, file) {
  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, "news");
  const { error } = await supabase.from("news").insert([{ title, content, image_url: imageUrl }]);
  if (error) alert("Error adding news: " + error.message);
  else {
    alert("News added successfully!");
    loadManageNews();
  }
}

async function addGallery(title, description, file) {
  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, "gallery");
  const { error } = await supabase.from("gallery").insert([{ title, description, image_url: imageUrl }]);
  if (error) alert("Error uploading gallery: " + error.message);
  else {
    alert("Gallery image uploaded!");
    loadManageGallery();
  }
}

async function addEvent(title, description, event_date, file) {
  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, "events");
  const { error } = await supabase.from("events").insert([{ title, description, event_date, image_url: imageUrl }]);
  if (error) alert("Error uploading event: " + error.message);
  else {
    alert("Event uploaded!");
    loadManageEvents();
  }
}

// =============================
// MANAGE (ADMIN)
// =============================
async function loadManageNews() {
  const { data, error } = await supabase.from("news").select("*").order("created_at", { ascending: false });
  const list = document.getElementById("manage-news-list");
  if (!list) return;
  if (error) return list.innerHTML = "<p>Error loading news.</p>";
  list.innerHTML = data.map(n => `
    <div class="manage-item">
      <img src="${n.image_url || 'assets/default-news.jpg'}" alt="${n.title}" class="manage-thumb">
      <div class="manage-info">
        <h4>${n.title}</h4>
        <p>${n.content}</p>
      </div>
      <div class="manage-actions">
        <button class="btn btn-outline" onclick="deleteNews('${n.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

async function loadManageGallery() {
  const { data, error } = await supabase.from("gallery").select("*").order("created_at", { ascending: false });
  const list = document.getElementById("manage-gallery-list");
  if (!list) return;
  if (error) return list.innerHTML = "<p>Error loading gallery.</p>";
  list.innerHTML = data.map(g => `
    <div class="manage-item">
      <img src="${g.image_url || 'assets/default-gallery.jpg'}" alt="${g.title}" class="manage-thumb">
      <div class="manage-info">
        <h4>${g.title}</h4>
        <p>${g.description || ''}</p>
      </div>
      <div class="manage-actions">
        <button class="btn btn-outline" onclick="deleteGallery('${g.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

async function loadManageEvents() {
  const { data, error } = await supabase.from("events").select("*").order("event_date", { ascending: true });
  const list = document.getElementById("manage-event-list");
  if (!list) return;
  if (error) return list.innerHTML = "<p>Error loading events.</p>";
  list.innerHTML = data.map(e => `
    <div class="manage-item">
      <img src="${e.image_url || 'assets/default-event.jpg'}" alt="${e.title}" class="manage-thumb">
      <div class="manage-info">
        <h4>${e.title}</h4>
        <p>${e.description || ''}</p>
        <span>${e.event_date || ''}</span>
      </div>
      <div class="manage-actions">
        <button class="btn btn-outline" onclick="deleteEvent('${e.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

// =============================
// DELETE FUNCTIONS
// =============================
async function deleteNews(id) {
  if (!confirm("Delete this news item?")) return;
  await supabase.from("news").delete().eq("id", id);
  loadManageNews();
}

async function deleteGallery(id) {
  if (!confirm("Delete this gallery item?")) return;
  await supabase.from("gallery").delete().eq("id", id);
  loadManageGallery();
}

async function deleteEvent(id) {
  if (!confirm("Delete this event?")) return;
  await supabase.from("events").delete().eq("id", id);
  loadManageEvents();
}

// =============================
// FORM SUBMISSION HANDLERS
// =============================
if (document.getElementById("newsForm")) {
  document.getElementById("newsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("newsTitle").value;
    const content = document.getElementById("newsContent").value;
    const file = document.getElementById("newsImage").files[0];
    await addNews(title, content, file);
    e.target.reset();
  });
}

if (document.getElementById("galleryForm")) {
  document.getElementById("galleryForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("galleryCaption").value;
    const description = ""; // can add a textarea if needed
    const file = document.getElementById("galleryImage").files[0];
    await addGallery(title, description, file);
    e.target.reset();
  });
}

if (document.getElementById("eventForm")) {
  document.getElementById("eventForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("eventTitle").value;
    const description = document.getElementById("eventDescription").value;
    const event_date = document.getElementById("eventDate").value;
    const file = document.getElementById("eventImage").files[0];
    await addEvent(title, description, event_date, file);
    e.target.reset();
  });
}

// =============================
// PUBLIC DISPLAY FUNCTIONS
// =============================
async function displayNewsPublic() {
  const { data, error } = await supabase.from("news").select("*").order("created_at", { ascending: false });
  const container = document.getElementById("public-news-list");
  if (!container) return;
  if (error) return container.innerHTML = "<p>Error loading news.</p>";
  container.innerHTML = data.map(n => `
    <article class="news-card">
      <img src="${n.image_url || 'assets/default-news.jpg'}" alt="${n.title}">
      <h3>${n.title}</h3>
      <p>${n.content}</p>
    </article>
  `).join("");
}

async function displayGalleryPublic() {
  const { data, error } = await supabase.from("gallery").select("*").order("created_at", { ascending: false });
  const container = document.getElementById("public-gallery-list");
  if (!container) return;
  if (error) return container.innerHTML = "<p>Error loading gallery.</p>";
  container.innerHTML = data.map(g => `
    <div class="gallery-card">
      <img src="${g.image_url || 'assets/default-gallery.jpg'}" alt="${g.title}">
      <h4>${g.title}</h4>
      <p>${g.description || ''}</p>
    </div>
  `).join("");
}

async function displayEventsPublic() {
  const { data, error } = await supabase.from("events").select("*").order("event_date", { ascending: true });
  const container = document.getElementById("public-events-list");
  if (!container) return;
  if (error) return container.innerHTML = "<p>Error loading events.</p>";
  container.innerHTML = data.map(e => `
    <div class="event-card">
      <img src="${e.image_url || 'assets/default-event.jpg'}" alt="${e.title}">
      <h3>${e.title}</h3>
      <p>${e.description || ''}</p>
      <span>${e.event_date || ''}</span>
    </div>
  `).join("");
}

// =============================
// AUTO-LOAD ON PUBLIC PAGES
// =============================
document.addEventListener("DOMContentLoaded", () => {
  displayNewsPublic();
  displayGalleryPublic();
  displayEventsPublic();
});




if (document.getElementById("newsForm")) {
  document.getElementById("newsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("newsTitle").value;
    const content = document.getElementById("newsContent").value;
    const file = document.getElementById("newsImage").files[0];
    let result = await addNews(title, content, file);
    if (result === true) {
      alert("News uploaded successfully!");
      e.target.reset();
    } else {
      alert("Error: News not uploaded. Please try again.");
    }
  });
}

if (document.getElementById("galleryForm")) {
  document.getElementById("galleryForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("galleryCaption").value;
    const description = ""; // update if you add a description field
    const file = document.getElementById("galleryImage").files[0];
    let result = await addGallery(title, description, file);
    if (result === true) {
      alert("Gallery image uploaded successfully!");
      e.target.reset();
    } else {
      alert("Error: Gallery not uploaded. Please try again.");
    }
  });
}

if (document.getElementById("eventForm")) {
  document.getElementById("eventForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("eventTitle").value;
    const description = document.getElementById("eventDescription").value;
    const event_date = document.getElementById("eventDate").value;
    const file = document.getElementById("eventImage").files[0];
    let result = await addEvent(title, description, event_date, file);
    if (result === true) {
      alert("Event uploaded successfully!");
      e.target.reset();
    } else {
      alert("Error: Event not uploaded. Please try again.");
    }
  });
}

// Update your add functions to return true/false for success/error:
async function addNews(title, content, file) {
  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, "news");
  const { error } = await supabase.from("news").insert([{ title, content, image_url: imageUrl }]);
  if (error) return false;
  loadManageNews();
  return true;
}

async function addGallery(title, description, file) {
  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, "gallery");
  const { error } = await supabase.from("gallery").insert([{ title, description, image_url: imageUrl }]);
  if (error) return false;
  loadManageGallery();
  return true;
}

async function addEvent(title, description, event_date, file) {
  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, "events");
  const { error } = await supabase.from("events").insert([{ title, description, event_date, image_url: imageUrl }]);
  if (error) return false;
  loadManageEvents();
  return true;
}