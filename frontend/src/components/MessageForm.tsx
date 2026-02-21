import { useState } from "react";

interface Props {
  onSent: () => void;
}

export function MessageForm({ onSent }: Props) {
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/messages/create/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          author: author.trim() || "Anonymous",
        }),
      });

      if (res.status === 429) {
        setError("Slow down! Too many messages. Try again in a minute.");
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setText("");
      onSent();
    } catch {
      setError("Failed to send message. Try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <input
          type="text"
          className="input-name"
          placeholder="Your name (optional)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={50}
        />
      </div>
      <div className="form-row">
        <textarea
          className="input-text"
          placeholder="Write something on the wall..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          rows={3}
          required
        />
      </div>
      <div className="form-row form-actions">
        <span className="char-count">{text.length}/500</span>
        <button type="submit" disabled={sending || !text.trim()}>
          {sending ? "Posting..." : "Post"}
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
