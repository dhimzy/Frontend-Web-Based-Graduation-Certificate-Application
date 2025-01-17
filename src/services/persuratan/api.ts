import { AxiosService } from '@/utils/axios';


export interface SuratData {
  id: string;
  no_surat: string;
  perihal: string;
  status: string;
}

interface ApiResponse {
  data: SuratData[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export class API {
  private axios = new AxiosService();

  public async login(params: API.LoginParams) {
    return await this.axios.post<API.LoginResult>('/login', params);
  }

  public async currentUser() {
    return await this.axios.get<any>('/currentUser');
  }

  public async getPengajuanByNIM(nim : string) {
    return await this.axios.get<any>axios.get<ApiResponse>(
      `http://localhost:3077/v1/pengajuan/pemohon/${userId}`,
      {
        params: {
          page: params.page,
          size: params.size,
        },
      }
    );
  }
}
