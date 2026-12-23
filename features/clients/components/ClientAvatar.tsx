import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format";
import type { Client } from "../api";

interface ClientAvatarProps {
  client: Pick<Client, "name" | "profileImageUrl">;
  className?: string;
}

export function ClientAvatar({ client, className }: ClientAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={client.profileImageUrl} alt="" />
      <AvatarFallback>{getInitials(client.name)}</AvatarFallback>
    </Avatar>
  );
}
