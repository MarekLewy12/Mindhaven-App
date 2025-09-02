import axiosInstance from "./axiosInstance";

export const logActivity = async (activity_type, activity_data = null) => {
  return axiosInstance.post("/analytics/log/", {
    activity_type,
    activity_data,
  });
};

