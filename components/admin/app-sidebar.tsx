"use client";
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
import { useAuth } from "@/lib/contexts/auth-context";
import {
	Activity,
	Bell,
	ChevronsUpDown,
	Inbox,
	KeyRound,
	LayoutDashboard,
	LogOut,
	Mail,
	Monitor,
	Moon,
	Settings,
	Sun,
	SwatchBook,
	User
} from "lucide-react"
import Link from "next/link"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { useTheme } from "next-themes";

export function AppSidebar() {
	const { user, logout } = useAuth();

	const { isMobile } = useSidebar()

	const {setTheme} = useTheme();

	return (
		<Sidebar className="border-none" >
			<SidebarHeader >
				<p className="text-center text-xl p-4 select-none"><span className="bg-radial from-rose-500 to-rose-800  bg-clip-text text-transparent">Mailworker</span> admin</p>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup >
					<SidebarGroupLabel>Routes</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton asChild>
									<Link href={"/admin/"}><LayoutDashboard /> Dashboard</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href={"/admin/users"}><User /> Users</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href={"/admin/emails"}><Mail /> Emails</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href={"/admin/invites"}><KeyRound /> Invites</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
				<SidebarGroup >
					<SidebarGroupLabel>Stats</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton asChild>
									<Link href={"/admin/users"}><Activity /> Activity</Link>
								</SidebarMenuButton>
								<SidebarMenuButton asChild>
									<Link href={"/admin/emails"}><Inbox /> Emails Sent/Received</Link>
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
						<DropdownMenuItem asChild>
							<Link href={"/inbox"} className="flex items-center gap-2">
								<Inbox />
								Inbox
							</Link>
						</DropdownMenuItem>
						<DropdownMenuSeparator />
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
								<DropdownMenuItem onClick={() => { setTheme("system") }}><Monitor />System</DropdownMenuItem>
								<DropdownMenuItem onClick={() => { setTheme("light") }}><Sun />Light</DropdownMenuItem>
								<DropdownMenuItem onClick={() => { setTheme("dark") }}><Moon />Dark</DropdownMenuItem>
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
	)
}
