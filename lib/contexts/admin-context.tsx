"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import { useAuth } from "@/lib/contexts/auth-context";
import { toast } from "sonner";

// Types
export interface UserData {
  _id: string;
  fullName: string;
  email: string;
  createdAt: string;
  isAdmin?: boolean;
  status?: string;
  frozen?: boolean;
  suspended?: boolean;
}

export interface EmailData {
  _id: string;
  from: {
    email: string,
    fullName: string
  };
  to: string;
  receivedAt: Date;
  createdAt: Date;
  updatedAt: Date
}

export interface InviteCode {
  _id: string;
  inviteCode: string;
  creator: string;
  uses: number;
  maxUses: number;
  usedBy: string[];
  createdAt: string;
}

interface AdminContextType {
  // Users
  users: UserData[];
  createUser: (fullName: string, email: string, password: string, isAdmin: boolean) => Promise<void>;
  isLoadingUsers: boolean;
  fetchUsers: () => Promise<void>;
  deleteUser: (userId: string) => Promise<boolean>;
  updateUserRole: (userId: string, isAdmin: boolean) => Promise<boolean>;
  
  // Invite Codes
  inviteCodes: InviteCode[];
  isLoadingInviteCodes: boolean;
  fetchInviteCodes: () => Promise<void>;
  createInviteCode: (inviteCount: number, inviteUses: number) => Promise<InviteCode | null>;
  disableInviteCode: (codeId: string) => Promise<boolean>;
  
  // Emails
  createEmail: (from: {email: string, fullName: string}, to: string, subject: string, content: string, receivedAt: Date) => Promise<void>;
  emailsCount: number;
  isEmailsLoading: boolean;
  emails: EmailData[];
  getEmails: () => Promise<void>;
}

// Create context
const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Provider component
export function AdminProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  
  const [users, setUsers] = useState<UserData[]>([]);
  const [emailsCount, setEmailsCount] = useState<number>(0);
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(false);
  
  const [inviteCodes, setInviteCodes] = useState<InviteCode[]>([]);
  const [isLoadingInviteCodes, setIsLoadingInviteCodes] = useState<boolean>(false);

  const [emails, setEmails] = useState<EmailData[]>([]);
  const [isEmailsLoading, setIsEmailsLoading] = useState<boolean>(false);
  

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      void fetchUsers();
      void fetchInviteCodes();
      void getEmails();
      void getEmailsCount();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);
  
  const fetchUsers = async () => {
    if (!isAuthenticated) return;
    
    setIsLoadingUsers(true);
    try {
      const response = await axios.get("/api/admin/users");
      setUsers(response.data.users);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to fetch users";
      toast.error("Error", errorMessage);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const deleteUser = async (userId: string): Promise<boolean> => {
    if (!isAuthenticated) return false;

    if(userId === user?.id) return false;
    
    try {
      await axios.delete(`/api/admin/users/`, {data: {id: userId}});
      setUsers(users.filter(user => user._id !== userId));
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to delete user";
      toast.error("Error", errorMessage);
      return false;
    }
  };

  const createUser = async (fullName: string, email: string, password: string, isAdmin: boolean): Promise<void> => {
    if (!isAuthenticated) return;

    try {
      await axios.post("/api/admin/users", {fullName, email, password, isAdmin});
      void fetchUsers();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to create user";
      toast.error("Error", errorMessage);
    }
  }

  const updateUserRole = async (userId: string, isAdmin: boolean): Promise<boolean> => {
    if (!isAuthenticated) return false;
    
    try {
      await axios.patch(`/api/admin/users/${userId}/role`, { isAdmin });
      setUsers(users.map(user => 
        user._id === userId ? { ...user, isAdmin } : user
      ));
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to update user role";
      toast.error("Error", errorMessage);
      return false;
    }
  };

  //
  // Invite Code
  //
  const fetchInviteCodes = async () => {
    if (!isAuthenticated) return;
    
    setIsLoadingInviteCodes(true);
    try {
      const response = await axios.get("/api/admin/codes");
      setInviteCodes(response.data.codes);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to fetch invite codes";
      toast.error("Error", errorMessage);
    } finally {
      setIsLoadingInviteCodes(false);
    }
  };

  const createInviteCode = async (inviteCount: number, inviteUses: number): Promise<InviteCode | null> => {
    if (!isAuthenticated) return null;
    
    try {
      const response = await axios.post("/api/admin/codes", {inviteCount, inviteUses});
      const newCode = response.data.inviteCodes;
      setInviteCodes([...inviteCodes, ...newCode]);
      return newCode;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to create invite code";
      toast.error("Error", errorMessage);
      return null;
    }
  };

  const disableInviteCode = async (codeId: string): Promise<boolean> => {
    if (!isAuthenticated) return false;
    
    try {
      await axios.delete(`/api/admin/codes`, {data: {id: codeId}});

      setInviteCodes(inviteCodes.map(invite => invite.inviteCode === codeId ? {...invite, uses: invite.maxUses} : invite))
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to disable invite code";
      toast.error("Error", errorMessage);
      return false;
    }
  };

  //
  // Emails
  //

  const createEmail = async (from: {email: string, fullName: string}, to: string, subject: string, content: string, receivedAt: Date): Promise<void> => {
    if(!isAuthenticated) return;

    try{
      await axios.post("/api/admin/emails", {from, to, subject, content, receivedAt})
    }catch(error: any){
      const errorMessage = error.response?.data?.error || "Failed to send an email";
      toast.error("Error", errorMessage);
    }
  }

  const getEmailsCount = async () => {
    if (!isAuthenticated) return 0;

    try {
      const response = await axios.get("/api/admin/emails");
      setEmailsCount(response.data.count || 0);

    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to fetch email count";
      toast.error("Error", errorMessage);
      return 0;
    }
  };
  
  const getEmails = async() => {
    if (!isAuthenticated) return;

    setIsEmailsLoading(true)
    setEmails([])

    try {
      const response = await axios.get("/api/admin/emails/list");
      if(response.data.emails){
        setEmails(response.data.emails);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to fetch email count";
      toast.error("Error", errorMessage);
      return;
    }finally{
      setIsEmailsLoading(false);
    }
  }

  const value = {
    // Users
    users,
    isLoadingUsers,
    fetchUsers,
    deleteUser,
    createUser,
    updateUserRole,
    
    // Invite Codes
    inviteCodes,
    isLoadingInviteCodes,
    fetchInviteCodes,
    createInviteCode,
    disableInviteCode,

    // emails
    createEmail,
    emailsCount,
    isEmailsLoading,
    emails,
    getEmails
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}