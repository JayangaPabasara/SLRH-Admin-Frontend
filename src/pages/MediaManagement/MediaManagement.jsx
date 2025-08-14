import React from "react";
import GalleryList from "./PhotosManagement/GalleryList";
import VideoList from "./VideosManagement/VideoList";

const MediaManagement = () => {
  return (
    <>
      <div className="bg-white shadow-md rounded-xl p-6 m-5">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 m-5 border-b pb-2 border-gray-200">
          Photo Gallery
        </h1>
        <GalleryList />
      </div>
      <div className="bg-white shadow-md rounded-xl p-6 m-5">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 m-5 border-b pb-2 border-gray-200">
          Video Gallery
        </h1>
        <VideoList />
      </div>
    </>
  );
};

export default MediaManagement;
