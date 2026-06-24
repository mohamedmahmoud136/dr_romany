const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export class ApiClientError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.data = data;
  }
}

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth_token');
  
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = 'An error occurred';
    let errorData: unknown = null;
    try {
      errorData = await response.json();
      if (errorData && typeof errorData === "object") {
        const data = errorData as Record<string, unknown>;
        errorMessage = String(data.error || data.message || errorMessage);
      }
    } catch {
      errorMessage = await response.text();
    }
    throw new ApiClientError(errorMessage, response.status, errorData);
  }

  // Handle empty responses
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const apiClient = {
  get: (path: string) => fetchWithAuth(path, { method: 'GET' }),
  post: (path: string, body?: any) => fetchWithAuth(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: (path: string, body?: any) => fetchWithAuth(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  put: (path: string, body?: any) => fetchWithAuth(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: (path: string) => fetchWithAuth(path, { method: 'DELETE' }),
};

export default apiClient;
