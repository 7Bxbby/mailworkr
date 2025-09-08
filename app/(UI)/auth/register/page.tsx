"use client";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { redirect } from "next/navigation";
import { useAuth } from "@/lib/contexts/auth-context";
import Image from "next/image";
import login_page_picture from "@/public/login_page_picture.png";


const formSchema = z.object({
    fullname: z.string().min(5).max(40),
    email: z.string().email(),
    password: z.string().min(8).max(32),
    confirmPassword: z.string().min(8).max(32),
    inviteCode: z.string().min(36).max(36).uuid(),
    agreedToTOS: z.boolean()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Provided passwords do not match!",
    path: ['confirmPassword'],
  }).refine((data) => data.agreedToTOS === true, {
    message: "You need to agree to the Terms of Service!",
    path: ['agreedToTOS']
  })

export default function RegisterPage() {

    const {register, isLoading, isAuthenticated} = useAuth();

    useEffect(() => {
        if(isAuthenticated){
            return redirect("/inbox")
        }
    }, [isAuthenticated])


    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            fullname: "",
            email: "",
            password: "",
            confirmPassword: "",
            inviteCode: "",
            agreedToTOS: false
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        await register(values.fullname, values.email, values.password, values.confirmPassword, values.inviteCode, values.agreedToTOS);        
    }


    return (
        <div className="min-h-screen w-full flex justify-center items-center dark:bg-black">
            <div className="w-1/3 hidden lg:flex h-screen items-center justify-center flex-col px-4">
                <h1 className="text-4xl text-center font-bold dark:text-white mb-6"><span>Register <span className={"text-rose-500"}>to</span> Mail<span className={"text-rose-500"}>Worker</span></span></h1>
                <Image
                    src={login_page_picture}
                    alt="Login illustration"
                    className="object-fill w-1/2"
                />
                <p className="text-neutral-400 text-center mt-6 max-w-md">
                    Streamline your email campaigns and stay on top of your inbox like never before.
                </p>
            </div>
            <div className="w-full lg:w-1/3 flex justify-center items-center 2xl:border-l-2">
                <div className="relative">
                    {isLoading && (
                        <Card className="absolute inset-0 dark:bg-black opacity-45 flex justify-center items-center ">
                            <CardContent>
                                <LoaderCircle className="animate-spin" size={48}/>
                            </CardContent>
                        </Card>
                    )}
                    <Card className="bg-linear-to-br dark:from-black dark:to-neutral-900 select-none w-96">
                        <CardHeader className="text-center">
                            <p className="text-lg">Welcome to <span className="text-rose-500">MailWorker</span></p>
                            <p className="">Create your new account!</p>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <FormField
                                        control={form.control}
                                        name="fullname"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="John Doe" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="example@abc.xyz" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Password</FormLabel>
                                                <FormControl>
                                                    <Input type="password" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirm Password</FormLabel>
                                                <FormControl>
                                                    <Input type="password" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="inviteCode"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Invite Code</FormLabel>
                                                <FormControl>
                                                    <Input type="password" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="agreedToTOS"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Label>
                                                        <Checkbox checked={field.value} onCheckedChange={field.onChange} name={field.name} ref={field.ref} onBlur={field.onBlur}/>
                                                        <p>I agree to the <Link href="/documents/terms-of-service" className="cursor-pointer text-rose-500">Terms Of Service</Link>.</p>
                                                    </Label>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button type="submit" className="w-full" variant={"secondary"}>Register</Button>
                                </form>
                            </Form>
                        </CardContent>
                        <CardFooter className="text-center flex items-center justify-center text-sm gap-2">
                            <Link href={"/auth/login"} className="text-rose-500 duration-150 hover:text-rose-400">Login now!</Link>
                            <Link href="/documents/terms-of-service" className="text-rose-500 duration-150 hover:text-rose-400">Terms of Service</Link>
                            <Link href="/documents/privacy-policy" className="text-rose-500 duration-150 hover:text-rose-400">Privacy Policy</Link>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}