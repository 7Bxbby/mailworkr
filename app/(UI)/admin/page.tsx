'use client'

import {
    Mail,
    Users,
    Link, ArrowUpRight, Server, CircleX, CheckCheck, Plus, Calendar, Send, Inbox, LayoutDashboard, TriangleAlert,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
    ResponsiveContainer,
    XAxis,
    YAxis,
    Tooltip, AreaChart, Area,
} from 'recharts'
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/lib/contexts/admin-context";
import { now } from "d3-timer";
import CountUp from "@/components/ui/CountUp";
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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AnimatedTooltip } from "@/components/ui/animated-tooltip";

const metrics = [
    { value: "emails", label: "Emails", color: "#FF2056" },
    { value: "users", label: "Users", color: "#3f3f3f" },
    { value: "invites", label: "Invites", color: "#f5fbff" }
] as const;

type Metric = typeof metrics[number]["value"];

function getStatusColor(status: string) {
    switch (status) {
        case "active":
            return "bg-[#f5fbff]/20 text-[#f5fbff] border-[#f5fbff]/20";
        case "suspended":
            return "bg-amber-950/40 text-amber-500/90";
        case "frozen":
            return "bg-blue-800/30 text-blue-300";
        default:
            return "bg-muted";
    }
}

export default function AdminPage() {
    const [selectedMetrics, setSelectedMetrics] = useState<Metric[]>(["users", "emails", "invites"]);
    type TimeRange = "all" | "year" | "month" | "week";
    const [selectedRange, setSelectedRange] = useState<TimeRange>("week");
    const router = useRouter();
    const { users, inviteCodes, emails, emailsCount, createInviteCode, createUser } = useAdmin();
    const activeInviteCodes = inviteCodes.filter((invite: any) => invite.uses < invite.maxUses);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isAdmin, setIsAdmin] = useState(false);
    const [forcePasswordChange, setForcePasswordChange] = useState(false);

    const [inviteCount, setInviteCount] = useState(1);
    const [inviteUses, setInviteUses] = useState(1);

    const [chartDataSets, setChartDataSets] = useState<{
        week: ChartPoint[];
        month: ChartPoint[];
        year: ChartPoint[];
    }>({ week: [], month: [], year: [] });

    type ChartPoint = { name: string; users: number; invites: number; emails: number };
    const [chartData, setChartData] = useState<ChartPoint[]>([]);

    const [selectedUser, setSelectedUser] = useState<typeof users[number]>();
    const [selectedInviteCode, setSelectedInviteCode] = useState<typeof inviteCodes[number]>();

    function calculateTrend(current: number, previous: number): number {
        if (previous === 0) return current === 0 ? 0 : 100;
        return ((current - previous) / previous) * 100;
    }

    const [trendValues, setTrendValues] = useState<{ users: number, emails: number, invites: number }>({
        users: 0, emails: 0, invites: 0
    });

    useEffect(() => {
        if (users.length > 0) {
            setSelectedUser(users[0]);
            setSelectedInviteCode(inviteCodes[0]);
        }
    }, [users, inviteCodes]);

    useEffect(() => {
        function calculateTotal(data: ChartPoint[], key: keyof Omit<ChartPoint, "name">): number {
            return data.reduce((acc, point) => acc + (point[key] as number), 0);
        }

        if (chartDataSets.year.length > 0) {
            const current = chartDataSets.year.slice(-1)[0];
            const previous = chartDataSets.year.slice(-2)[0];

            setTrendValues({
                users: calculateTrend(
                    calculateTotal([current], "users"),
                    calculateTotal([previous], "users")
                ),
                emails: calculateTrend(
                    calculateTotal([current], "emails"),
                    calculateTotal([previous], "emails")
                ),
                invites: calculateTrend(
                    calculateTotal([current], "invites"),
                    calculateTotal([previous], "invites")
                )
            });
        }
    }, [chartDataSets.year])

    useEffect(() => {
        const now = new Date();
        const getDateKey = (value: Date) => {
            const date = new Date(value);
            if (isNaN(date.getTime())) return null;
            return date.toISOString().slice(0, 10);
        };

        const weekBuckets: Record<string, ChartPoint> = {};
        const monthBuckets: Record<string, ChartPoint> = {};
        const yearBuckets: Record<string, ChartPoint> = {};

        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            const key = getDateKey(d);
            if (key) {
                const label = key.slice(5);
                weekBuckets[key] = { name: label, users: 0, invites: 0, emails: 0 };
            }
        }

        for (let i = 30; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            const key = getDateKey(d);
            if (key) {
                const label = key.slice(5);
                monthBuckets[key] = { name: label, users: 0, invites: 0, emails: 0 };
            }
        }

        for (let i = 11; i >= 0; i--) {
            const d = new Date(now);
            d.setMonth(now.getMonth() - i);
            d.setDate(1); // to normalize month start
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
            yearBuckets[key] = { name: key, users: 0, invites: 0, emails: 0 };
        }

        users.forEach(user => {
            const date = new Date(user.createdAt);
            const dayKey = getDateKey(date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

            if (dayKey) {
                if (weekBuckets[dayKey]) weekBuckets[dayKey].users += 1;
                if (monthBuckets[dayKey]) monthBuckets[dayKey].users += 1;
                if (yearBuckets[monthKey]) yearBuckets[monthKey].users += 1;
            }
        });

        inviteCodes.forEach(code => {
            const date = new Date(code.createdAt);
            const dayKey = getDateKey(date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

            if (dayKey) {
                if (weekBuckets[dayKey]) weekBuckets[dayKey].invites += code.uses;
                if (monthBuckets[dayKey]) monthBuckets[dayKey].invites += code.uses;
                if (yearBuckets[monthKey]) yearBuckets[monthKey].invites += code.uses;
            }
        });

        emails?.forEach(email => {
            const date = new Date(email.createdAt);
            const dayKey = getDateKey(date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

            if (dayKey) {
                if (weekBuckets[dayKey]) weekBuckets[dayKey].emails += 1;
                if (monthBuckets[dayKey]) monthBuckets[dayKey].emails += 1;
                if (yearBuckets[monthKey]) yearBuckets[monthKey].emails += 1;
            }
        });

        setChartDataSets({
            week: Object.values(weekBuckets).sort((a, b) => a.name.localeCompare(b.name)),
            month: Object.values(monthBuckets).sort((a, b) => a.name.localeCompare(b.name)),
            year: Object.values(yearBuckets).sort((a, b) => a.name.localeCompare(b.name)),
        });

    }, [users, inviteCodes, emails]);

    useEffect(() => {
        if (selectedRange === "week") setChartData(chartDataSets.week);
        else if (selectedRange === "month") setChartData(chartDataSets.month);
        else if (selectedRange === "year") setChartData(chartDataSets.year);
    }, [selectedRange, chartDataSets]);


    const stats = [
        { label: 'Total Users', key: 'users', value: users.length, icon: Users },
        { label: 'Active Invites', key: 'invites', value: activeInviteCodes.length, icon: Link },
        { label: 'Emails Sent', key: 'emails', value: emailsCount, icon: Mail },
        { label: "System Health", key: 'health', value: "Healthy", icon: Server, status: "ok" }
    ]

    const toggleMetric = (metric: Metric) => {
        setSelectedMetrics(current =>
            current.includes(metric)
                ? current.filter(m => m !== metric)
                : [...current, metric]
        );
    };

    return (
        <div>
            <div className="flex sm:hidden h-screen w-full flex-col items-center text-center justify-center px-6 bg-background text-foreground">
                <div className="bg-muted rounded-full p-4 mb-6">
                    <LayoutDashboard />
                </div>
                <h2 className="text-2xl font-semibold mb-2 text-center">Mobile Dashboard Unavailable</h2>
                <p className="text-muted-foreground mt-4">
                    Sorry, the dashboard is currently not available on mobile devices.

                </p>
                <p className="text-muted-foreground mt-2">
                    Please use a desktop or tablet to access this page.
                </p>
            </div>
            <div className={"hidden sm:block p-6 space-y-6"}>
                <h1 className="text-3xl font-semibold ">Dashboard</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {stats.map((stat) => (
                        <Card key={stat.label} className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950">
                            <CardContent className="flex flex-col">
                                <div className={"flex justify-between items-center w-full"}>
                                    <span className="text-sm text-muted-foreground font-semibold">{stat.label}</span>
                                    <stat.icon className="h-8 w-8 rounded-full flex items-center justify-center bg-secondary p-2" />
                                </div>

                                <span className="text-3xl font-bold">{stat.value ?
                                    !isNaN(Number(stat.value)) ?
                                        <CountUp
                                            from={0}
                                            to={Number(stat.value)}
                                            separator=","
                                            direction="up"
                                            duration={0.5}
                                            className="count-up-text"

                                        />
                                        :
                                        stat.value
                                    :
                                    0
                                }</span>
                                {stat.label === "System Health" ?
                                    <CardDescription className="flex flex-col mt-13">
                                        <span className={cn(
                                            "inline-flex items-center mr-1",
                                            stat.status === "ok" ? "text-foreground" : "text-rose-500"
                                        )}>
                                            {stat.status === "ok" ?
                                                "Up & Running" : "Potential Errors"
                                            }
                                            <CheckCheck className={cn("h-5 w-5 ml-2", stat.status == "error" && "hidden")} />
                                            <CircleX className={cn("h-5 w-5 ml-2", stat.status == "ok" && "hidden")} />
                                        </span>
                                    </CardDescription>
                                    :
                                    <CardDescription className="flex flex-col mt-8">
                                        <span className={cn(
                                            "inline-flex mr-1",
                                            trendValues[stat.key as keyof typeof trendValues] >= 0 ? "text-foreground" : "text-rose-500"
                                        )}>
                                            {trendValues[stat.key as keyof typeof trendValues] > 0 ? "+" : ""}
                                            {trendValues[stat.key as keyof typeof trendValues].toFixed(2) ?? 0}%
                                            <ArrowUpRight className={cn("h-3 w-3 ml-0.5", trendValues[stat.key as keyof typeof trendValues] < 0 && "rotate-180")} />
                                        </span>
                                        From last month
                                    </CardDescription>
                                }

                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="flex flex-col">
                    <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 w-full">
                        <CardHeader className="flex flex-row items-center justify-between pb-4">
                            <div className="lg:mr-0 mr-4">
                                <CardTitle className={"text-2xl"}>Activity Overview</CardTitle>
                                <CardDescription className={"hidden xl:block"}>System activity over the last 12 weeks</CardDescription>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap justify-end">
                                <div className="flex items-center gap-2 pr-2 py-2">
                                    {["week", "month", "year"].map(range => (
                                        <button
                                            key={range}
                                            onClick={() => setSelectedRange(range as TimeRange)}
                                            className={cn(
                                                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all cursor-pointer",
                                                selectedRange === range
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-background text-muted-foreground hover:text-foreground"
                                            )}
                                        >
                                            {range === "week" && "Last Week"}
                                            {range === "month" && "Last Month"}
                                            {range === "year" && "Last Year"}
                                        </button>
                                    ))}
                                </div>
                                <div className={"flex gap-2 pr-2"}>
                                    {metrics.map(metric => {
                                        const active = selectedMetrics.includes(metric.value)
                                        return (
                                            <button
                                                key={metric.value}
                                                onClick={() => toggleMetric(metric.value)}
                                                className={cn(
                                                    "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all cursor-pointer",
                                                    active
                                                        ? "bg-muted text-foreground shadow-sm"
                                                        : "bg-background text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                <span
                                                    className="w-2 h-2 rounded-full"
                                                    style={{ backgroundColor: metric.color }}
                                                />
                                                {metric.label}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart
                                        data={chartData}
                                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                                    >
                                        <defs>
                                            {metrics.map(metric => (
                                                <linearGradient key={metric.value} id={`color-${metric.value}`} x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="20%" stopColor={metric.color} stopOpacity={0.5} />
                                                    <stop offset="100%" stopColor={metric.color} stopOpacity={0.1} />
                                                </linearGradient>
                                            ))}
                                        </defs>
                                        <XAxis
                                            dataKey="name"
                                            stroke="#888888"
                                            interval={selectedRange == "month" ? 3 : 0}
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis
                                            stroke="#888888"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "black",
                                                borderRadius: "10px",
                                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                                                color: "hsl(var(--foreground))",
                                            }}
                                            labelStyle={{ color: "hsl(var(--foreground))" }}
                                        />
                                        {selectedMetrics.includes("emails") && (
                                            <Area
                                                type="monotone"
                                                dataKey="emails"
                                                stroke="#FF2056"
                                                strokeWidth={2}
                                                fill="url(#color-emails)"
                                                activeDot={{ r: 6 }}
                                            />
                                        )}
                                        {selectedMetrics.includes("invites") && (
                                            <Area
                                                type="monotone"
                                                dataKey="invites"
                                                stroke="#f5fbff"
                                                strokeWidth={2}
                                                fill="url(#color-invites)"
                                                activeDot={{ r: 6 }}
                                            />
                                        )}
                                        {selectedMetrics.includes("users") && (
                                            <Area
                                                type="monotone"
                                                dataKey="users"
                                                stroke="#404040"
                                                strokeWidth={2}
                                                fill="url(#color-users)"
                                                activeDot={{ r: 6 }}
                                            />
                                        )}
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                    <div className="flex items-center gap-2 my-12 text-muted-foreground">
                        <div className="h-px flex-1 bg-muted " />
                        <Users className="text-muted-foreground text-xs font-bold" />
                        Users
                        <div className="h-px flex-1 bg-muted" />
                    </div>
                    <div className="space-y-6">
                        <div className={"grid grid-cols-1 lg:grid-cols-2 gap-4"}>
                            <Card className={"bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950"}>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className={"text-2xl"}>Recent Users</CardTitle>
                                        <CardDescription>Manage and monitor user accounts</CardDescription>
                                    </div>
                                    <div className="flex flex-wrap justify-end gap-2">
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" className="cursor-pointer">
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
                                                        <Button className={"cursor-pointer"} onClick={() => {
                                                            void createUser(fullName, email, password, isAdmin)
                                                        }}>Create User</Button>
                                                    </DialogClose>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                        <Button variant="default" className={"cursor-pointer"} onClick={() => router.push("admin/users")}>Manage Users</Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="rounded-md border px-6 py-4">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>User</TableHead>
                                                    <TableHead>Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {!users
                                                    ? Array.from({ length: 5 }).map((_, i) => <TableRow key={i} className="flex items-center gap-3 py-2 animate-pulse">
                                                        <TableCell>
                                                            <div className="flex items-center gap-3">
                                                                <div className={"bg-muted h-9 w-9 rounded-full"} />
                                                                <div className="flex flex-col gap-1">
                                                                    <div className="font-medium h-4 bg-muted w-32 rounded" />
                                                                    <div className="h-3 text-sm bg-muted w-24 rounded" />
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>)
                                                    : users.slice(0, 5).map((user) => {
                                                        return (
                                                            <TableRow key={user._id} onClick={() => setSelectedUser(user)} className={`${selectedUser == user ? "bg-muted-foreground/5" : ""} cursor-pointer`}>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-3">
                                                                        <Avatar className="h-9 w-9">
                                                                            <AvatarFallback>{user.fullName.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                                        </Avatar>
                                                                        <div>
                                                                            <div className="font-medium">{user.fullName}</div>
                                                                            <div className="text-sm text-muted-foreground">{user.email}</div>
                                                                        </div>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Badge variant="outline" className={getStatusColor(user.suspended ? "suspended" : user.frozen ? "frozen" : "active")}>
                                                                        {user.suspended ? "Suspended" : user.frozen ? "Frozen" : "Active"}
                                                                    </Badge>
                                                                </TableCell>
                                                            </TableRow>
                                                        )
                                                    })}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {selectedUser?.frozen && !selectedUser?.suspended ?
                                    <div className="bg-background border border-blue-700/30 rounded-lg p-6 flex flex-col items-center justify-center text-center relative">
                                        <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
                                            <div className="absolute inset-0 bg-background"></div>
                                            <div className="absolute inset-0 opacity-20 bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950"></div>
                                            <div className="absolute inset-0">
                                                {[...Array(10)].map((_, i) => (
                                                    <div
                                                        key={i}
                                                        className="absolute bg-blue-300/5"
                                                        style={{
                                                            top: `${Math.random() * 100}%`,
                                                            left: `${Math.random() * 100}%`,
                                                            width: `${Math.random() * 100 + 50}px`,
                                                            height: `${Math.random() * 100 + 50}px`,
                                                            borderRadius: '40% 60% 60% 40% / 60% 30% 70% 40%',
                                                            border: '1px solid rgba(147, 197, 253, 0.1)'
                                                        }}
                                                    ></div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="absolute inset-2 rounded-md border border-blue-400/20 pointer-events-none"></div>

                                        <Avatar className="h-16 w-16 border-2 border-blue-500/40 relative z-10 shadow-md">
                                            <AvatarFallback className="text-2xl bg-gray-800 text-blue-100">
                                                {selectedUser?.fullName?.substring(0, 2).toUpperCase() ?? "??"}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="mt-3 relative flex items-center flex-col z-10 gap-2">
                                            <div className="text-xl font-bold pb-1 text-blue-100 drop-shadow-md">
                                                {selectedUser?.fullName ?? "No User Selected"}
                                            </div>
                                            <div className="text-sm text-blue-200/80">
                                                {selectedUser?.email ?? "—"}
                                            </div>
                                            <div className="text-xs bg-blue-800/30 text-blue-300 px-2 py-0.5 rounded mb-1 inline-block">
                                                Account Frozen
                                            </div>
                                        </div>
                                    </div>
                                    : !selectedUser?.frozen && selectedUser?.suspended ?
                                        <div className="bg-background border border-amber-900/20 rounded-lg p-6 flex flex-col items-center justify-center text-center relative">
                                            {/* Warning/suspended background effect - more subtle */}
                                            <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
                                                <div className="absolute inset-0 bg-background"></div>
                                                <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-amber-900/20 to-red-950/20"></div>

                                                {/* Warning tape/strips - more subtle */}
                                                <div className="absolute inset-0">
                                                    {/* Diagonal warning stripes - very faint */}
                                                    <div className="absolute inset-0 opacity-5" style={{
                                                        backgroundImage: 'repeating-linear-gradient(45deg, #78350f, #78350f 10px, transparent 10px, transparent 25px)'
                                                    }}></div>

                                                    {/* Suspended visual elements - darker and fewer */}
                                                    {[...Array(3)].map((_, i) => (
                                                        <div
                                                            key={i}
                                                            className="absolute bg-amber-900/5"
                                                            style={{
                                                                top: `${Math.random() * 100}%`,
                                                                left: `${Math.random() * 100}%`,
                                                                width: `${Math.random() * 80 + 50}px`,
                                                                height: `${Math.random() * 2 + 1}px`,
                                                                transform: `rotate(${Math.random() * 180}deg)`,
                                                                border: '1px solid rgba(146, 64, 14, 0.05)'
                                                            }}
                                                        ></div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Suspension border - darker */}
                                            <div className="absolute inset-2 rounded-md border border-amber-900/10 pointer-events-none"></div>

                                            <Avatar className="h-16 w-16 border border-amber-900/30 relative z-10 shadow-md">
                                                <AvatarFallback className="text-2xl bg-background text-amber-300/70">
                                                    {selectedUser?.fullName?.substring(0, 2).toUpperCase() ?? "??"}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="mt-3 relative flex items-center flex-col z-10 gap-2">
                                                <div className="text-xl font-bold pb-1 text-foreground drop-shadow-sm">
                                                    {selectedUser?.fullName ?? "No User Selected"}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {selectedUser?.email ?? "—"}
                                                </div>
                                                <div className="text-xs bg-amber-950/40 text-amber-500/90 px-2 py-0.5 rounded mb-1 inline-flex items-center gap-1">
                                                    <TriangleAlert className={"w-4 h-4"} />
                                                    Suspended
                                                </div>
                                            </div>
                                        </div>
                                        :
                                        <div className="bg-background border  rounded-lg p-6 flex flex-col items-center justify-center text-center relative">
                                            <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
                                                <div className="absolute inset-0 bg-background"></div>
                                                <div className="absolute inset-0 opacity-20 bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950"></div>
                                            </div>
                                            <div className="absolute inset-2 rounded-md border pointer-events-none"></div>

                                            <Avatar className="h-16 w-16  relative z-10 shadow-md">
                                                <AvatarFallback className="text-2xl">
                                                    {selectedUser?.fullName?.substring(0, 2).toUpperCase() ?? "??"}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="mt-3 relative flex items-center flex-col z-10 gap-2">
                                                <div className="text-xl font-bold pb-1  drop-shadow-md">
                                                    {selectedUser?.fullName ?? "No User Selected"}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {selectedUser?.email ?? "—"}
                                                </div>
                                                <div className="text-xs px-2 py-0.5 border rounded mb-1 inline-flex items-center gap-1">
                                                    Active
                                                </div>
                                            </div>
                                        </div>
                                }

                                <div className={"flex flex-col justify-between gap-4"}>
                                    <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 border grow p-6">
                                        <CardDescription>
                                            <div className={"flex justify-between items-center w-full"}>
                                                <span className="text-sm text-muted-foreground font-semibold">Emails Sent</span>
                                                <Send className="h-8 w-8 rounded-full flex items-center justify-center bg-secondary p-2" />
                                            </div>
                                            <span className="text-3xl font-bold text-primary">
                                                {
                                                    selectedUser
                                                        ? <CountUp

                                                            from={0}

                                                            to={emails.filter(email => email.from.email === selectedUser.email).length}

                                                            separator=","

                                                            direction="up"

                                                            duration={0.5}

                                                            className="count-up-text"

                                                        />
                                                        : "—"
                                                }
                                            </span>
                                        </CardDescription>
                                    </Card>
                                    <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 border grow p-6">
                                        <CardDescription>
                                            <div className={"flex justify-between items-center w-full"}>
                                                <span className="text-sm text-muted-foreground font-semibold pr-2">Emails Received</span>
                                                <Inbox className="h-8 w-8 rounded-full flex items-center justify-center bg-secondary p-2" />
                                            </div>
                                            <span className="text-3xl font-bold text-primary">
                                                {
                                                    selectedUser
                                                        ? <CountUp

                                                            from={0}

                                                            to={emails.filter(email => email.to === selectedUser.email).length}

                                                            separator=","

                                                            direction="up"

                                                            duration={0.5}

                                                            className="count-up-text"

                                                        />
                                                        : "—"
                                                }
                                            </span>
                                        </CardDescription>
                                    </Card>
                                </div>


                                <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 border p-6 flex flex-col items-center justify-center text-center">
                                    <Calendar className="h-16 w-16 flex items-center justify-center pt-4 text-muted-foreground" />
                                    <div className="">
                                        <div className="text-sm text-muted-foreground">Joined</div>
                                        <div className="text-xl font-bold pt-1">{selectedUser?.createdAt
                                            ? new Date(selectedUser?.createdAt ?? now).toLocaleDateString()
                                            : "—"}</div>
                                    </div>
                                </Card>

                                <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 border flex items-center justify-center p-6">
                                    <LayoutDashboard className="h-10 w-10 mb-2 text-muted-foreground" />
                                    <div className="text-sm text-muted-foreground">More features coming soon</div>
                                </Card>

                            </div>
                        </div>
                        <div className="flex items-center gap-2 my-12 text-muted-foreground">
                            <div className="h-px flex-1 bg-muted " />
                            <Link className="text-muted-foreground text-xs font-bold" />
                            Invites
                            <div className="h-px flex-1 bg-muted" />
                        </div>
                        <div className={"grid grid-cols-1 lg:grid-cols-2 gap-4"}>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 order-last lg:order-1">
                                <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 border grow p-6">
                                    <CardDescription className={"text-foreground"}>
                                        <div className={"flex justify-between items-center w-full"}>
                                            <span className="text-sm text-muted-foreground font-semibold">Available uses</span>
                                            <Link className="h-8 w-8 rounded-full flex items-center justify-center bg-secondary p-2" />
                                        </div>
                                        <p className="text-lg">
                                            {
                                                users
                                                    ? <>
                                                        <CountUp

                                                            from={0}

                                                            to={selectedInviteCode?.uses ?? 0}

                                                            separator=","

                                                            direction="up"

                                                            duration={0.5}

                                                            className="count-up-text text-3xl font-bold"

                                                        />
                                                        <span className={"text-xl"}>/</span>
                                                        <CountUp

                                                            from={0}

                                                            to={selectedInviteCode?.maxUses ?? 0}

                                                            separator=","

                                                            direction="up"

                                                            duration={0.5}

                                                            className="count-up-text text-3xl font-bold"

                                                        />
                                                    </>
                                                    : "—"
                                            }
                                        </p>
                                        <div className={"mt-2"}>
                                            <Badge variant="outline" className={getStatusColor(selectedInviteCode?.maxUses == selectedInviteCode?.uses ? "suspended" : "active")}>
                                                {selectedInviteCode?.maxUses == selectedInviteCode?.uses ? "Used up" : "Active"}
                                            </Badge>
                                        </div>
                                    </CardDescription>
                                </Card>

                                <div className="bg-background border  rounded-lg p-6 flex flex-col items-center justify-center text-center relative">
                                    <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
                                        <div className="absolute inset-0 bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950"></div>
                                        <div className="absolute inset-0"></div>
                                    </div>
                                    <div className="absolute inset-2 rounded-md border pointer-events-none"></div>

                                    <Avatar className="h-16 w-16  relative z-10 shadow-md">
                                        <AvatarFallback className="text-2xl">
                                            {users.find(value => value._id === selectedInviteCode?.creator)?.fullName.substring(0, 2).toUpperCase() ?? "??"}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="mt-3 relative flex items-center flex-col z-10 gap-2">
                                        <div className="text-xl font-bold pb-1  drop-shadow-md">
                                            {users.find(value => value._id === selectedInviteCode?.creator)?.fullName ?? "No InviteCode selected"}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {users.find(value => value._id === selectedInviteCode?.creator)?.email ?? "—"}
                                        </div>
                                        <div className="text-xs mt-2 px-2 py-0.5 border rounded mb-1 inline-flex items-center gap-1">
                                            Creator
                                        </div>
                                    </div>
                                </div>

                                <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 border grow p-6">
                                    <CardDescription className={"text-foreground"}>
                                        <div className={"flex justify-between items-center w-full"}>
                                            <span className="text-sm text-muted-foreground font-semibold">Used by</span>
                                            <Users className="h-8 w-8 rounded-full flex items-center justify-center bg-secondary p-2" />
                                        </div>
                                        <p className="text-lg">
                                            {
                                                users
                                                    ? <CountUp

                                                        from={0}

                                                        to={users.filter(user => selectedInviteCode?.usedBy.includes(user._id)).length}

                                                        separator=","

                                                        direction="up"

                                                        duration={0.5}

                                                        className="count-up-text text-3xl font-bold"

                                                    />
                                                    : "—"
                                            }
                                        </p>
                                        <div className={`flex-col gap-2 items-center justify-center w-full ${users.filter(user => selectedInviteCode?.usedBy.includes(user._id)).length == 0 ? "hidden" : "flex"}`}>
                                            <div className={"flex"}><AnimatedTooltip items={users.filter(user => selectedInviteCode?.usedBy.includes(user._id)).slice(0, 7) ?? []} /></div>
                                            <div className={"text-xs text-muted-foreground/50"}>Hover over an avatar to see more</div>
                                        </div>
                                    </CardDescription>
                                </Card>

                                <Card className="bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 p-6 flex flex-col items-center justify-center text-center">
                                    <Calendar className="h-16 w-16 flex items-center justify-center pt-4 text-muted-foreground" />
                                    <div className="">
                                        <div className="text-sm text-muted-foreground">Created</div>
                                        <div className="text-xl font-bold pt-1">{selectedInviteCode?.createdAt
                                            ? new Date(selectedInviteCode.createdAt).toLocaleDateString()
                                            : "—"}</div>
                                    </div>
                                </Card>

                            </div>
                            <Card className={"bg-gradient-to-br dark:from-neutral-900 dark:to-neutral-950 order-1 lg:order-last"}>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className={"text-2xl"}>Recent Invites</CardTitle>
                                        <CardDescription>Manage and monitor created invites</CardDescription>
                                    </div>
                                    <div className="flex gap-2">
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" className="cursor-pointer">
                                                    <Plus /> Create Invite
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[425px]">
                                                <DialogHeader>
                                                    <DialogTitle>Create new Invite</DialogTitle>
                                                    <DialogDescription>Create multiple Invites with desired uses</DialogDescription>
                                                </DialogHeader>

                                                <div className="flex flex-col gap-8 py-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label htmlFor="inviteCount">How many Invites to create?</Label>
                                                        <Input id="inviteCount" type={"number"} placeholder={"1"} value={inviteCount} onChange={(e) => setInviteCount(Number(e.target.value))} />
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <Label htmlFor="inviteUses">How many uses per Invite?</Label>
                                                        <Input id="inviteUses" type={"number"} placeholder={"John@example.com"} value={inviteUses} onChange={(e) => setInviteUses(Number(e.target.value))} />
                                                    </div>
                                                </div>

                                                <DialogFooter>
                                                    <DialogClose asChild>
                                                        <Button className={"cursor-pointer"} onClick={() => {
                                                            if (inviteCount > 0 && inviteUses > 0) {
                                                                void createInviteCode(inviteCount, inviteUses)
                                                            }
                                                        }
                                                        }>Create {inviteCount > 1 ? "Invites" : "Invite"}</Button>
                                                    </DialogClose>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                        <Button variant="default" className={"cursor-pointer"} onClick={() => router.push("admin/invites")}>Manage Invites</Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="rounded-md border px-6 py-4">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Invite Code</TableHead>
                                                    <TableHead>Creator</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {inviteCodes.slice(0, 5).map((invite) => {
                                                    return (
                                                        <TableRow key={invite._id} onClick={() => setSelectedInviteCode(invite)} className={`${selectedInviteCode == invite ? "bg-muted-foreground/5" : ""} cursor-pointer`}>
                                                            <TableCell>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="font-medium">{invite.inviteCode}</div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-3">
                                                                    <Avatar className="h-9 w-9">
                                                                        <AvatarFallback>{users.find(value => value._id == invite.creator)?.fullName.substring(0, 2).toUpperCase() || "NA"}</AvatarFallback>
                                                                    </Avatar>
                                                                    <div>
                                                                        <div className="font-medium">{users.find(value => value._id == invite.creator)?.fullName || "Unknown User"}</div>
                                                                        <div className="text-sm text-muted-foreground">{users.find(value => value._id == invite.creator)?.email || "No Email"}</div>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )
                                                })}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
