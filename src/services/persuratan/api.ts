import { AxiosService } from '@/utils/axios';

export class API {
  private axios = new AxiosService();

  public async login(params: API.LoginParams) {
    return await this.axios.post<API.LoginResult>('/login', params);
  }

  public async currentUser() {
    return await this.axios.get<any>('/currentUser');
  }
}
