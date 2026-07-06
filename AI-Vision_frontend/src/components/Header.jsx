import "./Header.css"
function Header() {
    return (
      <header className="header">
        <div>
          <h1>Mirrova</h1>
          <p>Smart Outfit Formality Analyzer</p>
        </div>
        <div className="status-badge">Live POC</div>
      </header>
    );
  }
  
  export default Header;