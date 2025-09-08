"use client";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/contexts/auth-context";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const userEditSchema = z.object({
    fullname: z.string().min(5).max(40),
    email: z.string().email(),
    old: z.string().min(8).max(32).optional().or(z.literal("")),
    newPassword: z.string().min(8).max(32).optional().or(z.literal("")),
    newPasswordConfirm: z.string().min(8).max(32).optional().or(z.literal("")),
})

export default function AccountPage() {

    const { isLoading, user, changeDetails } = useAuth();

    const form = useForm<z.infer<typeof userEditSchema>>({
        resolver: zodResolver(userEditSchema),
        defaultValues: {
            fullname: "",
            email: "",
            old: "",
            newPassword: "",
            newPasswordConfirm: ""
        },
    })

    useEffect(() => {
        if (!isLoading && user) {
            form.reset({
                fullname: user.fullName,
                email: user.email,
                old: "",
                newPassword: "",
                newPasswordConfirm: ""
            });
        }
    }, [isLoading, user, form]);

    async function onSubmit(values: z.infer<typeof userEditSchema>) {
        await changeDetails(values.fullname, values.email, values.old, values.newPassword, values.newPasswordConfirm)
    }

    return (

        <div className="flex flex-col flex-1 w-full items-center justify-center">
            <p className="text-xl">Update your account info</p>
            <div className="w-full px-10">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full flex-1 p-4 flex-col items-center justify-center gap-2">
                    <FormField
                        control={form.control}
                        name="fullname"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="John Doe" {...field} disabled={isLoading} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Email address</FormLabel>
                                <FormControl >
                                    <Input placeholder="example@example.com" {...field} disabled={isLoading} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="old"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Old password</FormLabel>
                                <FormControl >
                                    <Input type="password" {...field} disabled={isLoading} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="newPassword"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>New password</FormLabel>
                                <FormControl >
                                    <Input type="password" {...field} disabled={isLoading} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="newPasswordConfirm"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Confirm new password</FormLabel>
                                <FormControl >
                                    <Input type="password" {...field} disabled={isLoading} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" variant={"secondary"}>Update</Button>
                </form>
            </Form>
            </div>
        </div>
    )
}