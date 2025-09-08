import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAdmin } from "@/lib/contexts/admin-context";
import { ColumnDef } from "@tanstack/react-table";
import {Copy, MoreHorizontal, Search, Trash} from "lucide-react";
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


export interface InviteData {
  _id: string;
  inviteCode: string;
  creator: string;
  uses: number;
  maxUses: number,
  usedBy: string[],
}

export const inviteColumn: ColumnDef<InviteData>[] = [
  {
    accessorKey: "inviteCode",
    header: "Invite Code",
  },
  {
    accessorKey: "creator",
    header: "Creator",
    cell: ({ row }) => {
      const {users} = useAdmin();
      const user = users.find((u) => u._id === row.original.creator);
      return <div>{user?.email ?? "Unknown Creator"}</div>;
    }
  },
  {
    accessorKey: "usedBy",
    header: "Used by",
    cell: ({ row }) => {
      const {users} = useAdmin();
      return <div className="flex gap-2 items-center">
        {row.original.usedBy.length} {row.original.usedBy.length>1 || row.original.usedBy.length == 0? "Users":"User"}
        <Dialog>
          <DialogTrigger asChild>
            <Search className="h-4 w-4 cursor-pointer"/>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>InviteCode Users</DialogTitle>
              <DialogDescription>Users associated with <span className={"text-primary cursor-pointer"}>this</span> invite code</DialogDescription>
            </DialogHeader>
            <div className={"overflow-y-auto max-h-[500px] gap-2"}>
              {row.original.usedBy.map((userId, index) => {
                const user = users.find((u) => u._id === userId);
                return <div key={index} className={"my-1"}>{user?.email ?? userId}</div>;
              })}
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button className={"cursor-pointer"}>Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    }
  },
  {
    accessorKey: "uses",
    header: "Uses",
    cell: ({ row }) => {
      return <p>{row.original.uses}/{row.original.maxUses}</p>
    }
  },
  {
    id: "actions",
    header: "Action",
    cell: ({ row }) => {
      const inviteCode = row.original

      const {disableInviteCode} = useAdmin();

      return (
        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(inviteCode.inviteCode)}
              >
                <Copy /> Copy invite code
              </DropdownMenuItem>
              {row.original.uses < row.original.maxUses && (<>
                <DropdownMenuSeparator />
                <AlertDialogTrigger className="w-full">
                  <DropdownMenuItem variant="destructive">
                    <Trash />Disable the code
                  </DropdownMenuItem>
                </AlertDialogTrigger>
              </>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                Disabling the code is permament and cannot be undone. Please make sure twice before commiting to it!
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60" onClick={() => {disableInviteCode(inviteCode.inviteCode)}}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog >
      )
    },
  },
]