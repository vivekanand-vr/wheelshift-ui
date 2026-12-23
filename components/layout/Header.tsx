"use client";

import Link from "next/link";
import { Bell, LogOut, Moon, Sun, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Typography } from "@/components/ui/typography";
import { useAuth } from "@/features/auth";
import { useUnreadCount } from "@/features/notifications";
import { enumLabel, getInitials } from "@/lib/format";
import { useTheme } from "@/lib/theme";

export function Header() {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const { data: unread = 0 } = useUnreadCount();
  const themeLabel = `Switch to ${mode === "light" ? "dark" : "light"} mode`;

  return (
    <header className="border-border bg-background sticky top-0 z-40 flex h-16 items-center justify-end gap-2 border-b px-6 dark:bg-neutral-950">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        title={themeLabel}
        aria-label={themeLabel}
      >
        {mode === "light" ? (
          <Moon className="h-5 w-5" />
        ) : (
          <Sun className="h-5 w-5" />
        )}
      </Button>

      <Button variant="ghost" size="icon" className="relative" asChild>
        <Link
          href="/notifications"
          title="Notifications"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 min-w-5 px-1 tabular-nums"
            >
              {unread > 99 ? "99+" : unread}
            </Badge>
          )}
        </Link>
      </Button>

      {/* User Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-auto gap-2 py-1.5 pl-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 text-xs font-semibold">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden flex-col items-start gap-1 md:flex">
              <Typography variant="small">{user?.name}</Typography>
              <Typography variant="muted" as="span" className="text-xs">
                {user?.roles.map(enumLabel).join(", ")}
              </Typography>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link href="/profile">
              <User className="mr-2 h-4 w-4" />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer text-red-600 dark:text-red-400"
            onClick={() => logout()}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
