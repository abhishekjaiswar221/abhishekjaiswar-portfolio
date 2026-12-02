import type { contactMessages } from "@repo/db";
import Link from "next/link";
import { ClickableRow } from "@/components/content/ClickableRow";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";

type Message = typeof contactMessages.$inferSelect;

export function MessageList({ messages }: { messages: Message[] }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="md:w-44">From</TableHead>
            <TableHead className="hidden w-52 lg:table-cell">Email</TableHead>
            <TableHead className="hidden md:table-cell">Message</TableHead>
            <TableHead className="w-28">Received</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {messages.map((message) => {
            const href = `/messages/${message.id}`;
            const unread = !message.readAt;
            return (
              <ClickableRow key={message.id} href={href}>
                <TableCell>
                  <Link
                    href={href}
                    scroll={false}
                    className="flex min-h-9 items-center gap-2 rounded-sm underline-offset-4 hover:underline"
                  >
                    <span
                      className={`truncate ${unread ? "font-semibold" : ""}`}
                    >
                      {message.name}
                    </span>
                    {unread && <Badge>new</Badge>}
                  </Link>
                  <p className="text-muted-foreground line-clamp-1 break-all md:hidden">
                    {message.project}
                  </p>
                </TableCell>
                <TableCell className="text-muted-foreground hidden truncate lg:table-cell">
                  {message.email}
                </TableCell>
                <TableCell className="text-muted-foreground hidden md:table-cell">
                  <p className="line-clamp-1 break-all">{message.project}</p>
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap tabular-nums">
                  {formatDate(message.createdAt)}
                </TableCell>
              </ClickableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
