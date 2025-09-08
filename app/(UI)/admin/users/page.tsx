"use client"
import { userColumns } from "@/components/admin/tables/user/columns";
import { UsersTable } from "@/components/admin/tables/data-table";
import { useAdmin } from "@/lib/contexts/admin-context";
import {Plus, Search} from "lucide-react";
import {useState} from "react";
import {Button} from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {Switch} from "@/components/ui/switch";

export default function AdminUsersRoute(){

    const [search, setSearch] = useState("");
    const {users, createUser} = useAdmin();

    const filteredUsers = users.filter((user) => {
        const searchLower = search.toLowerCase();
        return (
            user.fullName.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower)
        );
    });
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isAdmin, setIsAdmin] = useState(false);
    const [forcePasswordChange, setForcePasswordChange] = useState(false);

    return(
        <div className="flex-1 w-full">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-semibold">Users</h1>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="secondary" className="cursor-pointer">
                            <Plus /> Add User
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Add New User</DialogTitle>
                            <DialogDescription>Create an account with desired settings</DialogDescription>
                        </DialogHeader>

                        <div className="flex flex-col gap-8 py-2">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="fullName">Full Name</Label>
                                <Input id="fullName" placeholder={"John Doe"} value={fullName} onChange={(e) => setFullName(e.target.value)} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" placeholder={"John@example.com"} value={email} onChange={(e) => setEmail(e.target.value)} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" type="password" placeholder={"XYZasd312@"} value={password} onChange={(e) => setPassword(e.target.value)} />
                            </div>

                            <div className="flex items-center mt-4 space-x-2">
                                <Switch className={"cursor-pointer"} id="isAdmin" checked={isAdmin} onCheckedChange={(v) => setIsAdmin(v)}></Switch>
                                <Label htmlFor="isAdmin">Grant Admin Privileges</Label>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Switch className={"cursor-pointer"} id="forcePasswordChange" checked={forcePasswordChange} onCheckedChange={(v) => setForcePasswordChange(v)}></Switch>
                                <Label htmlFor="forcePasswordChange">Force password change</Label>
                            </div>
                        </div>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button className={"cursor-pointer"} onClick={()=>{
                                    void createUser(fullName,email,password,isAdmin)}}>Create User</Button>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
            <div className="flex items-center gap-2 border rounded-md px-3 py-1.5 my-4 text-sm bg-background w-full focus-within:ring-2 focus-within:ring-ring">
                <Search className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer hover:scale-125 transition-all" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                    }}
                    placeholder="Search by name or email"
                    className="bg-transparent flex-1 outline-none"
                />
            </div>
            <UsersTable columns={userColumns} data={filteredUsers}></UsersTable>
        </div>
    )
}