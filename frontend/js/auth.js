// =====================================
// API BASE URL
// =====================================
//const API_URL = "http://localhost:5000/api";

// =====================================
// LOGIN
// =====================================
async function loginUser(e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Login failed");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);

    // ✅ Role Based Redirect
    if (data.role === "admin") {
      window.location.href = "admin-dashboard.html";
    } else {
      window.location.href = "voter-dashboard.html";
    }

  } catch (error) {
    alert("Server error");
  }
}

// =====================================
// REGISTER
// =====================================
async function registerUser(e) {
  e.preventDefault();

  const payload = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    mobile: document.getElementById("mobile").value
  };

  try {
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    alert(data.message || "Signup successful");

    if (res.ok) {
      window.location.href = "login.html";
    }

  } catch (error) {
    alert("Server error");
  }
}

// =====================================
// FORGOT PASSWORD
// =====================================
function showForgot() {
  document.getElementById("forgotSection").style.display = "block";
}

async function forgotPassword() {
  const email = document.getElementById("forgotEmail").value;

  try {
    const res = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    const data = await res.json();
    alert(data.message);

    if (data.resetToken) {
      alert("Reset Token: " + data.resetToken);
    }

  } catch (error) {
    alert("Server error");
  }
}

// =====================================
// LOGOUT
// =====================================
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

// =====================================
// AUTH GUARDS
// =====================================
function requireAdmin() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || role !== "admin") {
    alert("Unauthorized access");
    window.location.href = "login.html";
  }
}

function requireVoter() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || role !== "voter") {
    alert("Unauthorized access");
    window.location.href = "login.html";
  }
}
