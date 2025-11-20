import axios from 'axios';
import { createClient } from '@/lib/supabase/client'; // <-- Use the new Browser Client

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
});

// This interceptor automatically adds the user's auth token to every API request.
apiClient.interceptors.request.use(async (config) => {
  // Initialize the Supabase browser client
  const supabase = createClient();
  
  // Get the session
  const { data: { session } } = await supabase.auth.getSession();

  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  
  return config;
});

export default apiClient;