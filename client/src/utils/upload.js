import axios from "axios";

const upload = async (file) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "escraze");

  try {
    const uploadLink = import.meta.env.VITE_UPLOAD_LINK;
    if (!uploadLink) {
      console.warn("VITE_UPLOAD_LINK is missing. Skipping upload and using a placeholder.");
      return "https://images.pexels.com/photos/1133957/pexels-photo-1133957.jpeg?auto=compress&cs=tinysrgb&w=1600";
    }
    const res = await axios.post(uploadLink, data);

    const { url } = res.data;
    return url;
  } catch (err) {
    console.error("Upload failed... Using placeholder. Error is:", err);
    return "https://images.pexels.com/photos/1133957/pexels-photo-1133957.jpeg?auto=compress&cs=tinysrgb&w=1600";
  }
};

export default upload;
