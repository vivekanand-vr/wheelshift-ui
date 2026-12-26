"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, LogOut, Moon, Settings, Sun, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth";
import { NotificationBell } from "@/features/notifications";
import { useMyProfile } from "@/features/profile";
import { placeOf } from "@/lib/constants/navigation";
import { enumLabel, getInitials } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { Brand } from "./Brand";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const { data: profile } = useMyProfile();
  const { group, title } = placeOf(usePathname());
  const themeLabel = `Switch to ${mode === "light" ? "dark" : "light"} mode`;

  return (
    <header className="bg-card z-40 flex h-14 shrink-0 items-center gap-1.5 border-b px-4 sm:px-6">
      <MobileMenu />
      <Brand compact className="mr-1.5 md:hidden" />
      <div className="mr-auto flex min-w-0 items-center gap-1.5 text-sm">
        {group && title && (
          <>
            <span className="text-muted-foreground hidden sm:inline">
              {group}
            </span>
            <ChevronRight
              className="text-muted-foreground hidden size-3.5 sm:inline"
              aria-hidden
            />
          </>
        )}
        <span className="truncate font-medium">{title}</span>
      </div>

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

      <NotificationBell />

      {/* User Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-10 gap-2.5 px-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={profile?.profileImageUrl} alt="" />
              <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
            </Avatar>
            <span className="hidden text-left leading-tight md:block">
              <span className="block text-sm font-medium">{user?.name}</span>
              <span className="text-muted-foreground block text-xs font-normal">
                {user?.roles.map(enumLabel).join(", ")}
              </span>
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <User />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings/notifications">
              <Settings />
              Notification settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => logout()}>
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
