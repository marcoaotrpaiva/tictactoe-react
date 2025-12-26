import './Navbar.css';
export default function Navbar() {
  return (
    <>
      <div className="navbar-container">
        <nav className="navbar">
          <div className="navbar-left-container">
            <p>Home</p>
          </div>
          <div className="navbar-center-container">
            <h1>TIC TAC TOE</h1>
          </div>
          <div className="navbar-right-container">
            <button>Login</button>
            <button>Register</button>
          </div>
        </nav>
      </div>
    </>
  );
}
