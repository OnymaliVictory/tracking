// --- Supabase Config (one instance) ---
const SUPABASE_URL = "https://alfpjcssondikhrsiprb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mIy3c8LJNwKY0FIjcttnKA_EuBzRzcq";
const adminSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- Global Functions ---

// Load shipments
window.loadShipments = async function() {
  const { data: shipments, error } = await adminSupabase
    .from("shipments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return console.error(error.message);

  const tbody = document.querySelector("#shipmentTable tbody");
  tbody.innerHTML = "";

  shipments.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.tracking_id}</td>
      <td>${s.product}</td>
      <td>${s.sender || "-"}</td>
      <td>${s.receiver || "-"}</td>
      <td><span class="status-badge ${s.status.replace(" ", "\\ ")}">${s.status}</span></td>
      <td>
        <button onclick="editStatus('${s.id}')">Edit Status</button>
        <button onclick="addTimeline('${s.id}')">Add Update</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
};

// Add shipment
window.addShipment = async function() {
  const tracking_id = document.getElementById("newTrackingId").value.trim();
  const product = document.getElementById("newProduct").value.trim();
  const sender = document.getElementById("newSender").value.trim();
  const receiver = document.getElementById("newReceiver").value.trim();
  const status = document.getElementById("newStatus").value;

  if (!tracking_id || !product) return alert("Tracking ID and Product required.");

  // Ensure valid status
  if (!["Pending", "In Transit", "Delivered"].includes(status)) {
    return alert("Invalid status");
  }

  const { error } = await adminSupabase
    .from("shipments")
    .insert([{ tracking_id, product, sender, receiver, status }]);

  if (error) return alert(error.message);

  alert("Shipment added!");
  loadShipments();
};

// Edit status
window.editStatus = async function(id) {
  const status = prompt("Enter new status: Pending / In Transit / Delivered");
  if (!status || !["Pending", "In Transit", "Delivered"].includes(status)) {
    return alert("Invalid status. Must be Pending, In Transit, or Delivered.");
  }

  const { error } = await adminSupabase
    .from("shipments")
    .update({ status })
    .eq("id", id);

  if (error) return alert(error.message);
  loadShipments();
};

// Add timeline update
window.addTimeline = async function(id) {
  const location = prompt("Location:");
  const info = prompt("Info:");
  if (!location || !info) return;

  const { error } = await adminSupabase
    .from("tracking_updates")
    .insert([{ shipment_id: id, location, info }]);

  if (error) return alert(error.message);
  loadShipments();
};

// Initial load
loadShipments();
