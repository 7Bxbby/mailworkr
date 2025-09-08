"use client"

import { Button } from "@/components/ui/button";
import {Pencil} from "lucide-react";
import { useAdmin } from "@/lib/contexts/admin-context";
import CreateEmailDialog from "@/components/ui/create-email-dialog";
import * as React from "react";


export default function AdminEmailRoute() {

    const {createEmail} = useAdmin();


    return (
        <CreateEmailDialog header={'Create test email'} description={'create email to test the email system'} receivedAt={true} createEmailAction={createEmail}>
            <Button className="w-full rounded-lg bg-white text-black font-medium py-2 flex items-center justify-center gap-2 shadow">
                <Pencil className="w-4 h-4" />
                Create Email
            </Button>
        </CreateEmailDialog>
    )
}