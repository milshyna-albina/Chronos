import { Link } from 'react-router-dom';
import '../../styles/Header.css';

import bunnyIcon from '../../assets/bunny.png';
import chronosLogo from '../../assets/chronostext.png';

function Header() {
    return (
        <header className="main-header">

            <div className="header-brand">
                <img
                    src={bunnyIcon}
                    alt="Bunny"
                    className="header-bunny"
                />

                <img
                    src={chronosLogo}
                    alt="Chronos"
                    className="header-logo"
                />
            </div>

            <nav className="header-navigation">
                <Link to="/login" className="header-login">
                    Login
                </Link>

                <Link to="/register" className="header-register">
                    Register
                </Link>
            </nav>

        </header>
    );
}

export default Header;
