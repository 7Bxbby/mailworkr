"use client"

import * as React from "react"
import {
  Bell, ChevronDown, ChevronRight,
  ChevronsUpDown,
  LogOut, Mail,
  Monitor,
  Moon,
  Pencil, Send,
  Settings,
  Sun,
  SwatchBook,
  User,
  WandSparkles
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/lib/contexts/auth-context"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Avatar, AvatarFallback } from "../ui/avatar"
import Link from "next/link"
import { useTheme } from "next-themes"
import {useState} from "react";
import { AnimatePresence, motion } from "framer-motion"
import CreateEmailDialog from "@/components/ui/create-email-dialog";
import {Button} from "@/components/ui/button";
import {useRouter} from "next/navigation";

export function AppSidebar() {
  const { isMobile } = useSidebar()

  const { user, isAdmin, logout, createEmail, emails } = useAuth();

  const companyDomain = "@mailworker.online";

  const receivedCompany = emails?.slice()
      ?.filter((mail) => mail.from.email.endsWith(companyDomain) && mail.from.email !== user?.email);
  console.log('received company', receivedCompany);

  const sentCompany = emails?.slice()
      ?.filter((mail) => mail.to.endsWith(companyDomain) && mail.to !== user?.email);

  const sentExternal = emails?.slice()
      ?.filter((mail) => !mail.to.endsWith(companyDomain));

  const receivedExternal = emails?.slice()
      ?.filter((mail) => !mail.from.email.endsWith(companyDomain));

  const router = useRouter();

  const goToView = (type: "received" | "sent", from: "company" | "external") => {
    const params = new URLSearchParams();
    params.set("type", type);
    params.set("from", from);
    router.push(`/inbox?${params.toString()}`);
  };

  const { setTheme } = useTheme();

  return (
    <Sidebar>
      <Sidebar collapsible="icon" className="hidden border-none">
        <SidebarHeader className="gap-3.5 p-4">
          <p className="text-center text-2xl p-4 select-none"><span className="bg-radial from-rose-500 to-rose-800  bg-clip-text text-transparent">Mailworker</span> mailbox</p>
        </SidebarHeader>
        <SidebarContent className="pl-2">
          <SidebarGroup className="px-0">
            <SidebarGroupContent className="flex flex-col gap-4">
              {/* Compose button */}
              <div className="px-4 py-2">
                <CreateEmailDialog
                    header={"Create Email"}
                    description={"Send email"}
                    from={!user ? undefined : { email: user.email, fullName: user.fullName }}
                    receivedAt={false}
                    createEmailAction={createEmail}
                >
                  <Button className="w-full rounded-lg bg-white text-black font-medium py-2 flex items-center justify-center gap-2 shadow">
                    <Pencil className="w-4 h-4" />
                    Compose
                  </Button>
                </CreateEmailDialog>
              </div>

              {/* Company section */}
              {(() => {
                const [openCompany, setOpenCompany] = useState(true)
                return (
                    <div>
                      <button
                          onClick={() => setOpenCompany(!openCompany)}
                          className="w-full px-4 py-2 flex items-center justify-between text-xs text-muted-foreground uppercase tracking-wider hover:bg-sidebar-accent rounded-md"
                      >
          <span className="flex items-center gap-2">
            {openCompany ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            Company
          </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {openCompany && (
                            <motion.div
                                key="company-section"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="overflow-hidden"
                            >
                              <div className="space-y-1 mt-1 px-4 py-2">
                                <button
                                    onClick={() => goToView("received", "company")}
                                    className="flex w-full justify-between items-center hover:bg-sidebar-accent rounded-md px-2 py-1"
                                >
                                  <span className="flex items-center gap-2"><Mail />Inbox</span>
                                  <span className="text-xs text-muted-foreground">{receivedCompany?.length}</span>
                                </button>
                                <button
                                    onClick={() => goToView("sent", "company")}
                                    className="flex w-full justify-between items-center hover:bg-sidebar-accent rounded-md px-2 py-1"
                                >
                                  <span className="flex items-center gap-2"><Send />Sent</span>
                                  <span className="text-xs text-muted-foreground">{sentCompany?.length}</span>
                                </button>
                              </div>
                            </motion.div>
                        )}
                      </AnimatePresence>

                    </div>
                )
              })()}

              {/* Outside company section */}
              {(() => {
                const [openExternal, setOpenExternal] = useState(true)
                return (
                    <div>
                      <button
                          onClick={() => setOpenExternal(!openExternal)}
                          className="w-full px-4 py-2 flex items-center justify-between text-xs text-muted-foreground uppercase tracking-wider hover:bg-sidebar-accent rounded-md"
                      >
          <span className="flex items-center gap-2">
            {openExternal ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            Outside company
          </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {openExternal && (
                            <motion.div
                                key="company-section"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="overflow-hidden"
                            >
                              <div className="space-y-1 mt-1 px-4 py-2">
                                <button
                                    onClick={() => goToView("received", "external")}
                                    className="flex w-full justify-between items-center hover:bg-sidebar-accent rounded-md px-2 py-1"
                                >
                                  <span className="flex items-center gap-2"><Mail />Inbox</span>
                                  <span className="text-xs text-muted-foreground">{receivedExternal?.length}</span>
                                </button>
                                <button
                                    onClick={() => goToView("sent", "external")}
                                    className="flex w-full justify-between items-center hover:bg-sidebar-accent rounded-md px-2 py-1"
                                >
                                  <span className="flex items-center gap-2"><Send />Sent</span>
                                  <span className="text-xs text-muted-foreground">{sentExternal?.length}</span>
                                </button>
                              </div>
                            </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                )
              })()}
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"

              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarFallback className="rounded-lg">{user?.fullName.split(" ").map((e) => (e.toUpperCase()[0]))}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{user?.fullName}</span>
                  <span className="truncate text-xs">{user?.email}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">{user?.fullName.split(" ").map((e) => (e.toUpperCase()[0]))}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{user?.fullName}</span>
                    <span className="truncate text-xs">{user?.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {isAdmin && (
                <>
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link href={"/admin"} className="flex items-center gap-2">
                        <WandSparkles />
                        Admin panel
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                  <Link href={"/account"} className="flex items-center gap-2">
                    <User />
                    Account
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Bell />
                  Notifications
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenu>
                <DropdownMenuTrigger className="w-full">
                  <DropdownMenuItem>
                  <SwatchBook />
                    Theme
                  </DropdownMenuItem>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => {setTheme("system")}}><Monitor/>System</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {setTheme("light")}}><Sun/>Light</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {setTheme("dark")}}><Moon/>Dark</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={logout}>
                <LogOut />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
    </Sidebar>
  )
}
