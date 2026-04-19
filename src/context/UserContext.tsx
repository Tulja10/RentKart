import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI, userAPI, setToken, getToken, removeToken } from "@/lib/api";

export interface TrustScores {
  buyerScore: number; // 0-100
  sellerScore: number; // 0-100
}

export interface SellerProfile {
  isRegistered: boolean;
  verificationStatus: "pending" | "verified" | "rejected";
  bankAccountLinked: boolean;
  totalEarnings: number;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  avatar?: string;
  isSeller: boolean;
  mode: "buyer" | "seller";
  trustScores: TrustScores;
  sellerProfile: SellerProfile;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
}

interface UserContextType {
  currentUser: CurrentUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string, startAsRole: "buyer" | "seller") => Promise<void>;
  logout: () => void;
  switchMode: (newMode: "buyer" | "seller") => void;
  updateProfile: (updates: Partial<CurrentUser>) => void;
  updateTrustScores: (buyerScore?: number, sellerScore?: number) => void;
  registerAsSeller: (updates: Partial<SellerProfile>) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const defaultTrustScores: TrustScores = {
  buyerScore: 50,
  sellerScore: 50,
};

const defaultSellerProfile: SellerProfile = {
  isRegistered: false,
  verificationStatus: "pending",
  bankAccountLinked: false,
  totalEarnings: 0,
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount: check for existing token and fetch user profile
  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      if (token) {
        try {
          const res = await userAPI.getMe();
          const u = res.data;
          const savedMode = localStorage.getItem("userMode") as "buyer" | "seller" | null;
          setCurrentUser({
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            location: u.location,
            avatar: u.avatar,
            isSeller: u.isSeller,
            mode: savedMode || (u.isSeller ? "seller" : "buyer"),
            trustScores: u.trustScores || defaultTrustScores,
            sellerProfile: u.sellerProfile || defaultSellerProfile,
            emailVerified: u.emailVerified,
            phoneVerified: u.phoneVerified,
            createdAt: u.createdAt,
          });
        } catch {
          // Token invalid/expired — clear it
          removeToken();
          localStorage.removeItem("userMode");
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authAPI.login({ email, password });
    const { token, user: u } = res.data;
    setToken(token);
    const userObj: CurrentUser = {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      location: u.location,
      avatar: u.avatar,
      isSeller: u.isSeller,
      mode: u.mode || "buyer",
      trustScores: u.trustScores || defaultTrustScores,
      sellerProfile: u.sellerProfile || defaultSellerProfile,
      emailVerified: u.emailVerified,
      phoneVerified: u.phoneVerified,
      createdAt: u.createdAt,
    };
    setCurrentUser(userObj);
    localStorage.setItem("userMode", userObj.mode);
  };

  const signup = async (name: string, email: string, phone: string, password: string, startAsRole: "buyer" | "seller") => {
    const res = await authAPI.signup({ name, email, phone, password, startAsRole });
    const { token, user: u } = res.data;
    setToken(token);
    const userObj: CurrentUser = {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      location: u.location,
      avatar: u.avatar,
      isSeller: u.isSeller,
      mode: u.mode || startAsRole,
      trustScores: u.trustScores || defaultTrustScores,
      sellerProfile: u.sellerProfile || defaultSellerProfile,
      emailVerified: u.emailVerified,
      phoneVerified: u.phoneVerified,
      createdAt: u.createdAt,
    };
    setCurrentUser(userObj);
    localStorage.setItem("userMode", userObj.mode);
  };

  const logout = () => {
    setCurrentUser(null);
    removeToken();
    localStorage.removeItem("userMode");
  };

  const switchMode = (newMode: "buyer" | "seller") => {
    if (currentUser) {
      const updatedUser = { ...currentUser, mode: newMode };
      
      if (newMode === "seller" && !updatedUser.isSeller) {
        updatedUser.isSeller = true;
        updatedUser.sellerProfile = {
          ...updatedUser.sellerProfile,
          isRegistered: true,
        };
      }
      
      setCurrentUser(updatedUser);
      localStorage.setItem("userMode", newMode);
      // Notify backend (fire-and-forget)
      userAPI.switchMode(newMode).catch(() => {});
    }
  };

  const updateProfile = async (updates: Partial<CurrentUser>) => {
    if (currentUser) {
      try {
        const res = await userAPI.updateProfile(updates as any);
        const u = res.data;
        setCurrentUser({
          ...currentUser,
          name: u.name || currentUser.name,
          phone: u.phone || currentUser.phone,
          location: u.location || currentUser.location,
          avatar: u.avatar || currentUser.avatar,
        });
      } catch {
        // Fallback to local update
        setCurrentUser({ ...currentUser, ...updates });
      }
    }
  };

  const updateTrustScores = (buyerScore?: number, sellerScore?: number) => {
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        trustScores: {
          buyerScore: buyerScore ?? currentUser.trustScores.buyerScore,
          sellerScore: sellerScore ?? currentUser.trustScores.sellerScore,
        },
      };
      setCurrentUser(updatedUser);
    }
  };

  const registerAsSeller = async (updates: Partial<SellerProfile>) => {
    if (currentUser) {
      try {
        await userAPI.registerSeller({ bankAccountLinked: updates.bankAccountLinked });
        setCurrentUser({
          ...currentUser,
          isSeller: true,
          sellerProfile: {
            ...currentUser.sellerProfile,
            ...updates,
            isRegistered: true,
          },
        });
      } catch {
        // Fallback local
        setCurrentUser({
          ...currentUser,
          isSeller: true,
          sellerProfile: { ...currentUser.sellerProfile, ...updates, isRegistered: true },
        });
      }
    }
  };

  const value: UserContextType = {
    currentUser,
    isLoading,
    login,
    signup,
    logout,
    switchMode,
    updateProfile,
    updateTrustScores,
    registerAsSeller,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
