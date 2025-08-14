import LiveBlogList from "./LiveBlogManagement/LiveBlogList";
import LiveRaceStreamList from "./LiveRaceStramManagement/LiveRaceStreamList";
import RaceList from "./RacesManagement/RaceList";

const RaceManagement = () => {
  return (
    <div className="m-5">
      <div className="bg-white shadow-md rounded-xl mb-6">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 border-b p-5 border-gray-200">
          Races
        </h1>
        <RaceList />
      </div>
      <div className="bg-white shadow-md rounded-xl">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 mb-6 border-b p-5 border-gray-200">
          Live Coverage
        </h1>
        <h2 className="text-xl text-center font-bebas font-bold text-gray-800 mb-6 border-b p-5 border-gray-200">
          Live Race Stream
        </h2>
        <LiveRaceStreamList />
        <h2 className="text-xl text-center font-bebas font-bold text-gray-800 mb-6 border-b p-5 border-gray-200">
          Live Blog
        </h2>
        <LiveBlogList />
      </div>
    </div>
  );
};

export default RaceManagement;
