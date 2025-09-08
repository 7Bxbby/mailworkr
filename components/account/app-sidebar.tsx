"use client"

import * as React from "react"
import { Bell, ChevronsUpDown, Inbox, LogOut, Monitor, Moon, RectangleEllipsis, Settings, Sun, SwatchBook, TriangleAlert, User, WandSparkles } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/lib/contexts/auth-context"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Avatar, AvatarFallback } from "../ui/avatar"
import Link from "next/link"
import { useTheme } from "next-themes"

export function AppSidebar() {
  const { isMobile } = useSidebar()

  const { user, isAdmin, logout} = useAuth();

  const {setTheme} = useTheme();

  return (
    <Sidebar>
      <Sidebar collapsible="icon" className="hidden border-none">
        <SidebarHeader className="gap-3.5 p-4">
          <p className="text-center text-2xl p-4 select-none"><span className="bg-radial from-rose-500 to-rose-800  bg-clip-text text-transparent">Mailworker</span> account</p>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="">
            <SidebarGroupLabel>Account settings</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link href={"/account"}><User/>Account info</Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link href={"/account/2fa"}><RectangleEllipsis/>Two-factor authentication</Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild className="text-destructive hover:bg-destructive/20 hover:text-destructive">
                            <Link href={"/account/danger"}><TriangleAlert/>Danger zone</Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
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
                  <Link href={"/inbox"} className="flex items-center gap-2">
                    <Inbox />
                    Inbox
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
