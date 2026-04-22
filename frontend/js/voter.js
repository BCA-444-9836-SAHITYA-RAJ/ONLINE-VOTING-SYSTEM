// ===============================
// LOAD CANDIDATES FOR VOTING
// ===============================
async function loadCandidatesForVote() {
  const candidates = await apiRequest("/vote/candidates");
  const list = document.getElementById("candidateList");

  if (!list) return;
  list.innerHTML = "";

  candidates.forEach(c => {
    list.innerHTML += `
      <div class="card p-3 mb-3">
        <h5>${c.name}</h5>
        <p>${c.party}</p>
        <button class="btn btn-primary" onclick="castVote('${c._id}')">
          Vote
        </button>
      </div>
    `;
  });
}

// ===============================
// CAST VOTE
// ===============================
async function castVote(candidateId) {
  if (!confirm("Are you sure you want to vote?")) return;

  const res = await apiRequest("/vote", "POST", { candidateId });
  alert(res.message);

  if (res.success) {
    window.location.href = "voter-dashboard.html";
  }
}

// ===============================
// LOGOUT
// ===============================
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}