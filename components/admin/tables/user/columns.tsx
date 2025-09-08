"use client";

import { ColumnDef } from "@tanstack/react-table";

import { Copy, Gavel, KeyRound, MoreHorizontal, RectangleEllipsis, Snowflake, Trash } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useAdmin } from "@/lib/contexts/admin-context";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/contexts/auth-context";
import { format } from "date-fns"
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";


export interface UserData {
  _id: string;
  fullName: string;
  email: string;
  createdAt: string;
  isAdmin?: boolean;
}


export const userColumns: ColumnDef<UserData>[] = [
  {
    accessorKey: "fullName",
    header: "Full Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      return <p>{format(row.getValue("createdAt"), "dd/M/yyyy hh:mm:ss")}</p>
    }
  },
  {
    accessorKey: "isAdmin",
    header: "Admin",
    cell: ({ row }) => {
      return <Switch checked={row.getValue("isAdmin")}></Switch>
    }
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const originalUser = row.original

      const { user } = useAuth();

      const { deleteUser, updateUserRole } = useAdmin();

      const [userAdmin, setUserAdmin] = useState<boolean>(originalUser.isAdmin ? true : false);

      const [passwordDialog, setPasswordDialog] = useState<boolean>(false);
      const [rolesDialog, setRolesDialog] = useState<boolean>(false);
      const [suspendDialog, setSuspendDialog] = useState<boolean>(false);
      const [suspendReason, setSuspendReason] = useState<string>("");

      const [freezeDialog, setFreezeDialog] = useState<boolean>(false);
      const [deleteDialog, setDeleteDialog] = useState<boolean>(false);

      return (
        <>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {navigator.clipboard.writeText(originalUser._id); toast.success("Success!", {description: "Successfully copied to the clipboard!"})}}
              >
                <Copy /> Copy user ID
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setPasswordDialog(true) }}>
                <RectangleEllipsis /> Force password reset
              </DropdownMenuItem>


              {user?.id != originalUser._id && (
                <>
                  <DropdownMenuItem onClick={() => { setRolesDialog(true) }}>
                    <KeyRound /> Manage role
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Danger zone</DropdownMenuLabel>

                  <DropdownMenuItem variant="destructive" onClick={() => { setSuspendDialog(true) }}>
                    <Gavel />Suspend user
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => { setFreezeDialog(true) }}>
                    <Snowflake />Freeze user
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => { setDeleteDialog(true) }}>
                    <Trash />Delete user
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialog open={passwordDialog} onOpenChange={setPasswordDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="flex flex-col gap-2">
                  The user will be prompted to change thier password when they login or visit the site while logged in.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60">Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog >
          <AlertDialog open={rolesDialog} onOpenChange={setRolesDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Role manager</AlertDialogTitle>
                <AlertDialogDescription className="flex flex-col gap-2 justify-center">
                  Change this user roles
                  <Label className="text-white text-lg"><Switch checked={userAdmin} onCheckedChange={() => {setUserAdmin(!userAdmin)}}></Switch>Is admin?</Label>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60" onClick={() => { updateUserRole(originalUser._id, userAdmin) }}>Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog >

          <AlertDialog open={suspendDialog} onOpenChange={setSuspendDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="flex flex-col gap-2">
                  Suspending a user can be reversed but disables the user account untill further notice.
                  <Label htmlFor="reasonInput">
                    Reason (optional)
                  </Label>
                  <Input id="reasonInput" placeholder="User was abusing the temp mail feature..." value={suspendReason} onChange={(e) => { setSuspendReason(e.target.value) }} />
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60">Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog >
          <AlertDialog open={freezeDialog} onOpenChange={setFreezeDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  Freezing the user looks like the account never existed but keeps the data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60">Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  Deleting a user is permament and can&apos;t be undone. Please reconsider if you really want to remove this user from the app.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60" onClick={() => { deleteUser(originalUser._id) }}>Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )
    },
  },
]