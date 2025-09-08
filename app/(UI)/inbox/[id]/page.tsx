"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/lib/contexts/auth-context";
import { format } from "date-fns";
import { Clock, LoaderCircle, Mail } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useEffect } from "react";

export default function EmailContentPage() {
    const params = useParams();
    const id = params.id as string;

    const { isLoading, getEmail, email } = useAuth();

    useEffect(() => {
        void getEmail(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    if (isLoading || !email) {
        return (
            <div className="flex-1 w-full rounded-md flex items-center justify-center">
                <LoaderCircle size={48} />
            </div>
        )
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(part => part[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    // Format the date
    const formattedDate = format(new Date(email.receivedAt), 'MMM d, yyyy h:mm a');

    return (
        <div className="flex-1 flex items-start justify-center">
            <div className="w-full mx-auto shadow-md">
                <CardHeader className="border-b">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <Avatar className="h-10 w-10 bg-primary/10">
                                <AvatarFallback className="text-primary">
                                    {getInitials(email.from.fullName)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-lg font-semibold">{email.subject}</CardTitle>
                                <CardDescription className="flex items-center mt-1">
                                    <span className="font-medium">{email.from.fullName}</span>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger className="ml-2 text-sm text-muted-foreground">
                                                &lt;{email.from.email}&gt;
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>{email.from.email}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </CardDescription>
                            </div>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                            <Clock className="mr-1 h-4 w-4" />
                            <span>{formattedDate}</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-6 pb-6">
                    <div className="prose max-w-none">
                        {email.content.split('\n').map((paragraph, index) => (
                            <p key={index} className={index > 0 ? "mt-4" : ""}>
                                {paragraph}
                            </p>
                        ))}
                    </div>
                </CardContent>
                <CardFooter className="border-t flex justify-between pt-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                        <Mail className="mr-1 h-4 w-4" />
                        <span>To: {email.to}</span>
                    </div>
                    <div className="text-xs">
                        ID: {email._id.substring(0, 8)}...
                    </div>
                </CardFooter>
            </div>
        </div>
    )
}