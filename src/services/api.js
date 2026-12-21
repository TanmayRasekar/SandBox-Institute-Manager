// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// ==========================================
// REUSABLE API REQUEST HANDLER
// ==========================================

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    // Handle empty or non-JSON responses safely
    const result = await response.json().catch(() => null);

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
// GET ALL DATA
// ==========================================

export async function getAllData() {
  const result = await request("/enquiries");
  return result.data;
}

// ==========================================
// CREATE ENQUIRY
// ==========================================

export async function createEnquiry(data) {
  return request("/enquiries", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ==========================================
// UPDATE ENQUIRY
// ==========================================

export async function updateEnquiry(studentId, data) {
  return request(`/enquiries/${encodeURIComponent(studentId)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// ==========================================
// DELETE ENQUIRY (SOFT DELETE)
// ==========================================

export async function deleteEnquiry(studentId, employeeId) {
  return request(`/enquiries/${encodeURIComponent(studentId)}`, {
    method: "DELETE",
    body: JSON.stringify({ employeeId }),
  });
}

// ==========================================
// ADD PAYMENT
// ==========================================

export async function addPayment(data) {
  return request("/payments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ==========================================
// ADD FOLLOW-UP
// ==========================================

export async function addFollowUp(data) {
  return request("/follow-ups", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ==========================================
// UPDATE FOLLOW-UP STATUS
// ==========================================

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
