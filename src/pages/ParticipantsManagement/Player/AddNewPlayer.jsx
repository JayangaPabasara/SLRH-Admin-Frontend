import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import SubmitButton from "../../../components/common/SubmitButton.jsx";
import { CITIES } from "../../../util/cities.js";

const AddNewPlayer = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [suggestedCities, setSuggestedCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    profilePicture: null,
    name: "",
    dateOfBirth: "",
    nationality: "",
    addressLineOne: "",
    addressLineTwo: "",
    city: "",
    postalCode: "",
    contactNumber: "",
    licenseSerialNumber: "",
    licenseCardImage: null,
    medicalIssueDate: "",
    medicalDueDate: "",
    medicalReportImage: null,
    team: "",
    sponsors: "",
    raceCategory: "",
    bestAchievements: "",
    championshipNames: "",
    numberOfRacesParticipated: 0,
    numberOfTrophies: 0,
    numberOfFirstPlaces: 0,
    totalWinningPrizeAmount: 0,
    highlightPhotos: [],
    highlightVideos: [],
  });

  // Fetch teams on mount
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await api.get("/team/fetch");
        setTeams(response.data.data || []);
      } catch (error) {
        toast.error("Failed to load teams. Please try again later.");
      }
    };
    fetchTeams();
  }, []);

  // Select medical due date automatically after issueDate changes
  useEffect(() => {
    if (formData.medicalIssueDate) {
      const date = new Date(formData.medicalIssueDate);
      date.setMonth(date.getMonth() + 3);
      setFormData((prev) => ({
        ...prev,
        medicalDueDate: date.toISOString().slice(0, 10),
      }));
    }
  }, [formData.medicalIssueDate]);

  const handleChange = (e) => {
    const { name, value, files, multiple } = e.target;

    setErrors((prev) => ({ ...prev, [name]: undefined }));

    // Allow only letters for Name and Nationality
    if (
      (name === "name" || name === "nationality") &&
      /[^a-zA-Z\s]/.test(value)
    ) {
      return;
    }

    // Allow only numbers for contact number
    if (name === "contactNumber" && /[^0-9]/.test(value)) {
      return;
    }

    // Allow only alphanumeric for license serial
    if (name === "licenseSerialNumber" && /[^a-zA-Z0-9]/.test(value)) {
      return;
    }

    // City field – live suggestion
    if (name === "city") {
      const entered = value.toLowerCase();
      if (entered.length >= 2) {
        const filtered = CITIES.filter((c) =>
          c.name.toLowerCase().includes(entered)
        );
        setSuggestedCities(filtered);
      } else {
        setSuggestedCities([]);
      }
      setFormData((prev) => ({ ...prev, city: value }));
      return;
    }

    // Highlight videos
    if (name === "highlightVideos") {
      setFormData((prev) => ({
        ...prev,
        [name]: value
          .split(",")
          .map((url) => url.trim())
          .filter(Boolean),
      }));
      return;
    }

    // Files
    if (files) {
      if (multiple) {
        const incoming = Array.from(files);
        setFormData((prev) => ({
          ...prev,
          [name]: [...prev[name], ...incoming],
        }));
      } else {
        setFormData((prev) => ({ ...prev, [name]: files[0] }));
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCitySelect = (city) => {
    setFormData((prev) => ({
      ...prev,
      city: city.name,
      postalCode: city.postalCode,
    }));
    setSuggestedCities([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = new FormData();
      payload.append("profilePicture", formData.profilePicture);
      payload.append("name", formData.name);
      payload.append("dateOfBirth", formData.dateOfBirth);
      payload.append("nationality", formData.nationality);
      payload.append("addressLineOne", formData.addressLineOne);
      payload.append("addressLineTwo", formData.addressLineTwo);
      payload.append("city", formData.city);
      payload.append("postalCode", formData.postalCode);
      payload.append("contactNumber", formData.contactNumber);
      payload.append("licenseSerialNumber", formData.licenseSerialNumber);
      if (formData.licenseCardImage)
        payload.append("licenseCardImage", formData.licenseCardImage);

      payload.append("medicalIssueDate", formData.medicalIssueDate);
      payload.append("medicalDueDate", formData.medicalDueDate);

      if (formData.medicalReportImage)
        payload.append("medicalReportImage", formData.medicalReportImage);

      payload.append("team", formData.team);

      payload.append(
        "sponsors",
        JSON.stringify(formData.sponsors.split(",").filter(Boolean))
      );
      payload.append("raceCategory", formData.raceCategory);
      payload.append(
        "bestAchievements",
        JSON.stringify(formData.bestAchievements.split(",").filter(Boolean))
      );
      payload.append(
        "championshipNames",
        JSON.stringify(formData.championshipNames.split(",").filter(Boolean))
      );

      payload.append(
        "numberOfRacesParticipated",
        formData.numberOfRacesParticipated
      );
      payload.append("numberOfTrophies", formData.numberOfTrophies);
      payload.append("numberOfFirstPlaces", formData.numberOfFirstPlaces);
      payload.append(
        "totalWinningPrizeAmount",
        formData.totalWinningPrizeAmount
      );

      formData.highlightPhotos.forEach((file) =>
        payload.append("highlightPhotos", file)
      );
      payload.append(
        "highlightVideos",
        JSON.stringify(formData.highlightVideos)
      );

      const response = await api.post("/player/add", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(response.data.message);
      navigate("/admin/participants-management");
    } catch (error) {
      console.error(
        "Error adding player (frontend):",
        error?.response || error
      );

      if (error.response) {
        const { status, data } = error.response;

        if (status === 409) {
          const msg = data.message || "Conflict error";
          setErrors((prev) => ({ ...prev, licenseSerialNumber: msg }));
          toast.error(msg);
        }
        else if (status === 400 && data.errors) {
          setErrors(data.errors);
          toast.error(
            data.message || "Validation failed. Check highlighted fields."
          );
        } else {
          toast.error(
            data?.message || "Failed to add player. Please try again."
          );
        }
      } else {
        toast.error("Network error. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Today's date and the date 18 years ago
  const today = new Date().toISOString().slice(0, 10);
  const eighteenYearsAgo = new Date(
    new Date().setFullYear(new Date().getFullYear() - 18)
  )
    .toISOString()
    .slice(0, 10);

  // 7 days ago 
  const sevenDaysAgo = new Date(new Date().setDate(new Date().getDate() - 7))
    .toISOString()
    .slice(0, 10);

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-3xl font-bebas mb-6 text-center">Add New Player</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-1 font-medium">
            Profile Picture<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="profilePicture"
            type="file"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Name<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="name"
            placeholder="Name"
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${
              errors.name ? "border-red-500" : ""
            }`}
            required
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Date of Birth<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="dateOfBirth"
            type="date"
            max={eighteenYearsAgo}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Nationality<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="nationality"
            placeholder="Nationality"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Address Line One</label>
          <input
            name="addressLineOne"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Address Line Two</label>
          <input
            name="addressLineTwo"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <label className="block mb-1 font-medium">
              City<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="city"
              placeholder="City"
              value={formData.city}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
            {suggestedCities.length > 0 && (
              <ul className="absolute z-10 w-full bg-white shadow-md max-h-48 overflow-y-auto rounded">
                {suggestedCities.map((c) => (
                  <li
                    key={c.name}
                    onClick={() => handleCitySelect(c)}
                    className="p-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {c.name} ({c.postalCode})
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Postal Code<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Contact Number<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="contactNumber"
              placeholder="Contact Number"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-medium">
            License Serial Number<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="licenseSerialNumber"
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${
              errors.licenseSerialNumber ? "border-red-500" : ""
            }`}
            required
          />
          {errors.licenseSerialNumber && (
            <p className="text-red-500 text-sm mt-1">
              {errors.licenseSerialNumber}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-1 font-medium">
            License Card Image<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="licenseCardImage"
            type="file"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">
              Medical Issue Date<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="medicalIssueDate"
              type="date"
              onChange={handleChange}
              max={sevenDaysAgo}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Medical Due Date<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="medicalDueDate"
              type="date"
              value={formData.medicalDueDate}
              readOnly
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Medical Report Image<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="medicalReportImage"
            type="file"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Team<span className="text-red-500 ml-1">*</span>
          </label>
          <select
            name="team"
            value={formData.team}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">Select a Team</option>
            {teams.map((team) => (
              <option key={team._id} value={team._id}>
                {team.teamName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium">Sponsors</label>
          <input
            name="sponsors"
            placeholder="Comma separated"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Race Category<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            name="raceCategory"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Best Achievements</label>
          <input
            name="bestAchievements"
            placeholder="Comma separated"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Championship Names</label>
          <input
            name="championshipNames"
            placeholder="Comma separated"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block mb-1 font-medium">Races</label>
            <input
              name="numberOfRacesParticipated"
              type="number"
              min={0}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Trophies</label>
            <input
              name="numberOfTrophies"
              type="number"
              min={0}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">1st Places</label>
            <input
              name="numberOfFirstPlaces"
              type="number"
              min={0}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Total Prize</label>
            <input
              name="totalWinningPrizeAmount"
              type="number"
              min={0}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-medium">Highlight Photos</label>
          <input
            name="highlightPhotos"
            type="file"
            multiple
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Highlight Videos</label>
          <input
            name="highlightVideos"
            placeholder="YouTube URLs (comma separated)"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <SubmitButton type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </SubmitButton>
      </form>
    </div>
  );
};

export default AddNewPlayer;
