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

            {/* Participants Management Routes */}
            <Route
              path="/participants-management"
              element={<ParticipantsManagement />}
            />
            <Route path="/add-player" element={<AddNewPlayer />} />
            <Route path="/player-details/:id" element={<PlayerDetails />} />
            <Route path="/add-team" element={<AddNewTeam />} />
            <Route path="/team-details/:id" element={<TeamDetails />} />

            {/* Notification Management  Routes*/}
            <Route path="/push-notifications" element={<PushNotification />} />
            <Route
              path="/notification/add-new-notification"
              element={<CreateNewNotification />}
            />
            <Route
              path="/notification/preview-notification"
              element={<PreviewNotification />}
            />

            {/* Race Management  Routes*/}
            <Route path="/race-management" element={<RaceManagement />} />
            <Route path="/race/add-new-race" element={<AddNewRace />} />
            <Route path="/race/edit-race/:id" element={<RaceEdit />} />
            <Route
              path="/race/edit-live-race/:id"
              element={<LiveRaceStreamDetails />}
            />
            <Route path="/race/add-new-live-blog/" element={<AddNewBlog />} />
            <Route
              path="/race/edit-new-live-blog/:id"
              element={<LiveBlogDetails />}
            />

            {/* ChampionShip Management */}
            <Route
              path="/championship-management"
              element={<Championships />}
            />
            <Route
              path="/championship/add-cretirea"
              element={<AddNewCriteria />}
            />

            {/* Media Management sub-routes */}
            <Route path="/media-management" element={<MediaManagement />} />
            <Route
              path="/media-management/photos-management/add-new-photos"
              element={<AddNewPhotos />}
            />
            <Route
              path="/media-management/video-management/add-new-video"
              element={<AddNewVideo />}
            />
            <Route
              path="/media-management/video-management/edit-video"
              element={<VideoEdit />}
            />

            {/* Content Management sub-routes */}
            <Route path="/content-management" element={<ContentManagement />} />
            <Route path="/content/add-new-news" element={<AddNewNews />} />
            <Route path="/content/edit-news/:id" element={<EditNews />} />
            <Route path="/content/add-new-blog" element={<AddNewBlog />} />
            <Route path="/content/edit-blog/:id" element={<EditBlog />} />

            {/* User Management sub-routes */}
            <Route path="/user-management" element={<UserManagement />} />
            <Route path="/fan-detail/:id" element={<FanDetails />} />
            <Route path="/add-member" element={<AddNewMember />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
