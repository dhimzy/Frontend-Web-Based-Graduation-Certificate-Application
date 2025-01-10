import { AxiosService } from "@/utils/axios";

export class API {
  private axios = new AxiosService();

  public async login(params: API.LoginParams) {
    console.log("aman")
    return await this.axios.post<API.LoginResult>('/login', params);
  }

}
