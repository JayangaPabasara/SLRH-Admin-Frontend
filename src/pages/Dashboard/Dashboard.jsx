// Dashboard.jsx  (updated)
import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";

// Layouts
import SideBar from "../../components/layout/SideBar";
import NavBar from "../../components/layout/NavBar";

// Pages
import DashboardContent from "./DashboardContent";
import ParticipantsManagement from "../ParticipantsManagement/ParticipantsManagement";
import PushNotification from "../PushNotifications/PushNotification";
import RaceManagement from "../RaceManagement/RaceManagement";
import MediaManagement from "../MediaManagement/MediaManagement";
import UserManagement from "../UserManagement/UserManagement";
import ContentManagement from "../ContentManagement/ContentManagement";
import Championships from "../ChampionshipsManagemnt/Championships";
import AddNewPlayer from "../ParticipantsManagement/Player/AddNewPlayer";
import PlayerDetails from "../ParticipantsManagement/Player/PlayerDetails";
import AddNewPhotos from "../MediaManagement/PhotosManagement/AddNewPhotos";
import AddNewVideo from "../MediaManagement/VideosManagement/AddNewVideo";
import VideoEdit from "../MediaManagement/VideosManagement/VideoEdit";
import AddNewRace from "../RaceManagement/RacesManagement/AddNewRace";
import RaceEdit from "../RaceManagement/RacesManagement/RaceEdit";
import LiveRaceStreamDetails from "../RaceManagement/LiveRaceStramManagement/LiveRaceStreamDetails";
import AddNewBlog from "../RaceManagement/LiveBlogManagement/AddNewBlog";
import LiveBlogDetails from "../RaceManagement/LiveBlogManagement/LiveBlogDetails";
import AddNewTeam from "../ParticipantsManagement/Team/AddNewTeam";
import TeamDetails from "../ParticipantsManagement/Team/TeamDetails";
import CreateNewNotification from "../PushNotifications/Notification/CreateNewNotification";
import PreviewNotification from "../PushNotifications/Notification/PreviewNotification";
import AddNewCriteria from "../ChampionshipsManagemnt/PointAllcocation/AddNewCriteria";
import FanDetails from "../UserManagement/Fan/FanDetails";
import AddNewMember from "../UserManagement/AdminMemebrs/AddNewMember";
import AddNewNews from "../ContentManagement/AddNewNewsOrBlog";
import EditNews from "../ContentManagement/News/EditNews";
import EditBlog from "../ContentManagement/Blogs/EditBlog";
import NotFound from "../NotFound";
import Unauthorized from "../Unauthorized";
import RequireRole from "../../components/RequireRole";

