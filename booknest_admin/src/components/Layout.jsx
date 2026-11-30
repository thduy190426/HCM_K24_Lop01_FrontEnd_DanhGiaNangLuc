export default function Layout({ children }) {
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-inner">BookNest Admin</div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
