import { supabase } from '../utils/supabase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

class ApiService {
  async getAuthHeaders() {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token}`
    };
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = await this.getAuthHeaders();
    
    const config = {
      ...options,
      headers: {
        ...headers,
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Vehicle API methods
  async getVehicles() {
    return this.request('/vehicles');
  }

  async createVehicle(vehicleData) {
    return this.request('/vehicles', {
      method: 'POST',
      body: JSON.stringify(vehicleData)
    });
  }

  async updateVehicleStatus(vehicleId, status) {
    return this.request(`/vehicles/${vehicleId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }

  async addVehicleDocument(vehicleId, document) {
    return this.request(`/vehicles/${vehicleId}/documents`, {
      method: 'POST',
      body: JSON.stringify(document)
    });
  }

  // Driver API methods
  async getDriverProfile() {
    return this.request('/drivers/profile');
  }

  async createDriverProfile(profileData) {
    return this.request('/drivers/profile', {
      method: 'POST',
      body: JSON.stringify(profileData)
    });
  }

  async getAvailableDrivers() {
    return this.request('/drivers/available');
  }

  async updateDriverAvailability(availability) {
    return this.request('/drivers/availability', {
      method: 'PUT',
      body: JSON.stringify({ availability })
    });
  }

  // Business API methods
  async getBusinessProfile() {
    return this.request('/business/profile');
  }

  async createBusinessProfile(profileData) {
    return this.request('/business/profile', {
      method: 'POST',
      body: JSON.stringify(profileData)
    });
  }

  async updateSubscription(subscriptionData) {
    return this.request('/business/subscription', {
      method: 'PUT',
      body: JSON.stringify(subscriptionData)
    });
  }

  // Hire Request API methods
  async getDriverHireRequests() {
    return this.request('/hire-requests/driver');
  }

  async getBusinessHireRequests() {
    return this.request('/hire-requests/business');
  }

  async createHireRequest(hireData) {
    return this.request('/hire-requests', {
      method: 'POST',
      body: JSON.stringify(hireData)
    });
  }

  async updateHireRequestStatus(hireRequestId, status, response = null) {
    return this.request(`/hire-requests/${hireRequestId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, response })
    });
  }

  async cancelHireRequest(hireRequestId) {
    return this.request(`/hire-requests/${hireRequestId}/cancel`, {
      method: 'PUT'
    });
  }
}

export default new ApiService();

