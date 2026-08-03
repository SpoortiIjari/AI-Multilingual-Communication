import api from "./api";

export const getCampaigns = async () => {
    const response = await api.get("/campaign/");
    return response.data;
};

export const createCampaign = async (campaign) => {
    const response = await api.post("/campaign/", campaign);
    return response.data;
};

export const updateCampaign = async (id, campaign) => {
    const response = await api.put(`/campaign/${id}`, campaign);
    return response.data;
};

export const deleteCampaign = async (id) => {
    const response = await api.delete(`/campaign/${id}`);
    return response.data;
};

export const updateCampaignStatus = async (id, status) => {
    const response = await api.patch(`/campaign/${id}/status`, {
        status
    });

    return response.data;
};