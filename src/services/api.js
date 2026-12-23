const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// ==========================================
// AUTHENTICATION
// ==========================================

export async function loginAdmin(username, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Login failed.");
  }

  sessionStorage.setItem("adminToken", result.token);
  sessionStorage.setItem("adminUser", JSON.stringify(result.admin));

  return result;
}

export function logoutAdmin() {
  sessionStorage.removeItem("adminToken");
  sessionStorage.removeItem("adminUser");
}

export function getAdminToken() {
  return sessionStorage.getItem("adminToken");
}

export function getLoggedInAdmin() {
  try {
    const admin = sessionStorage.getItem("adminUser");
    return admin ? JSON.parse(admin) : null;
  } catch {
    return null;
  }
}

// ==========================================
// REUSABLE API REQUEST HANDLER
// ==========================================

async function request(endpoint, options = {}) {
  try {
    const token = getAdminToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const result = await response.json().catch(() => null);

    if (response.status === 401) {
      logoutAdmin();
      window.dispatchEvent(new Event("admin-session-expired"));
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
      throw new Error(
        result?.message || `Request failed with status ${response.status}`,
      );
    }

    if (!result || result.success !== true) {
      throw new Error(result?.message || "Invalid API response.");
    }

    return result;
  } catch (error) {
    console.error("API Error:", error.message);
    throw error;
  }
}

// ==========================================
// ADMIN MANAGEMENT
// ==========================================

export async function getAdmins() {
  const result = await request("/auth/admins");
  return result.admins;
}

export async function changeAdminPassword(currentPassword, newPassword) {
  return request("/auth/change-password", {
    method: "PUT",
    body: JSON.stringify({
      currentPassword,
      newPassword,
    }),
  });
}

export async function resetAdminPassword(
  currentPassword,
  targetAdminId,
  newPassword,
) {
  return request("/auth/reset-password", {
    method: "PUT",
    body: JSON.stringify({
      currentPassword,
      targetAdminId,
      newPassword,
    }),
  });
}

// ==========================================
// APPLICATION DATA
// ==========================================

export async function getAllData() {
  const result = await request("/enquiries");
  return result.data;
}

export async function createEnquiry(data) {
  return request("/enquiries", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateEnquiry(studentId, data) {
  return request(`/enquiries/${encodeURIComponent(studentId)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteEnquiry(studentId, employeeId) {
  return request(`/enquiries/${encodeURIComponent(studentId)}`, {
    method: "DELETE",
    body: JSON.stringify({ employeeId }),
  });
}

export async function addPayment(data) {
  return request("/payments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function addFollowUp(data) {
  return request("/follow-ups", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateFollowUpStatus(followUpId, status, employeeId) {
  return request(`/follow-ups/${encodeURIComponent(followUpId)}/status`, {
    method: "PUT",
    body: JSON.stringify({
      followUpId,
      status,
      employeeId,
    }),
  });
}
