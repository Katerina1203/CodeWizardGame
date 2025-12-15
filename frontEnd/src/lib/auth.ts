import { store, userAtom, sessionAtom, authLoadingAtom, userSchema, selectedCharacterAtom } from "@/store";
import { fetchUserProfile } from "@/lib/api";

const BACKEND_URL = "http://localhost:3000";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  name?: string;
}

// Check session on app load
export async function checkSession() {
  try {
    store.set(authLoadingAtom, true);

    const response = await fetch(`${BACKEND_URL}/api/auth/get-session`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();

      if (data.user) {
        // Fetch profile to get isAdmin and character
        try {
          const profile = await fetchUserProfile();
          // Merge isAdmin into user data before validation
          const userWithAdmin = { ...data.user, isAdmin: profile.isAdmin };
          const validatedUser = userSchema.parse(userWithAdmin);
          store.set(userAtom, validatedUser);
          store.set(sessionAtom, data.session);
          store.set(selectedCharacterAtom, profile.character);
        } catch (profileError) {
          console.warn("Failed to fetch user profile:", profileError);
          // Fallback: set user without isAdmin
          const validatedUser = userSchema.parse(data.user);
          store.set(userAtom, validatedUser);
          store.set(sessionAtom, data.session);
        }
      }
    }
  } catch (error) {
    console.error("Session check failed:", error);
  } finally {
    store.set(authLoadingAtom, false);
  }
}

// Login function
export async function login(credentials: LoginCredentials) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/sign-in/email`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const data = await response.json();

    if (data.user) {
      // Fetch profile to get isAdmin and character
      try {
        const profile = await fetchUserProfile();
        // Merge isAdmin into user data before validation
        const userWithAdmin = { ...data.user, isAdmin: profile.isAdmin };
        const validatedUser = userSchema.parse(userWithAdmin);
        store.set(userAtom, validatedUser);
        store.set(sessionAtom, data.session);
        store.set(selectedCharacterAtom, profile.character);
      } catch (profileError) {
        console.warn("Failed to fetch user profile:", profileError);
        // Fallback: set user without isAdmin
        const validatedUser = userSchema.parse(data.user);
        store.set(userAtom, validatedUser);
        store.set(sessionAtom, data.session);
      }
    }

    return data;
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
}

// Signup function
export async function signup(credentials: SignupCredentials) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/sign-up/email`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Signup failed");
    }

    const data = await response.json();

    if (data.user) {
      const validatedUser = userSchema.parse(data.user);
      store.set(userAtom, validatedUser);
      store.set(sessionAtom, data.session);
    }

    return data;
  } catch (error) {
    console.error("Signup failed:", error);
    throw error;
  }
}

// Logout function
export async function logout() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/sign-out`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      store.set(userAtom, null);
      store.set(sessionAtom, null);
    }
  } catch (error) {
    console.error("Logout failed:", error);
    throw error;
  }
}
