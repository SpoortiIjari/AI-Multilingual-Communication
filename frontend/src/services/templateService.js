import api from "./api";

export const getTemplates = async () => {
    const response = await api.get("/templates/");
    return response.data;
};