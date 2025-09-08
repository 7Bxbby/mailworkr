"use client"
import { useAuth } from "@/lib/contexts/auth-context";
import { LoaderCircle } from "lucide-react";
import { redirect } from "next/navigation";

export default function Home() {

  const {isLoading, isAuthenticated} = useAuth();
  
  if(isLoading){
    return(
      <div className="min-h-screen w-full flex items-center justify-center">
        <LoaderCircle size={48} className="animate-spin"/>
      </div>
    )
  }

  if(isAuthenticated){
    redirect("/inbox")
  }

  redirect("/auth/login")

}
