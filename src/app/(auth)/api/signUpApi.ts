import axios from 'axios';


export interface IndustryType {
  industryId: number;
  industryName: string;
}

export async function fetchIndustryTypes(): Promise<IndustryType[]> {
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_HRMS_API_URL}/organizational-profile/fetchindustrytype`
    );

    if (response.data.result?.status === 'success') {
      return response.data.result.data;
    } else {
      throw new Error(response.data?.message || 'Failed to fetch industries');
    }
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Network error while fetching industries'
    );
  }
}