const AdminDashboard = () => {
  const [memberName, setMemberName] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("adminUser");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setMemberName(parsedUser.memberName || parsedUser.fullName || "Admin");
    }
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <SideBar />

      {/* Right side */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top NavBar */}
        <NavBar />

        {/* Main content area */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <Routes>
            <Route path="/dashboard" element={<DashboardContent />} />

            {/* Participants - Admin only */}
            <Route
              path="/participants-management"
              element={
                <RequireRole roles={["Admin"]}>
                  <ParticipantsManagement />
                </RequireRole>
              }
            />
            <Route
              path="/add-player"
              element={
                <RequireRole roles={["Admin"]}>
                  <AddNewPlayer />
                </RequireRole>
              }
            />
            <Route
              path="/player-details/:id"
              element={
                <RequireRole roles={["Admin"]}>
                  <PlayerDetails />
                </RequireRole>
              }
            />
            <Route
              path="/add-team"
              element={
                <RequireRole roles={["Admin"]}>
                  <AddNewTeam />
                </RequireRole>
              }
            />
            <Route
              path="/team-details/:id"
              element={
                <RequireRole roles={["Admin"]}>
                  <TeamDetails />
                </RequireRole>
              }
            />

            {/* Notification Management - Admin only */}
            <Route
              path="/push-notifications"
              element={
                <RequireRole roles={["Admin"]}>
                  <PushNotification />
                </RequireRole>
              }
            />
            <Route
              path="/notification/add-new-notification"
              element={
                <RequireRole roles={["Admin"]}>
                  <CreateNewNotification />
                </RequireRole>
              }
            />
            <Route
              path="/notification/preview-notification"
              element={
                <RequireRole roles={["Admin"]}>
                  <PreviewNotification />
                </RequireRole>
              }
            />

            {/* Race Management - Admin only */}
            <Route
              path="/race-management"
              element={
                <RequireRole roles={["Admin"]}>
                  <RaceManagement />
                </RequireRole>
              }
            />
            <Route
              path="/race/add-new-race"
              element={
                <RequireRole roles={["Admin"]}>
                  <AddNewRace />
                </RequireRole>
              }
            />
            <Route
              path="/race/edit-race/:id"
              element={
                <RequireRole roles={["Admin"]}>
                  <RaceEdit />
                </RequireRole>
              }
            />
            <Route
              path="/race/edit-live-race/:id"
              element={
                <RequireRole roles={["Admin"]}>
                  <LiveRaceStreamDetails />
                </RequireRole>
              }
            />
            <Route
              path="/race/add-new-live-blog/"
              element={
                <RequireRole roles={["Admin"]}>
                  <AddNewBlog />
                </RequireRole>
              }
            />
            <Route
              path="/race/edit-new-live-blog/:id"
              element={
                <RequireRole roles={["Admin"]}>
                  <LiveBlogDetails />
                </RequireRole>
              }
            />

            {/* Championship - Admin only */}
            <Route
              path="/championship-management"
              element={
                <RequireRole roles={["Admin"]}>
                  <Championships />
                </RequireRole>
              }
            />
            <Route
              path="/championship/add-cretirea"
              element={
                <RequireRole roles={["Admin"]}>
                  <AddNewCriteria />
                </RequireRole>
              }
            />

            {/* Media Management */}
            {/* Allowed: Admin, Editor (full media), Photographer (photos only) */}
            <Route
              path="/media-management"
              element={
                <RequireRole roles={["Editor", "Photographer"]}>
                  <MediaManagement />
                </RequireRole>
              }
            />
            <Route
              path="/media-management/photos-management/add-new-photos"
              element={
                <RequireRole roles={["Editor", "Photographer"]}>
                  <AddNewPhotos />
                </RequireRole>
              }
            />
            <Route
              path="/media-management/video-management/add-new-video"
              element={
                <RequireRole roles={["Editor"]}>
                  <AddNewVideo />
                </RequireRole>
              }
            />
            <Route
              path="/media-management/video-management/edit-video"
              element={
                <RequireRole roles={["Editor"]}>
                  <VideoEdit />
                </RequireRole>
              }
            />

            {/* Content Management - blogs & news */}
            {/* Allowed: Admin, Reporter, Editor */}
            <Route
              path="/content-management"
              element={
                <RequireRole roles={["Reporter", "Editor"]}>
                  <ContentManagement />
                </RequireRole>
              }
            />
            <Route
              path="/content/add-new-news"
              element={
                <RequireRole roles={["Reporter", "Editor"]}>
                  <AddNewNews />
                </RequireRole>
              }
            />
            <Route
              path="/content/edit-news/:id"
              element={
                <RequireRole roles={["Reporter", "Editor"]}>
                  <EditNews />
                </RequireRole>
              }
            />
            <Route
              path="/content/add-new-blog"
              element={
                <RequireRole roles={["Reporter", "Editor"]}>
                  <AddNewBlog />
                </RequireRole>
              }
            />
            <Route
              path="/content/edit-blog/:id"
              element={
                <RequireRole roles={["Reporter", "Editor"]}>
                  <EditBlog />
                </RequireRole>
              }
            />

            {/* User Management - Admin only */}
            <Route
              path="/user-management"
              element={
                <RequireRole roles={["Admin"]}>
                  <UserManagement />
                </RequireRole>
              }
            />
            <Route
              path="/fan-detail/:id"
              element={
                <RequireRole roles={["Admin"]}>
                  <FanDetails />
                </RequireRole>
              }
            />
            <Route
              path="/add-member"
              element={
                <RequireRole roles={["Admin"]}>
                  <AddNewMember />
                </RequireRole>
              }
            />

            {/* Unauthorized and catch-all */}
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
