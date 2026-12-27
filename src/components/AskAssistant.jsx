import { useState } from "react";
import { api } from "../api/api";

export default function AskAssistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      setAnswer((await api.ask(question)).answer);
    } catch (error) {
      setAnswer(error.message);
    }
    setBusy(false);
  };

  return (
    <section className="ask-section">
      <h2>Ask about our menu</h2>
      <form onSubmit={submit}>
        <input value={question} onChange={(e) => setQuestion(e.target.value)} minLength={3} maxLength={500}
          placeholder="e.g. Which drinks are gluten free?" required />
        <button className="order-now-button" disabled={busy}>{busy ? "Thinking…" : "Ask"}</button>
      </form>
      {answer && <p className="ask-answer">{answer}</p>}
      <small>AI answers can be wrong. Please confirm allergies with our staff.</small>
    </section>
  );
}
