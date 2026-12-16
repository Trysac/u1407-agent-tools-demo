import { type FormEvent, useId, useState } from "react";
import { greet } from "./greet";

/**
 * The app shell: one page with a heading, a labelled form and a live result. Replace it with the real app.
 * User input reaches the page only as React text ({message}), which React escapes. The description below is pasted
 * into this source when the repository is scaffolded; the factory rejects descriptions with markup or code
 * characters for that reason (fabrica items.py, WEBAPP_DESCRIPTION_FORBIDDEN).
 */
export function App() {
  const inputId = useId();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(greet(name) ?? "Please enter a name.");
  }

  return (
    <main className="app">
      <h1>agent-tools-demo</h1>
      <p>Web assistant with a tool-using agent over a demo orders API, human confirmation before actions, traces and evals</p>
      <form onSubmit={onSubmit} aria-label="Greeting">
        <label htmlFor={inputId}>Your name</label>
        <input
          id={inputId}
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit">Greet</button>
      </form>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </main>
  );
}
