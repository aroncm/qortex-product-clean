// API request helper with authentication
export async function apiRequest(method: string, path: string, body?: any) {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {};
  
  // Add auth token if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Only add Content-Type for non-FormData bodies
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(path, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    // Token expired or invalid
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Authentication required');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
    const error: any = new Error(errorData.message || `Request failed: ${response.status}`);
    error.response = response;
    error.alreadyAnalyzed = errorData.alreadyAnalyzed;
    throw error;
  }

  return response;
}