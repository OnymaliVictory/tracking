// --- Supabase Config ---
// Only one client per page
const SUPABASE_URL = "https://alfpjcssondikhrsiprb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mIy3c8LJNwKY0FIjcttnKA_EuBzRzcq";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- Track Package function ---
async function trackPackage() {
  const id = document.getElementById("trackingInput").value.trim().toUpperCase();
  const error = document.getElementById("errorMsg");
  error.textContent = "";

  if (!id) {
    error.textContent = "Enter a tracking ID.";
    return;
  }

  // Check if tracking ID exists
  const { data, error: dbError } = await supabaseClient
    .from("shipments")
    .select("tracking_id")
    .eq("tracking_id", id)
    .single();

  if (dbError || !data) {
    error.textContent = "Tracking ID not found.";
    return;
  }

  // Redirect to tracking page
  window.location.href = `https://onymalivictory.github.io/tracking/html/track.html?id=${id}`;
}

// Attach to button
document.getElementById("trackBtn").addEventListener("click", trackPackage);


// --- Fetch shipment by tracking ID ---
async function fetchShipment(trackingId) {
  const { data, error } = await supabaseClient
    .from("shipments")
    .select(`
      id,
      tracking_id,
      product,
      sender,
      receiver,
      status,
      tracking_updates (
        location,
        info,
        created_at
      )
    `)
    .eq("tracking_id", trackingId)
    .single();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

// --- Load track.html details ---
async function loadTrackingDetails() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) return;

  // Inject container
  const container = document.createElement("div");
  container.className = "container";
  container.innerHTML = `
    <h1>📦 Shipment Details</h1>
    <div id="loader">Loading shipment...</div>
    <div id="shipmentInfo" style="display:none;"></div>
    <div class="card timeline" id="timeline"></div>
    <a href="/index.html" style="display:block; margin-top:20px; text-decoration:none; color:#4f46e5;">⏪ Back</a>
  `;
  document.body.innerHTML = "";
  document.body.appendChild(container);

  const loader = document.getElementById("loader");
  const infoCard = document.getElementById("shipmentInfo");
  const timeline = document.getElementById("timeline");

  const shipment = await fetchShipment(id);
  if (!shipment) {
    loader.innerHTML = "<p>Shipment not found.</p>";
    return;
  }

  // Hide loader
  loader.style.display = "none";
  infoCard.style.display = "block";

  // Shipment info with status badge
  infoCard.innerHTML = `
    <p><strong>Tracking ID:</strong> ${shipment.tracking_id}</p>
    <p><strong>Product:</strong> ${shipment.product}</p>
    <p><strong>Sender:</strong> ${shipment.sender || "-"}</p>
    <p><strong>Receiver:</strong> ${shipment.receiver || "-"}</p>
    <span class="status ${
      shipment.status === "Delivered"
        ? "delivered"
        : shipment.status === "In Transit"
        ? "transit"
        : "pending"
    }">${shipment.status}</span>
  `;

  // Timeline animation
  timeline.innerHTML = "";
  shipment.tracking_updates
    .sort((a,b)=> new Date(a.created_at) - new Date(b.created_at))
    .forEach((item,i)=>{
      const div = document.createElement("div");
      div.className = "timeline-item";
      div.style.opacity = 0;
      div.style.transition = "opacity 0.5s ease "+ (i*0.3) +"s";
      div.innerHTML = `<span>${new Date(item.created_at).toDateString()}</span>
                       <p>${item.location}</p>
                       <p>${item.info}</p>`;
      timeline.appendChild(div);
      setTimeout(()=>div.style.opacity = 1, 100);
    });
}

// --- Auto init for track.html ---
if (window.location.pathname.includes("https://onymalivictory.github.io/tracking/html/track.html")) {
  loadTrackingDetails();
}
