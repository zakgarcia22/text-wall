import type { Message } from "../types";

interface Props {
  messages: Message[];
  error: string | null;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function MessageList({ messages, error }: Props) {
  if (error) {
    return <p className="error">{error}</p>;
  }

  if (messages.length === 0) {
    return <p className="empty">No messages yet. Be the first to post!</p>;
  }

  return (
    <div className="message-list">
      {messages.map((msg) => (
        <div key={msg.id} className="message-card">
          <div className="message-header">
            <span className="message-author">{msg.author}</span>
            <span className="message-time">{timeAgo(msg.created_at)}</span>
          </div>
          <p className="message-text">{msg.text}</p>
        </div>
      ))}
    </div>
  );
}
