import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { setAxiosInterceptors } from "../hooks/setAxiosInterceptors";
import {
  BotRecordSwapPayload,
  BotRecordSwapResponse,
  changeWalletResponse,
  CheckUserResponse,
  createExchangePayload,
  createExchangeResponse,
  CreateRobotPayload,
  CreateRobotResponse,
  deleteExchangePayload,
  DisableEmailOtpResponse,
  GetBotResponse,
  getExchangeListResponse,
  GetOtpResponse,
  getRecordSwapPayload,
  GetRobotPayload,
  GetRobotResponse,
  getSubuserResponse,
  GetUserProfileResponse,
  LoginHistoryParams,
  MeasurementPayload,
  SendEnableOtpResponse,
  SendTabOtpResponse,
  StatusUser,
  SubUserPayload,
  SubuserResponse,
  UpdateBotResponse,
  updateExchangePayload,
  UpdateStatusPayload,
  UpdateStatusResponse,
  User,
  UserProfile,
  WalletAddressResponse,
} from "../types";

// Environment variables
const USER_BASE_URL = import.meta.env.VITE_BACKEND_URL;
const MM_BOT_BASE_URL = import.meta.env.VITE_MM_BACKEND_URL;
const AMM_BOT_BASE_URL = import.meta.env.VITE_AMM_BACKEND_URL;
// ReCAPTCHA site key
export const recaptchaSiteKey = "6LfV3vIrAAAAAFuUjjoxhNQn9cVBO8ULIkRoQAsj";

class ApiService {
  private api: AxiosInstance;

  constructor(baseURL: string) {
    this.api = axios.create({
      baseURL,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout: 30000,
      withCredentials: true,
    });

    // Apply shared interceptors
    setAxiosInterceptors(this.api);
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.get<T>(url, config);
    return response.data;
  }

  async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.api.post<T>(url, data, {
      ...config,
      headers: { "Content-Type": "application/json", ...config?.headers },
    });

    return response.data;
  }

  async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.api.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.delete<T>(url, config);
    return response.data;
  }
}

// --------------------
// API Instances
// --------------------
const userApiService = new ApiService(USER_BASE_URL);
const mmBotApiService = new ApiService(MM_BOT_BASE_URL);
const ammBotApiService = new ApiService(AMM_BOT_BASE_URL);

// --------------------
// Types
// --------------------
interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: any;
  code?: string;
  tempToken?: string;
  remaining?: number;
}

interface MessageResponse {
  success: boolean;
  message: string;
}

interface VerifyIpResponse {
  success: boolean;
  verified: boolean;
  message: string;
}

// --------------------
// Auth API
// --------------------
export const authApi = {
  login: (data: { email: string; password: string }): Promise<AuthResponse> =>
    userApiService.post<AuthResponse>("/auth/login", {
      email: data.email.trim().toLowerCase(),
      password: data.password,
    }),
  register: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    referralCode: string;
    captchaToken: string;
  }): Promise<MessageResponse> =>
    userApiService.post<MessageResponse>("/auth/register", {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phoneNo: data.phone.trim(),
      password: data.password,
      referralCode: data.referralCode,
      captchaToken: data.captchaToken,
    }),
  verifyOtp: (data: { email: string; otp: string }) =>
    userApiService.post<AuthResponse>("/auth/verifyLoginOtp", {
      email: data.email.trim().toLowerCase(),
      otp: data.otp,
    }),
  verifyLogin2FA: (data: { tempToken: string; twoFAToken: string }) =>
    userApiService.post<AuthResponse>("/auth/verifyLogin2FA", {
      tempToken: data.tempToken,
      twoFAToken: data.twoFAToken,
    }),
  checkUser: (): Promise<CheckUserResponse> =>
    userApiService.get<CheckUserResponse>("/user/check"),
  forgotPassword: (email: string) =>
    userApiService.post<MessageResponse>("/auth/forgot", { email }),
  resetPassword: (data: { token: string; password: string }) =>
    userApiService.post<MessageResponse>("/auth/reset", data),
  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    userApiService.post<MessageResponse>("/auth/change-password", data),
  verifyIp: (token: string) =>
    userApiService.get<VerifyIpResponse>(`/auth/verify-ip/?token=${token}`),
  logout: () => userApiService.get<MessageResponse>("/user/logout"),
  resendOtp: (data: { email: string }) =>
    userApiService.post<MessageResponse>("/auth/resendOtp", data),
  getUserProfile: () =>
    userApiService.get<GetUserProfileResponse>("/user/getUserProfileStatus"),
  sendEnableOtp: (data: { twoFaCode: string }) =>
    userApiService.post<SendEnableOtpResponse>("/user/enableEmailOtp", data),
  disableOtp: (data: { twoFaCode: string }) =>
    userApiService.post<DisableEmailOtpResponse>("/user/disableEmailOtp", data),
  verifyEmailOtp: (data: { otp: string; type: string }) =>
    userApiService.post("/user/verifyEmailOtp", data),
  sendTabStatusOtp: () =>
    userApiService.get<SendTabOtpResponse>("/user/sendEmailOtp"),
  getOtp: (data: { type: string }) => userApiService.post<GetOtpResponse>("/auth/getotp", data),
  verifyTabStatusVerifyOtp: (data: {
    otp: string | null;
    status: string | null;
  }) => userApiService.post<StatusUser>("/user/statusVerifyOtp", data),
  enable2FA: () => userApiService.get("/auth/enable2FA"),

  verifyEnable2FA: (payload: { token: string }) =>
    userApiService.post("/auth/verifyEnable2FA", payload),

  disable2FA: (payload: { token: string }) =>
    userApiService.post("/auth/disable2FA", payload),
};

