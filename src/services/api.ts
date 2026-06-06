const BASE_URL = 'http://localhost:5050/api';

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const api = {
  get: async (url: string) => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw { response: { data }, message: data.message || 'GET request failed' };
    }
    return { data };
  },

  post: async (url: string, body?: any) => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw { response: { data }, message: data.message || 'POST request failed' };
    }
    return { data };
  },

  put: async (url: string, body?: any) => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw { response: { data }, message: data.message || 'PUT request failed' };
    }
    return { data };
  },

  delete: async (url: string) => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw { response: { data }, message: data.message || 'DELETE request failed' };
    }
    return { data };
  },
};
export default api;
