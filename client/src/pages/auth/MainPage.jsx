import { Link } from 'react-router-dom';
import Header from '../../components/auth/AuthHeader';
import '../../styles/auth/mainpage.css';

import mainBackground from '../../assets/mainbackground.png';
import calendarPreview from '../../assets/minicalendar.png';
import getStartedIcon from "../../assets/getstarted.png";
import loginIcon from "../../assets/login.png";
import feelGoodImage from '../../assets/feelgood.png';

function MainPage() {
    return (
        <div className="main-page">

            <Header />

            <main
                className="main-content"
                style={{
                    backgroundImage: `url(${mainBackground})`
                }}
            >
                <section className="hero-section">

                    <div className="hero-text">

                        <h1>
                            Your little space to
                            <br />
                            plan, focus and
                            {' '}
                            <img
                                src={feelGoodImage}
                                alt="feel good"
                                className="feel-good-image"
                            />
                        </h1>

                        <p className="hero-description">
                            All your plans, events and little
                            <br />
                            reminders in one sweet place.
                        </p>

                        <div className="hero-buttons">

                            <Link to="/register" className="hero-button get-started">
                                <img
                                    src={getStartedIcon}
                                    alt=""
                                    className="button-icon"
                                />
                                Get started
                            </Link>

                            <Link to="/login" className="hero-button hero-login">
                                <img
                                    src={loginIcon}
                                    alt=""
                                    className="button-icon"
                                />
                                Login
                            </Link>

                        </div>
                    </div>

                    <div className="hero-preview">
                        <img
                            src={calendarPreview}
                            alt="Calendar preview"
                            className="calendar-preview"
                        />
                    </div>

                </section>
            </main>

        </div>
    );
}

export default MainPage;