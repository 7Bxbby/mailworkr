"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import { redirect, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner"

// Types
export interface IUserType {
    id: string;
    fullName: string;
    email: string;
}

export interface IEmailType {
    _id: string;
    from: {
        email: string,
        fullName: string
    },
    to: string,
    content: string,
    subject: string,
    receivedAt: Date,
}

interface AuthContextType {
    user: IUserType | null;
    isLoading: boolean;
    error: string | null;
    emails: IEmailType[] | null;
    email: IEmailType | null;
    login: (email: string, password: string) => Promise<void>;
    getEmails: () => Promise<void>;
    createEmail: (from: {email: string, fullName: string}, to: string, subject: string, content: string, receivedAt: Date) => Promise<void>;
    getEmail: (emailId: string) => Promise<void>;
    register: (fullName: string, email: string, password: string, confirmPassword: string, inviteCode: string, agreedToTos: boolean) => Promise<void>;
    changeDetails: (fullName: string, email: string, old: string | undefined, newPassword: string | undefined, newPasswordConfirm: string | undefined) => Promise<void>;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
    isAdmin: boolean;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<IUserType | null>(null);
    const [isAdmin, setIsAdmin] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [emails, setEmails] = useState<IEmailType[] | null>(null);
    const [email, setEmail] = useState<IEmailType | null>(null);

    const router = useRouter();

    const checkAuthStatus = async () => {
        try {
            const response = await axios.get("/api/auth/me");
            if (response.data.user) {
                setUser(response.data.user);
                setIsAdmin(response.data.isAdmin);
                void getEmails();
            }
        } catch (error) {
            console.log(error);
            redirect("/auth/login")
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void checkAuthStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const changeDetails = async (fullName: string, email: string, old: string | undefined, newPassword: string | undefined, newPasswordConfirm: string | undefined) => {
        let isError = false;
        setIsLoading(true);
        setError(null);

        try {
            await axios.patch("/api/auth/me", { fullName, email, old, newPassword, newPasswordConfirm });
            void checkAuthStatus();

        } catch (error: any) {
            const errorMessage = error.response?.data?.error || "Update failed. Please check your credentials.";
            isError = true;
            setError(errorMessage);
            toast.error("Login Failed", { description: errorMessage });
        } finally {
            setIsLoading(false);
            if(!isError)
                toast.success("Success!", {description: "Profile data has been successfully updated!"})  
        }
    }


    const getEmails = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await axios.get("/api/emails/list");
            if (response.data.emails) {
                setEmails(response.data.emails);
            }

        } catch (error) {
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    }

    const getEmail = async (emailId: string) => {
        setIsLoading(true);
        setError(null);
        setEmail(null);

        try{
            const response = await axios.get(`/api/emails/${emailId}`)
            setEmail(response.data.email)
        }catch(error: any){
            const errorMessage = error.response?.data?.error || "Update failed. Please check your credentials.";
            setError(errorMessage);
            toast.error("Fetching Email Failed", { description: errorMessage });
        }finally{
            setIsLoading(false);
        }
    }

    const createEmail = async (from: {email: string, fullName: string}, to: string, subject: string, content: string, receivedAt: Date): Promise<void> => {
        try{
            await axios.post("/api/emails/send", {from, to, subject, content, receivedAt})
        }catch(error: any){
            const errorMessage = error.response?.data?.error || "Failed to send an email";
            toast.error("Error", errorMessage);
        }
    }

    // Login function
    const login = async (email: string, password: string) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await axios.post("/api/auth/login", { email, password });
            setUser(response.data.user);
            setIsAdmin(response.data.isAdmin);
            router.push("/inbox");
        } catch (error: any) {
            const errorMessage = error.response?.data?.error || "Login failed. Please check your credentials.";
            setError(errorMessage);
            toast.error("Login Failed", { description: errorMessage });
        } finally {
            setIsLoading(false);
        }
    };

    // Register function
    const register = async (fullName: string, email: string, password: string, confirmPassword: string, inviteCode: string, agreedToTos: boolean) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await axios.post("/api/auth/register", {
                fullName,
                email,
                password,
                confirmPassword,
                inviteCode,
                agreedToTos,
            });
            setUser(response.data.user);
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || "Registration failed. Please try again.";
            setError(errorMessage);
            toast.error("Registration Failed", { description: errorMessage });
        } finally {
            router.push("/inbox?type=received&from=company");
            setIsLoading(false);
        }
    };

    // Logout function
    const logout = async () => {
        setIsLoading(true);
        try {
            await axios.post("/api/auth/logout");
            setUser(null);
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || "Logout failed. Please try again.";
            setError(errorMessage);
            toast.error("Logout Failed", { description: errorMessage });
        } finally {
            setIsLoading(false);
        }

        redirect("/auth/login")
    };

    const value = {
        user,
        isLoading,
        emails,
        email,
        error,
        login,
        register,
        logout,
        changeDetails,
        getEmails,
        getEmail,
        createEmail,
        isAdmin,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            <Toaster />
            {children}
        </AuthContext.Provider>);
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}