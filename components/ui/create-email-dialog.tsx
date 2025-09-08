"use client"

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { format } from "date-fns"

import { z } from "zod"
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import React, {useState} from "react";

const emailSchema = z.object({
    from: z.object({
        email: z.string().email(),
        fullName: z.string().min(8).max(32)
    }),
    to: z.string().email(),
    subject: z.string().min(8).max(64),
    content: z.string().min(8).max(255),
    receivedAt: z.date()
})

interface Props {
    header: string,
    description: string,
    from?: {
        email: string,
        fullName: string
    }
    receivedAt: boolean,
    children: React.ReactNode,
    createEmailAction?: (
        from: { email: string; fullName: string },
        to: string,
        subject: string,
        content: string,
        receivedAt: Date
    ) => void;
}


export default function CreateEmailDialog({header,description,from,receivedAt,children,createEmailAction}: Props) {

    const form = useForm<z.infer<typeof emailSchema>>({
        resolver: zodResolver(emailSchema),
        defaultValues: {
            from: {
                email: from?.email ?? "",
                fullName: from?.fullName ?? ""
            },
            to: "",
            subject: "",
            content: "",
            receivedAt: new Date(),
        },
    })

    const [open, setOpen] = useState(false);

    // 2. Define a submit handler.
    function onSubmit(values: z.infer<typeof emailSchema>) {
        if (createEmailAction) {
            createEmailAction(values.from, values.to, values.subject, values.content, values.receivedAt);
        }
        setOpen(false);
    }
    console.log("from?", from)
    console.log("receivedAt?", receivedAt)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{header}</DialogTitle>
                    <DialogDescription>
                        {description}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form} >
                    <form onSubmit={form.handleSubmit(onSubmit)} className={"flex flex-col gap-2 justify-center items-center"}>
                        {!from?.email && (<div className="flex flex-row gap-2 items-center justify-between w-full">
                            <FormField
                                control={form.control}
                                name="from.email"
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel>From Email</FormLabel>
                                        <FormControl>
                                            <Input placeholder="hello@example.com" {...field}></Input>
                                        </FormControl>
                                        <FormMessage className="text-xs"/>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="from.fullName"
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel>From Full Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="John Doe" {...field}></Input>
                                        </FormControl>
                                        <FormMessage className="text-xs" />
                                    </FormItem>
                                )}
                            />
                        </div>)}
                        <FormField
                            control={form.control}
                            name="to"
                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormLabel>To</FormLabel>
                                    <FormControl>
                                        <Input placeholder="john.doe@example.com" {...field}></Input>
                                    </FormControl>
                                    <FormMessage className="text-xs" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="subject"

                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormLabel>Subject</FormLabel>
                                    <FormControl>
                                        <Input placeholder="" {...field}></Input>
                                    </FormControl>
                                    <FormMessage className="text-xs" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="content"

                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormLabel>Content</FormLabel>
                                    <FormControl>
                                        <Textarea {...field}></Textarea>
                                    </FormControl>
                                    <FormMessage className="text-xs" />
                                </FormItem>
                            )}
                        />
                        {receivedAt && (
                            <FormField
                                control={form.control}
                                name="receivedAt"

                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel>Received At</FormLabel>
                                        <Popover modal>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "text-center font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                                        {field.value ? format(field.value, "yyyy/M/d hh:mm:ss") : <span>Pick a date</span>}
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0 z-40">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) =>
                                                        date > new Date() || date < new Date("1900-01-01")
                                                    }
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                        <Button type="submit">Send</Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}