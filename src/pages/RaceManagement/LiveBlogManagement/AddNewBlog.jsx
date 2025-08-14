import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import SubmitButton from "../../../components/common/SubmitButton.jsx";

const AddNewBlog = () => {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("");
  const [description, setDescription] = useState("");
  const [urlOrVideoId, setUrlOrVideoId] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [privacy, setPrivacy] = useState("Public");
  const [scheduledStart, setScheduledStart] = useState("");
  const [streamStatus, setStreamStatus] = useState("Scheduled");
  const [thumbnail, setThumbnail] = useState("");
  const [mobileCover, setMobileCover] = useState("");
  const [autoplay, setAutoplay] = useState(false);
  const [mute, setMute] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [startOffset, setStartOffset] = useState(0);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [chatPosition, setChatPosition] = useState("right");
  const [embedChat, setEmbedChat] = useState(true);
  const [hideChatForReplay, setHideChatForReplay] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [tags, setTags] = useState("");
  const [ageRestriction, setAgeRestriction] = useState("None");
  const [adminApproval, setAdminApproval] = useState(false);

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    try {
      const adminUser = localStorage.getItem("adminUser");
      if (adminUser) {
        const user = JSON.parse(adminUser);
        setUserRole(user.role);
        setAdminApproval(user.role === "Admin");
      }
    } catch {
      setUserRole(null);
    }
  }, []);

  // Auto-generate slug from title
  const generateSlug = (str) =>
    str
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    if (!slug) {
      setSlug(generateSlug(e.target.value));
    }
  };

  const handleSubmit = async (e, isApprovalRequest = false) => {
    e.preventDefault();

    if (!title || !platform || !urlOrVideoId || !slug) {
      toast.error(
        "Please fill required fields: Title, Platform, URL/Video ID, Slug"
      );
      return;
    }

    setLoading(true);

    try {
      // Prepare tags array from comma-separated string
      const tagsArr = tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      let approvalValue = false;
      if (userRole === "Admin") {
        approvalValue = true;
      } else if (userRole === "Reporter") {
        approvalValue = false;
      }

      // Prepare payload for API
      const payload = {
        title,
        platform,
        description,
        urlOrVideoId,
        sourceName,
        privacy,
        scheduledStart: scheduledStart ? new Date(scheduledStart) : null,
        streamStatus,
        thumbnail,
        mobileCover,
        autoplay,
        mute,
        showControls,
        startOffset: Number(startOffset),
        aspectRatio,
        chatPosition,
        embedChat,
        hideChatForReplay,
        metaTitle,
        slug,
        tags: tagsArr,
        ageRestriction,
        adminApproval: approvalValue,
      };

      const res = await api.post("/live-coverage/add-blog", payload);
      if (userRole === "Reporter" && isApprovalRequest) {
        toast.success("Blog submitted for admin approval.");
        navigate("/admin/race-management");
      } else if (userRole === "Admin") {
        toast.success("Blog added successfully.");
        navigate("/admin/race-management");
      }
      // Clear form
      setTitle("");
      setPlatform("");
      setDescription("");
      setUrlOrVideoId("");
      setSourceName("");
      setPrivacy("Public");
      setScheduledStart("");
      setStreamStatus("Scheduled");
      setThumbnail("");
      setMobileCover("");
      setAutoplay(false);
      setMute(false);
      setShowControls(true);
      setStartOffset(0);
      setAspectRatio("16:9");
      setChatPosition("right");
      setEmbedChat(true);
      setHideChatForReplay(false);
      setMetaTitle("");
      setSlug("");
      setTags("");
      setAgeRestriction("None");
      setAdminApproval(false);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Failed to add blog");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold font-bebas tracking-wider text-center mb-4">
        Add New Live Blog
      </h1>
      <form
        onSubmit={(e) => {
          if (userRole === "Admin") {
            handleSubmit(e);
          } else {
            e.preventDefault();
            toast.info(
              "As a Reporter, please click 'Send Admin Approval' to submit your blog for approval."
            );
          }
        }}
        className="space-y-4"
      >
        {/* Title */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="title">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={handleTitleChange}
            required
            className="w-full border rounded px-3 py-2"
            placeholder="Enter blog title"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="slug">
            Slug <span className="text-red-600">*</span>
          </label>
          <input
            id="slug"
            type="text"
            value={slug}
            onChange={(e) => setSlug(generateSlug(e.target.value))}
            required
            className="w-full border rounded px-3 py-2"
            placeholder="slug-for-blog"
          />
          <small className="text-gray-500">
            URL-friendly unique identifier
          </small>
        </div>

        {/* Platform */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="platform">
            Platform <span className="text-red-600">*</span>
          </label>
          <input
            id="platform"
            type="text"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            required
            placeholder="e.g. YouTube, Twitch, Vimeo"
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* URL or Video ID */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="urlOrVideoId">
            Video URL or Video ID <span className="text-red-600">*</span>
          </label>
          <input
            id="urlOrVideoId"
            type="text"
            value={urlOrVideoId}
            onChange={(e) => setUrlOrVideoId(e.target.value)}
            required
            placeholder="Full video URL or just the video ID"
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full border rounded px-3 py-2"
            placeholder="Optional description"
          />
        </div>

        {/* Source Name */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="sourceName">
            Source Name
          </label>
          <input
            id="sourceName"
            type="text"
            value={sourceName}
            onChange={(e) => setSourceName(e.target.value)}
            placeholder="E.g. Official Channel"
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Privacy */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="privacy">
            Privacy
          </label>
          <select
            id="privacy"
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="Public">Public</option>
            <option value="LogedIn">LoggedIn</option>
            <option value="VIP">VIP</option>
          </select>
        </div>

        {/* Scheduled Start */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="scheduledStart">
            Scheduled Start
          </label>
          <input
            id="scheduledStart"
            type="datetime-local"
            value={scheduledStart}
            onChange={(e) => setScheduledStart(e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Stream Status */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="streamStatus">
            Stream Status
          </label>
          <select
            id="streamStatus"
            value={streamStatus}
            onChange={(e) => setStreamStatus(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="Scheduled">Scheduled</option>
            <option value="Live">Live</option>
            <option value="Ended">Ended</option>
          </select>
        </div>

        {/* Thumbnail */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="thumbnail">
            Thumbnail URL
          </label>
          <input
            id="thumbnail"
            type="text"
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="Image URL"
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Mobile Cover */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="mobileCover">
            Mobile Cover URL
          </label>
          <input
            id="mobileCover"
            type="text"
            value={mobileCover}
            onChange={(e) => setMobileCover(e.target.value)}
            placeholder="Image URL"
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Autoplay */}
        <div className="flex items-center gap-2">
          <input
            id="autoplay"
            type="checkbox"
            checked={autoplay}
            onChange={(e) => setAutoplay(e.target.checked)}
          />
          <label htmlFor="autoplay">Autoplay</label>
        </div>

        {/* Mute */}
        <div className="flex items-center gap-2">
          <input
            id="mute"
            type="checkbox"
            checked={mute}
            onChange={(e) => setMute(e.target.checked)}
          />
          <label htmlFor="mute">Mute</label>
        </div>

        {/* Show Controls */}
        <div className="flex items-center gap-2">
          <input
            id="showControls"
            type="checkbox"
            checked={showControls}
            onChange={(e) => setShowControls(e.target.checked)}
          />
          <label htmlFor="showControls">Show Controls</label>
        </div>

        {/* Start Offset */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="startOffset">
            Start Offset (seconds)
          </label>
          <input
            id="startOffset"
            type="number"
            value={startOffset}
            onChange={(e) => setStartOffset(e.target.value)}
            className="w-full border rounded px-3 py-2"
            min={0}
          />
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="aspectRatio">
            Aspect Ratio
          </label>
          <select
            id="aspectRatio"
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="16:9">16:9</option>
            <option value="4:3">4:3</option>
            <option value="21:9">21:9</option>
            <option value="1:1">1:1</option>
          </select>
        </div>

        {/* Chat Position */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="chatPosition">
            Chat Position
          </label>
          <select
            id="chatPosition"
            value={chatPosition}
            onChange={(e) => setChatPosition(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="right">Right</option>
            <option value="bottom">Bottom</option>
            <option value="none">None</option>
          </select>
        </div>

        {/* Embed Chat */}
        <div className="flex items-center gap-2">
          <input
            id="embedChat"
            type="checkbox"
            checked={embedChat}
            onChange={(e) => setEmbedChat(e.target.checked)}
          />
          <label htmlFor="embedChat">Embed Chat</label>
        </div>

        {/* Hide Chat for Replay */}
        <div className="flex items-center gap-2">
          <input
            id="hideChatForReplay"
            type="checkbox"
            checked={hideChatForReplay}
            onChange={(e) => setHideChatForReplay(e.target.checked)}
          />
          <label htmlFor="hideChatForReplay">Hide Chat for Replay</label>
        </div>

        {/* Meta Title */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="metaTitle">
            Meta Title
          </label>
          <input
            id="metaTitle"
            type="text"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="SEO meta title"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="tags">
            Tags (comma separated)
          </label>
          <input
            id="tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="sports, racing, live"
          />
        </div>

        {/* Age Restriction */}
        <div>
          <label className="block font-semibold mb-1" htmlFor="ageRestriction">
            Age Restriction
          </label>
          <select
            id="ageRestriction"
            value={ageRestriction}
            onChange={(e) => setAgeRestriction(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="None">None</option>
            <option value="13+">13+</option>
            <option value="18+">18+</option>
          </select>
        </div>

        {userRole === "Reporter" && (
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={loading}
            className="mt-4 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-70"
          >
            {loading ? "Submitting..." : "Send Admin Approval"}
          </button>
        )}

        {/* For Admin show Add Blog button */}
        {userRole === "Admin" && (
          <SubmitButton type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Blog"}
          </SubmitButton>
        )}
      </form>
    </div>
  );
};

export default AddNewBlog;
