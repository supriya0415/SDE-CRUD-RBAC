const baseUrl = "http://localhost:5000";
let token = "";

// ✅ Backend status indicator
async function checkServerStatus() {
  const dot = document.getElementById("status-dot");
  const text = document.getElementById("status-text");

  try {
    const res = await fetch(`${baseUrl}/health`);
    const data = await res.json();

    if (data.status === "ok") {
      dot.classList.remove("offline");
      dot.classList.add("online");
      text.textContent = "Server Online ✅";
      return true;
    }
  } catch {
    dot.classList.remove("online");
    dot.classList.add("offline");
    text.textContent = "Server Offline ❌";
  }
  return false;
}

checkServerStatus();
setInterval(checkServerStatus, 5000);

// 🧩 Login
document.getElementById("loginBtn").onclick = async () => {
  const username = document.getElementById("username").value;
  const role = document.getElementById("role").value;

  const res = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, role }),
  });

  const data = await res.json();
  if (data.token) {
    token = data.token;
    document.getElementById("loginStatus").textContent = `Logged in as ${role}`;
    document.getElementById("actions-section").classList.remove("hidden");
  } else {
    document.getElementById("loginStatus").textContent = "Login failed";
  }
};

// 🧩 Publish model
document.getElementById("publishBtn").onclick = async () => {
  const res = await fetch(`${baseUrl}/admin/publish`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: "Product",
      fields: [
        { name: "name", type: "string", required: true },
        { name: "price", type: "number" },
      ],
      ownerField: "ownerId",
      rbac: { Admin: ["all"], Viewer: ["read"] },
    }),
  });

  const data = await res.json();
  alert(JSON.stringify(data, null, 2));
};

// 🧩 Create product
document.getElementById("createBtn").onclick = async () => {
  const name = document.getElementById("productName").value;
  const price = Number(document.getElementById("productPrice").value);

  const res = await fetch(`${baseUrl}/api/product`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, price }),
  });

  const data = await res.json();
  alert(JSON.stringify(data, null, 2));
};

// 🧩 List products
document.getElementById("listBtn").onclick = async () => {
  const res = await fetch(`${baseUrl}/api/product`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  document.getElementById("productList").textContent = JSON.stringify(data, null, 2);
};

// ✅ Load Lucide icons
window.onload = () => {
  lucide.createIcons();
};
