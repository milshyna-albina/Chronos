import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainPage from './pages/auth/MainPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';
import ConfirmEmailPage from './pages/auth/ConfirmEmailPage.jsx';
import { AuthProvider } from './context/AuthProvider.jsx';
import CalendarPage from './pages/calendar/CalendarPage.jsx';
import EditProfilePage from './pages/users/EditProfilePage.jsx';
import ViewProfilePage from './pages/users/ViewProfilePage.jsx';
import InvitePage from './pages/calendar/InvitePage.jsx';
import JoinLinkPage from './pages/calendar/JoinLinkPage.jsx';
import { NotificationProvider } from './context/NotificationProvider.jsx';
import NotificationContainer from './components/notification/NotificationContainer.jsx';
import CreateEventPage from './pages/calendar/CreateEventPage.jsx';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <NotificationProvider>
                    <NotificationContainer />
                    <Routes>
                        <Route path="/" element={<MainPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route path="/confirm-email" element={<ConfirmEmailPage />} />
                        <Route path="/calendar" element={<CalendarPage />} />
                        <Route path="/profile" element={<ViewProfilePage />} />
                        <Route path="/profile/:id" element={<ViewProfilePage />} />
                        <Route path="/profile/edit" element={<EditProfilePage />} />
                        <Route path="/calendar/invites" element={<InvitePage type="calendar" />} />
                        <Route path="/event/invites" element={<InvitePage type="event" />} />
                        <Route path="/calendar/share" element={<JoinLinkPage type="calendar" />} />
                        <Route path="/event/share" element={<JoinLinkPage type="event" />} />
                        <Route path="/events/new" element={<CreateEventPage />} />
                    </Routes>
                </NotificationProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;