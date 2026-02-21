import { useMessages } from "./hooks/useMessages";
import { MessageForm } from "./components/MessageForm";
import { MessageList } from "./components/MessageList";

function App() {
  const { messages, error, refresh } = useMessages();

  return (
    <div className="container">
      <header>
        <h1>Text Wall</h1>
        <p className="subtitle">A public message board. Say anything.</p>
      </header>
      <MessageForm onSent={refresh} />
      <MessageList messages={messages} error={error} />
    </div>
  );
}

export default App;
