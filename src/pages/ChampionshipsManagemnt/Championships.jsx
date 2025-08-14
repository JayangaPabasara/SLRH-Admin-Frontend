import React from "react";
import { Link, useNavigate } from "react-router-dom";
import CriteriaList from "./PointAllcocation/CriteriaList";
import StandingBoard from "./Standing/StandingBoard";
import ChampionsList from "./Championship/ChampionsList";
import AddBtn from "../../components/common/AddBtn";

const Championships = () => {
  const navigate = useNavigate();

  return (
    <div>
      <div className="bg-white shadow-md rounded-xl p-6 mb-5">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 border-b pb-2 border-gray-200 mb-5">
          SLRH Points Allocation Criteria
        </h1>
        <AddBtn
          label="Add New Criteria"
          onClick={() => navigate("/admin/championship/add-cretirea")}
        />
        <CriteriaList />
      </div>
      <div className="bg-white shadow-md rounded-xl p-6 mb-5">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 border-b pb-2 border-gray-200 mb-5">
          Standing Board
        </h1>
        <StandingBoard />
      </div>
      <div className="bg-white shadow-md rounded-xl p-6 mb-5">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 border-b pb-2 border-gray-200 mb-5">
          Champions Board
        </h1>
        <ChampionsList />
      </div>
    </div>
  );
};

export default Championships;