export const userApi = {
  getProfile: () => userApiService.get<UserProfile>("/user/profile"),
  getReferralHistory: () =>
    userApiService.get<User>("/user/get-user-referal-users"),

  updateProfile: (data: {
    name: string;
    phoneNo: string;
    twoFaOtp: string;
    emailOtp: string;
  }) =>
    userApiService.post<{ message: string; user: User }>(
      "/user/updateProfile",
      data,
    ),

  updateImage: (data: FormData) =>
    userApiService.post<{ message: string; user: User }>(
      "/user/user-image-upload",
      data,
    ),

  loginHistoryListApi: (payload: LoginHistoryParams) => {
    return userApiService.post("/user/getUserloginAccess", payload);
  },
};

export const CreateRobotApi = {
  createRobot: (payload: CreateRobotPayload) =>
    userApiService.post<CreateRobotResponse>(
      "/user/createAndUpdateRobot",
      payload,
    ),
  GetRobot: (payload: GetRobotPayload) =>
    userApiService.post<GetRobotResponse>("/user/getUserBasedRobots", payload),

  UpdateStatus: (payload: UpdateStatusPayload) =>
    userApiService.post<UpdateStatusResponse>(
      "/user/updateStatusRobot",
      payload,
    ),
  getBotRecordSwap: (payload: BotRecordSwapPayload) =>
    userApiService.post<BotRecordSwapResponse>(
      "/user/getBotRecordSwap",
      payload,
    ),
};

// --------------------
// SubUser API (User backend)
// --------------------
export const SubUserApi = {
  createSubUser: (payload: SubUserPayload) =>
    userApiService.post<SubuserResponse>("/user/createsubuser", payload),
  getSubuser: () =>
    userApiService.get<getSubuserResponse>("/user/getUserBasedSubUser"),
};
export const botApi = {
  createExchange: (payload: createExchangePayload) =>
    userApiService.post<createExchangeResponse>("/user/createAPI", payload),
  updateExchange: (payload: updateExchangePayload) =>
    userApiService.post<createExchangeResponse>(
      "/user/updateExchangeAPI",
      payload,
    ),
  deleteExchange: (payload: deleteExchangePayload) =>
    userApiService.post<createExchangeResponse>(
      "/user/deleteExchangeAPI",
      payload,
    ),
  exchangeList: (payload: any) =>
    userApiService.post<getExchangeListResponse>("/user/getUserAPIs", payload),
  getWallat: () => userApiService.post<any>("/user/getWallat"),
  changewalletto: (payload: any) =>
    userApiService.post<any>(`/user/changeWalletto`, payload),
};

// --------------------
// Bot API (MM backend)
// --------------------
export const MMBots = {
  createBot: (payload: any) =>
    mmBotApiService.post<UpdateBotResponse>("/strategySettings", payload),
  priceChartData: (payload: any) =>
    userApiService.post<UpdateBotResponse>("/user/priceChartData", payload),
  priceVolumeData: (payload: any) =>
    userApiService.post<UpdateBotResponse>("/user/volumeChartData", payload),
  updateBot: (payload: any) =>
    mmBotApiService.post<UpdateBotResponse>("/updateStrategySettings", payload),

  getBot: () => mmBotApiService.post<GetBotResponse>("/getAllStrategySettings"),

  getBotOrders: (payload: any) =>
    userApiService.post<GetBotResponse>("/user/getBotOrders", payload),

  UpdateStatus: (payload: UpdateStatusPayload) =>
    mmBotApiService.post<UpdateStatusResponse>("/activeBot", payload),

  updateBotStopReasonStatus: (payload: { id: string; stopReasonStatus: boolean }) =>
    mmBotApiService.post<UpdateStatusResponse>("/updateBotStopReasonStatus", payload),

  updateBotStatus: (payload: { strategy: string; status: string }) =>
    mmBotApiService.post<UpdateStatusResponse>("/updateBotStatus", payload),

  getNotifications: () => userApiService.post("/user/mmNotification", {}),

  readNotification: (id: string) =>
    userApiService.post("/user/mmReadNotification", { id }),

  readAllNotification: (payload?: any) =>
    userApiService.post("/user/mmReadNotification", payload),
};
// -------------------------
// AMM Bot API (AMM backend)
// -------------------------
export const AMMBots = {
  getProfile: () => ammBotApiService.get("/profile"),
  createBot: (data: { name: string; email: string }) =>
    ammBotApiService.post("/profile", data),
  balanceAddressArray: (payLoad: any) =>
    userApiService.post<changeWalletResponse>(
      "/user/balanceAddressArray",
      payLoad,
    ),

  changeWalletAddress: (data: any) =>
    userApiService.post<WalletAddressResponse>(
      "user/changeWalletAddress",
      data,
    ),
  getNotifications: () => userApiService.get("/user/notifications"),

  readNotification: (id: string) =>
    userApiService.post("/user/read", { noteid: id }),

  readAllNotification: () => userApiService.post("/user/readall"),

  withdraw: (data: any, config = {}) =>
    userApiService.post<WalletAddressResponse>("user/withdraw", data, config),
};
export const MeasurementAMM = {
  getPrice: () => userApiService.get("/user/getPrice"),
  Measurement: (data: MeasurementPayload) =>
    userApiService.post("/user/manualTrade", data),

  getRecordSwap: (data: getRecordSwapPayload) =>
    userApiService.post("/user/getRecordSwap", data),
};
export const DynamicBot = {
  getBotDetails: (type: string) => {
    return userApiService.post("/user/getUserBotTemplate", { type });
  },
};
export const adminApi = {
  getAllUser: () => userApiService.get("/user/getAllUsersData"),
};
