import "./developers.css";

export default function DevelopersLayout({ children }) {
  return (
    <main className="dev-hub">
      <div className="dev-shell">{children}</div>
    </main>
  );
}
