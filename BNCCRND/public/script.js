const API_URL = "http://localhost:3000/api/feedback";

// Create Feedback
const form = document.getElementById("feedbackForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    data.rating = parseInt(data.rating);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        alert("Feedback berhasil dikirim! Terima kasih atas partisipasi Anda.");
        form.reset();
      } else {
        alert("Terjadi kesalahan. Silakan coba lagi.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Tidak dapat mengirim feedback. Periksa koneksi Anda.");
    }
  });
}

const table = document.getElementById("feedbackTable");
let allFeedbackData = [];

async function loadFeedback() {
  if (!table) return;

  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    
    allFeedbackData = data;
    displayFeedback(data);
    updateStats(data);
  } catch (error) {
    console.error("Error loading feedback:", error);
    table.innerHTML = '<tr><td colspan="8" class="loading">Error loading feedback</td></tr>';
  }
}

function displayFeedback(data) {
  if (data.length === 0) {
    table.innerHTML = '<tr><td colspan="8" class="loading">No feedback available</td></tr>';
    return;
  }

  table.innerHTML = "";

  data.forEach((fb) => {
    const ratingStars = "⭐".repeat(fb.rating);
    table.innerHTML += `
      <tr>
        <td>${fb.name || '-'}</td>
        <td>${fb.email || '-'}</td>
        <td>${fb.eventName || '-'}</td>
        <td>${fb.division || '-'}</td>
        <td>${ratingStars} (${fb.rating})</td>
        <td>${fb.comment ? (fb.comment.length > 50 ? fb.comment.substring(0, 50) + '...' : fb.comment) : '-'}</td>
        <td>
          <select onchange="updateStatus('${fb.id}', this.value)">
            <option value="open" ${fb.status === "open" ? "selected" : ""}>Open</option>
            <option value="in-review" ${fb.status === "in-review" ? "selected" : ""}>In Review</option>
            <option value="resolved" ${fb.status === "resolved" ? "selected" : ""}>Resolved</option>
          </select>
        </td>
        <td>
          <button onclick="deleteFeedback('${fb.id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

function updateStats(data) {
  const totalEl = document.getElementById("totalFeedback");
  const openEl = document.getElementById("openFeedback");
  const reviewEl = document.getElementById("reviewFeedback");
  const resolvedEl = document.getElementById("resolvedFeedback");

  if (totalEl) totalEl.textContent = data.length;
  if (openEl) openEl.textContent = data.filter(fb => fb.status === "open").length;
  if (reviewEl) reviewEl.textContent = data.filter(fb => fb.status === "in-review").length;
  if (resolvedEl) resolvedEl.textContent = data.filter(fb => fb.status === "resolved").length;
}

function filterByStatus(status) {
  if (status === "all") {
    displayFeedback(allFeedbackData);
  } else {
    const filtered = allFeedbackData.filter(fb => fb.status === status);
    displayFeedback(filtered);
  }
}

if (table) {
  loadFeedback();
}

// UPDATE Status
async function updateStatus(id, newStatus) {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    loadFeedback();
  } catch (error) {
    console.error("Error updating status:", error);
  }
}

// Delete Feedback
async function deleteFeedback(id) {
  if (confirm("Yakin ingin menghapus feedback ini?")) {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      loadFeedback();
    } catch (error) {
      console.error("Error deleting feedback:", error);
    }
  }
}

// Menu
function toggleMenu() {
  const overlay = document.querySelector('.popup-overlay');
  const button = document.querySelector('.nav-button');
  
  overlay.classList.toggle('active');
  button.classList.toggle('active');
}

function closeMenu(event) {
  if (event.target.classList.contains('popup-overlay')) {
    toggleMenu();
  }
}

// Close menu
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    const overlay = document.querySelector('.popup-overlay');
    const button = document.querySelector('.nav-button');
    
    if (overlay.classList.contains('active')) {
      overlay.classList.remove('active');
      button.classList.remove('active');
    }
  }
});