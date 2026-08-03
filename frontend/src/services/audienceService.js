import api from "./api";

export const getAudience = async () => {
    const response = await api.get("/audience/");
    return response.data;
};

export const createAudience = async (audience) => {
    const response = await api.post("/audience/", audience);
    return response.data;
};

export const updateAudience = async (id, audience) => {
    const response = await api.put(`/audience/${id}`, audience);
    return response.data;
};

export const deleteAudience = async (id) => {
    const response = await api.delete(`/audience/${id}`);
    return response.data;
};