import React from "react";
import NewsList from "./News/NewsList";
import AddBtn from "../../components/common/AddBtn";
import BlogList from "./Blogs/BlogList";
import { useNavigate } from "react-router-dom";

const ContentManagement = () => {
  const navigate = useNavigate();
  return (
    <>
      <div className="ml-5">
        <AddBtn
          label="Add New News Or Blog"
          onClick={() => navigate("/admin/content/add-new-news")}
        />
      </div>
      <div>
        <NewsList />
      </div>
      <div>
        <BlogList />
      </div>
    </>
  );
};

export default ContentManagement;
