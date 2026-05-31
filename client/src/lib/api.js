const headers = {
  "Content-Type": "application/json"
};

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
}

export async function generatePasswordHash(password) {
  return requestJson("/api/hash/password", {
    method: "POST",
    headers,
    body: JSON.stringify({ password })
  });
}

export async function verifyLogin(storedPassword, loginPassword) {
  return requestJson("/api/hash/login", {
    method: "POST",
    headers,
    body: JSON.stringify({ storedPassword, loginPassword })
  });
}

export async function generateDocumentHash(content) {
  return requestJson("/api/hash/document", {
    method: "POST",
    headers,
    body: JSON.stringify({ content })
  });
}

export async function generateAvalancheHash(input) {
  return requestJson("/api/hash/avalanche", {
    method: "POST",
    headers,
    body: JSON.stringify({ input })
  });
}

export async function generateFileHash(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/hash/file", {
    method: "POST",
    body: formData
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
}
