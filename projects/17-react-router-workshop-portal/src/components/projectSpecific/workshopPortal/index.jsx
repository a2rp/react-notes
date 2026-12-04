import { Route, Routes } from "react-router";
import AboutPage from "../aboutPage";
import HomePage from "../homePage";
import NotFoundPage from "../notFoundPage";
import SessionDetailPage from "../sessionDetailPage";
import SessionsPage from "../sessionsPage";
import WorkshopLayout from "../workshopLayout";

const WorkshopPortal = () => {
    return (
        <Routes>
            <Route element={<WorkshopLayout />}>
                <Route index element={<HomePage />} />
                <Route path="sessions">
                    <Route index element={<SessionsPage />} />
                    <Route path=":sessionId" element={<SessionDetailPage />} />
                </Route>
                <Route path="about" element={<AboutPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
};

export default WorkshopPortal;
