
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const MockAuthContext = createContext(null);

const STORAGE_KEY = "pinnor-demo-auth";
const DEMO_CODE = "123456";

const INITIAL_STATE = {
  account: null,
  isVerified: false,
  isLoggedIn: false,
};

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function saveAuth(state) {
  try {
    if (state.account) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
      );
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.error("Could not save account state:", error);
  }
}

export function MockAuthProvider({ children }) {
  const [auth, setAuth] = useState(INITIAL_STATE);
  const [ready, setReady] = useState(false);

  // Restore an existing account on page load.
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        if (parsed?.account?.email) {
          setAuth({
            account: parsed.account,
            isVerified: parsed.isVerified === true,
            isLoggedIn:
              parsed.isVerified === true &&
              parsed.isLoggedIn === true,
          });
        }
      }
    } catch (error) {
      console.error("Could not restore account:", error);
    } finally {
      setReady(true);
    }
  }, []);

  // CREATE ACCOUNT
  const createDemoAccount = useCallback(
    ({ fullName, email, phone }) => {
      if (!ready) {
        return {
          success: false,
          message: "Please try again.",
        };
      }

      const cleanEmail = normalizeEmail(email);

      if (!fullName?.trim() || !cleanEmail) {
        return {
          success: false,
          message: "Name and email are required.",
        };
      }

      const newState = {
        account: {
          id: `patient-${Date.now()}`,
          fullName: fullName.trim(),
          email: cleanEmail,
          phone: phone || "",
        },
        isVerified: false,
        isLoggedIn: false,
      };

      // Save immediately before navigation.
      saveAuth(newState);
      setAuth(newState);

      return { success: true };
    },
    [ready]
  );

  // VERIFY EMAIL
  const verifyDemoEmail = useCallback(
    (code) => {
      if (!auth.account) {
        return {
          success: false,
          message: "Please create an account first.",
        };
      }

      if (String(code).trim() !== DEMO_CODE) {
        return {
          success: false,
          message: "Invalid verification code.",
        };
      }

      const newState = {
        ...auth,
        isVerified: true,
      };

      saveAuth(newState);
      setAuth(newState);

      return { success: true };
    },
    [auth]
  );

  // SIGN IN
  const loginDemo = useCallback(
    ({ email }) => {
      if (!auth.account) {
        return {
          success: false,
          message: "Please create an account first.",
        };
      }

      if (!auth.isVerified) {
        return {
          success: false,
          message: "Please verify your email first.",
        };
      }

      if (
        normalizeEmail(email) !==
        normalizeEmail(auth.account.email)
      ) {
        return {
          success: false,
          message: "Email does not match your account.",
        };
      }

      const newState = {
        ...auth,
        isLoggedIn: true,
      };

      saveAuth(newState);
      setAuth(newState);

      return { success: true };
    },
    [auth]
  );

  // LOG OUT
  const logoutDemo = useCallback(() => {
    setAuth((current) => {
      const newState = {
        ...current,
        isLoggedIn: false,
      };

      saveAuth(newState);
      return newState;
    });
  }, []);

  return (
    <MockAuthContext.Provider
      value={{
        user: auth.account,
        isVerified: auth.isVerified,
        isLoggedIn: auth.isLoggedIn,
        ready,
        isDemo: true,
        createDemoAccount,
        verifyDemoEmail,
        loginDemo,
        logoutDemo,
      }}
    >
      {children}
    </MockAuthContext.Provider>
  );
}

export function useMockAuth() {
  const context = useContext(MockAuthContext);

  if (!context) {
    throw new Error(
      "useMockAuth must be used inside MockAuthProvider."
    );
  }

  return context;
}
