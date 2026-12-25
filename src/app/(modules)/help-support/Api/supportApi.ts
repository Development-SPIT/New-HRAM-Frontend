import axios from "axios";

export const submitSupportTicket = async (formData: FormData) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/support/support-tickets`;

    const response = await axios.post(apiUrl, formData, {
      withCredentials: true,
      headers: {
        "Content-Type": "multipart/form-data", // important!
      },
    });

    return response.data;
  } catch (error: any) {
    console.error("Support Ticket Error:", error);
    throw error.response?.data || { message: "Failed to submit ticket" };
  }
};


export const submitSupportMessage = async (payload: any) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/support/send-messages`;

    const response = await axios.post(apiUrl, payload, {
      withCredentials: true, // send cookies if needed
      headers: {},
    });

    return response.data;
  } catch (error: any) {
    console.error("Support Message Error:", error);
    throw error.response?.data || { message: "Failed to submit message" };
  }
};

export const getSupportTickets = async (params: {
  status?: string;
  period?: string;
  page?: number;
  limit?: number;
}) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/support/tickets`;

    const response = await axios.get(apiUrl, {
      params, // 👈 sends filters to backend
      withCredentials: true,
      headers: {},
    });

    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Failed to load tickets" };
  }
};

export const getSingleSupportTicket = async (ticketId: number | string) => {
  if (!ticketId) throw { message: "ticketId is required" };

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/support/get-single-ticket`;

    const response = await axios.get(apiUrl, {
      params: { ticket_id: ticketId },
      withCredentials: true,
      headers: {},
    });

    return response.data; // {status, message, data}
  } catch (error: any) {
    throw error.response?.data || { message: "Failed to fetch ticket" };
  }
};

