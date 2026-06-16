import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="auth-shell">
      <div className="auth-card">
        <h1>404</h1>
        <p>The fragrance you are looking for is not in this room.</p>
        <Link className="primary-button wide" to="/">Return Home</Link>
      </div>
    </section>
  );
}
