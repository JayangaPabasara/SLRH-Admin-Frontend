import React from "react";
import NewsList from "./News/NewsList";
import AddBtn from "../../components/common/AddBtn";
import BlogList from "./Blogs/BlogList";
import { useNavigate } from "react-router-dom";

const ContentManagement = () => {
  const navigate = useNavigate();
  return (
    <>
      <div className="bg-white shadow-md rounded-xl p-6">
        <AddBtn
          label="Add New News Or Blog"
          onClick={() => navigate("/admin/content/add-new-news")}
        />
        <NewsList />
      </div>
      <div className="bg-white shadow-md rounded-xl p-6 mt-5">
        <BlogList />
      </div>
    </>
  );
};

export default ContentManagement;
