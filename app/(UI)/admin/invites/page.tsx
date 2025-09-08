"use client"
import { UsersTable } from "@/components/admin/tables/data-table";
import { useAdmin } from "@/lib/contexts/admin-context";
import { inviteColumn } from "@/components/admin/tables/invites/columns";
import { Button } from "@/components/ui/button";

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function AdminInvitesRoute() {

    const { inviteCodes, createInviteCode } = useAdmin();

    const [inviteCodeCount, setInviteCodeCount] = useState<number>(1);
    const [inviteCodeUses, setInviteCodeUses] = useState<number>(1);



    return (
        <div className="flex-1 w-full">
            <Dialog>
                <DialogTrigger asChild>
                <Button variant={"secondary"} className="my-2">New Invite</Button>

                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Generate invite</DialogTitle>
                        <DialogDescription>
                            Generate invite codes
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="count" className="text-right">
                                Count
                            </Label>
                            <Input id="count"  value={inviteCodeCount} onChange={(e) => {setInviteCodeCount(+e.target.value)}} className="col-span-3" type="number" min={1} max={999} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="usecount" className="text-right">
                                Uses
                            </Label>
                            <Input id="usecount" value={inviteCodeUses} onChange={(e) => {setInviteCodeUses(+e.target.value)}} className="col-span-3" type="number" min={1} max={999} />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="submit" onClick={() => {void createInviteCode(inviteCodeCount, inviteCodeUses);}}>Generate</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <UsersTable columns={inviteColumn} data={inviteCodes}></UsersTable>
        </div>
    )
}