"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Video,
  LogOut,
  User as UserIcon,
  Settings,
  HelpCircle,
  Lightbulb,
  TrendingUp,
  Brain,
  Star,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logoutUser } from "@/store/authSlice";
import Image from "next/image";
import { Separator } from "./ui/separator";

/* --------------------------------- types --------------------------------- */

export interface NavigationItem {
  name: string;
  href: string;
  icon: keyof typeof iconMap;
  description?: string;
}

interface AppSidebarProps {
  navigation: NavigationItem[];
  className?: string;
}

const iconMap = {
  LayoutDashboard,
  FileText,
  BarChart3,
  Video,
  LogOut,
  User: UserIcon,
  Settings,
  HelpCircle,
  Lightbulb,
  TrendingUp,
  Brain,
  Star,
} as const;

/* ------------------------------- component -------------------------------- */

export function AppSidebar({ navigation, className }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);

  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  const handleLogout = async () => {
    await dispatch(logoutUser());
    router.push("/login");
  };

  return (
    <TooltipProvider delayDuration={100}>
      <Sidebar
        collapsible="icon"
        className={cn(
          // rail look
          " h-[calc(100vh-1rem)] rounded-3xl border-0 bg-white/85 shadow-[0_10px_40px_rgba(2,6,23,0.08)] backdrop-blur-xl ",
          "dark:bg-slate-900/75 dark:ring-white/10 dark:shadow-[0_10px_40px_rgba(0,0,0,0.35)] min-w-4",
          className
        )}
      >
        {/* ----------------------------- Header ------------------------------ */}
        <SidebarHeader className="border-0 p-0  bg-white ">
          <div
            className={cn(
              "flex h-12 items-center transition-[padding] duration-200",
              collapsed ? "justify-center px-2" : "justify-between px-4 "
            )}
          >
            {!collapsed ? (
                <Image src="/dentura-logo-with-name.png" className="pt-2" alt="logo" width={140} height={140} />
            ) : null}
            <SidebarTrigger
              className={cn(
                "h-9 w-9 rounded-xl bg-white/70 hover:bg-white focus-visible:ring-2 focus-visible:ring-dentura-500",
                "dark:bg-slate-800/70 dark:hover:bg-slate-800"
              )}
            />
          </div>
          <Separator
            className="mt-2"
          />
        </SidebarHeader>

        {/* ----------------------------- Profile ----------------------------- */}
        {collapsed && (
          <div className="p-1">

            <Image src="/dentura-logo-main.png" className="mb-2" alt="logo" width={60} height={60} />
          </div>
        )}
        <div
          className={cn(
            "border-t border-white/60 px-4 py-4 transition-[padding] duration-200",
            "dark:border-white/10",
            collapsed && "px-1"
          )}
        >
   
          <div className="flex items-center justify-center">
            <div
              className={cn(
                "grid place-items-center rounded-full bg-dentura-100 text-dentura-700",
                collapsed ? "h-9 w-9 text-base" : "h-10 w-10 text-sm"
              )}
            >
              {(user?.firstName?.[0] || "U").toUpperCase()}
            </div>

            {!collapsed && (
              <div className="ml-3 min-w-0 flex-1">
                {/* show it only if the sidebar is collabsed */}
                
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {user?.firstName || "User"} {user?.lastName || ""}
                </p>
                <Badge
                  variant="secondary"
                  className="mt-1 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {user?.role || "User"}
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* ---------------------------- Navigation --------------------------- */}
        <SidebarContent className={cn(collapsed ? "px-1 py-3" : "px-1 py-3")}>
          <SidebarGroup>
            <SidebarGroupContent asChild>
              <nav aria-label="Primary" className="w-full">
                <SidebarMenu className={cn(collapsed ? "space-y-1.5" : "space-y-1")}>
                  {navigation.map((item) => {
                    const Icon = iconMap[item.icon];
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/student" &&
                        item.href !== "/instructor" &&
                        item.href !== "/admin" &&
                        pathname.startsWith(item.href));

                    const button = (
                      <SidebarMenuButton
                        asChild
                        className={cn(
                          "group relative w-full rounded-sm text-sm font-medium outline-none transition-[background,transform] duration-200",
                          "focus-visible:ring-2 focus-visible:ring-dentura-500",
                          collapsed ? "h-12 justify-center px-1" : "h-12 justify-start px-1",
                          isActive
                            ? "bg-dentura-50 text-dentura-900 ring-1 ring-dentura-200 dark:bg-dentura-500/10 dark:text-dentura-100"
                            : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                        )}
                      >
                        <Link href={item.href} aria-current={isActive ? "page" : undefined}>
                          {/* accent bar */}
                          {isActive && (
                            <span className="absolute right-0 top-1/2 hidden h-7 w-[3px] -translate-y-1/2 rounded-full bg-dentura-500 md:block" />
                          )}
                          <Icon
                            className={cn(
                              "flex-shrink-0",
                              collapsed ? "h-5 w-5" : "mr-3 h-5 w-5",
                              isActive
                                ? "text-dentura-600 dark:text-dentura-300"
                                : "text-slate-400 group-hover:text-slate-500 dark:text-slate-500 dark:group-hover:text-slate-400"
                            )}
                          />
                          {!collapsed && (
                            <div className="min-w-0 flex-1">
                              <span className="block truncate">{item.name}</span>
                              {item.description ? (
                                <span className="block truncate text-xs text-slate-500 group-hover:text-slate-600 dark:text-slate-400 dark:group-hover:text-slate-300">
                                  {item.description}
                                </span>
                              ) : null}
                            </div>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    );

                    return (
                      <SidebarMenuItem key={item.name}>
                        {collapsed ? (
                          <Tooltip>
                            <TooltipTrigger asChild>{button}</TooltipTrigger>
                            <TooltipContent side="right" className="p-1 text-xs">
                              {item.name}
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          button
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </nav>
            </SidebarGroupContent>
          </SidebarGroup>

        </SidebarContent>

        {/* ------------------------------ Footer ----------------------------- */}
        <SidebarFooter className="border-0">
          <div className={cn(collapsed ? "px-1 py-3" : "px-1 py-3")}>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className={cn(
                "group w-full rounded-2xl text-slate-600 hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-500 dark:text-slate-300 dark:hover:bg-red-950/40",
                collapsed ? "h-12 justify-center px-1" : "h-12 justify-start px-3"
              )}
              title={collapsed ? "Sign out" : undefined}
            >
              <LogOut className={cn(collapsed ? "h-5 w-5" : "mr-3 h-5 w-5", "text-slate-400 group-hover:text-red-600")} />
              {!collapsed && "Sign out"}
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
    </TooltipProvider>
  );
}
