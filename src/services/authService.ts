import { authServiceClient } from '../lib/httpClient';

export const authService = {
  // Get user email
  async getUserEmail(userId: string) {
    const response = await authServiceClient.get(`/api/auth/user-email/${userId}`);
    return response.data.email;
  }
};
