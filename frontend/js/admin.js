// =========================
// BASE URL
// =========================
const BASE_URL = "http://localhost:5000/api";

// =========================
// COMMON API REQUEST FUNCTION
// =========================
async function apiRequest(endpoint, method = "GET", body = null) {
  const token = localStorage.getItem("token");

  const options = {
    method,
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  if (body && !(body instanceof FormData)) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  if (body instanceof FormData) {
    options.body = body;
  }

  const response = await fetch(BASE_URL + endpoint, options);
  return response.json();
}

// =========================
// ADD CANDIDATE (WITH PHOTO)
// =========================
async function addCandidate(e) {
  e.preventDefault();

  const name = document.getElementById("cname").value;
  const party = document.getElementById("party").value;
  const photo = document.getElementById("photo").files[0];

  if (!name || !party || !photo) {
    alert("Name, Party and Photo required");
    return;
  }

  const formData = new FormData();
  formData.append("name", name);
  formData.append("party", party);
  formData.append("photo", photo);

  const res = await apiRequest("/admin/candidate", "POST", formData);

  alert(res.message || "Candidate added successfully");

  document.getElementById("cname").value = "";
  document.getElementById("party").value = "";
  document.getElementById("photo").value = "";

  loadCandidates();
}

// =========================
// LOAD CANDIDATES
// =========================
async function loadCandidates() {
  const data = await apiRequest("/admin/results");

  const table = document.getElementById("candidateTable");
  if (!table) return;

  table.innerHTML = "";

  data.forEach(c => {
    table.innerHTML += `
      <tr>
        <td>
          <img src="http://localhost:5000/uploads/${c.photo}" 
               width="45" 
               height="45"
               style="border-radius:50%; object-fit:cover;">
        </td>
        <td>${c.name}</td>
        <td>${c.party}</td>
        <td>${c.votes}</td>
        <td>
          <button onclick="deleteCandidate('${c._id}')" 
                  class="btn btn-danger btn-sm">
            Delete
          </button>
        </td>
      </tr>
    `;
  });
}

// =========================
// DELETE CANDIDATE
// =========================
async function deleteCandidate(id) {
  const confirmDelete = confirm("Are you sure you want to delete this candidate?");
  if (!confirmDelete) return;

  const res = await apiRequest(`/admin/candidate/${id}`, "DELETE");

  alert(res.message || "Candidate deleted successfully");

  loadCandidates();
}

// UPDATE Candidate
router.put("/candidate/:id", verifyAdmin, upload.single("photo"), async (req, res) => {
  try {
    const { name, party } = req.body;

    const updateData = {
      name,
      party
    };

    // Agar new photo upload hui hai
    if (req.file) {
      updateData.photo = req.file.filename;
    }

    await Candidate.findByIdAndUpdate(req.params.id, updateData);

    res.json({ message: "Candidate updated successfully" });

  } catch (err) {
    res.status(500).json({ message: "Update failed", error: err.message });
  }
});

// =========================
// LOAD VOTERS
// =========================
async function loadVoters() {
  const voters = await apiRequest("/admin/users");

  const table = document.getElementById("voterTable");
  if (!table) return;

  table.innerHTML = "";

  voters.forEach(v => {
    table.innerHTML += `
      <tr>
        <td>${v.name}</td>
        <td>${v.email}</td>
        <td>${v.hasVoted ? "Yes" : "No"}</td>
      </tr>
    `;
  });
}

// =========================
// LOAD RESULTS
// =========================
async function loadResults() {
  const results = await apiRequest("/admin/results");

  const table = document.getElementById("resultTable");
  if (!table) return;

  table.innerHTML = "";

  results.forEach(r => {
    table.innerHTML += `
      <tr>
        <td>${r.name}</td>
        <td>${r.party}</td>
        <td>${r.votes}</td>
      </tr>
    `;
  });
}

// =========================
// LOGOUT
// =========================
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

// =========================
// AUTO LOAD ON PAGE OPEN
// =========================
window.onload = function () {
  loadCandidates();
  loadVoters();
  loadResults();
};