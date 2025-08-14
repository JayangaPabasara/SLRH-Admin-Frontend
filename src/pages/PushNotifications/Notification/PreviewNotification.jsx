import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const PreviewNotification = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Get notification data passed via navigation state
  const notification = location.state?.notification;

  console.log(notification);

  if (!notification) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center">
        <p>No notification data found for preview.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Go Back
        </button>
      </div>
    );
  }

  const { heading, content, thumbnail, actionLink } = notification;

  const bgImage = thumbnail || "";

  console.log("thubnail:", bgImage);

  return (
    <div
      className="relative w-full min-h-screen bg-center bg-cover flex items-center justify-center p-6"
      style={{
        backgroundImage: `url('${bgImage}')`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundSize: "cover",
        height: "100vh",
        width: "100%",
      }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-20"></div>

      {/* Content container */}
      <div className="relative max-w-3xl bg-black bg-opacity-70 text-white p-8 rounded shadow-lg">
        <h1 className="text-4xl font-bold mb-4">{heading}</h1>
        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />

        {actionLink && (
          <a
            href={actionLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 px-6 py-3 font-bebas tracking-wider bg-blue-600 hover:bg-blue-700 rounded font-semibold"
          >
            Learn More
          </a>
        )}
      </div>
    </div>
  );
};

export default PreviewNotification;
