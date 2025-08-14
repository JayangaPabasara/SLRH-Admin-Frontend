import React from "react";
import EditBtn from "./EditBtn";
import DeleteBtn from "./DeleteBtn";

const Table = ({ headers, data, onEdit, onDelete }) => {
  return (
    <div className="overflow-x-auto rounded-3xl border border-gray-200">
      <table className="min-w-full text-left border border-gray-200">
        <thead>
          <tr className="bg-[#165ffd] text-white font-bebas tracking-wider">
            {headers.map((header, index) => (
              <th key={index} className="py-3 px-4 whitespace-nowrap">
                {header}
              </th>
            ))}
            <th className="py-3 px-4 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={rowIndex % 2 === 0 ? "bg-white" : "bg-gray-100"}
            >
              {headers.map((header, colIndex) => (
                <td
                  key={colIndex}
                  className="py-2 px-4 whitespace-nowrap font-montserrat"
                >
                  {row[header.toLowerCase()]}
                </td>
              ))}
              <td className="py-2 px-4 whitespace-nowrap">
                <div className="flex gap-2">
                  <EditBtn onClick={() => onEdit(row)} />
                  <DeleteBtn onClick={() => onDelete(row)} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
