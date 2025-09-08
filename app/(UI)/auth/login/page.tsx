"use client";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { redirect } from "next/navigation";
import { useAuth } from "@/lib/contexts/auth-context";
import login_page_picture from "@/public/login_page_picture.png"
import Image from "next/image";


const formSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(32)
})

export default function LoginPage() {

    const {login, isLoading, isAuthenticated} = useAuth();


    useEffect(() => {
        if(isAuthenticated){
            return redirect("/inbox")
        }
    }, [isAuthenticated])

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: ""
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        await login(values.email, values.password)
    }


    return (
        <div className="min-h-screen w-full flex justify-center items-center dark:bg-black">
            <div className="w-1/3 hidden lg:flex h-screen items-center justify-center flex-col px-4">
                <h1 className="text-4xl text-center font-bold dark:text-white mb-6"><span>Login <span className={"text-rose-500"}>to</span> Mail<span className={"text-rose-500"}>Worker</span></span></h1>
                <Image
                    src={login_page_picture}
                    alt="Login illustration"
                    className="object-fill w-1/2"
                />
                <p className="text-neutral-400 text-center mt-6 max-w-md">
                    Streamline your email campaigns and stay on top of your inbox like never before.
                </p>
            </div>
            <div className="w-full lg:w-1/3 h-fit flex justify-center items-center 2xl:border-l-2">
                <div className="relative">
                    {isLoading && (
                        <Card className="absolute inset-0 dark:bg-black opacity-45 flex justify-center items-center">
                            <CardContent>
                                <LoaderCircle className="animate-spin" size={48} />
                            </CardContent>
                        </Card>
                    )}

                    <Card className="bg-gradient-to-br dark:from-black dark:to-neutral-900 select-none w-96">
                        <CardHeader className="text-center">
                            <p className="text-lg">
                                Welcome to <span className="text-rose-500">MailWorker</span>
                            </p>
                            <p>Log into your account!</p>
                        </CardHeader>

                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
                                    <Button type="submit" className="w-full" variant="secondary">
                                        Login
                                    </Button>
                                </form>
                            </Form>
                        </CardContent>

                        <CardFooter className="text-center flex flex-col gap-1 text-sm">
                            <Link href="/auth/register" className="text-rose-500 hover:text-rose-400 duration-150">
                                Register now!
                            </Link>
                            <Link href="/documents/terms-of-service" className="text-rose-500 hover:text-rose-400 duration-150">
                                Terms of Service
                            </Link>
                            <Link href="/documents/privacy-policy" className="text-rose-500 hover:text-rose-400 duration-150">
                                Privacy Policy
                            </Link>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}