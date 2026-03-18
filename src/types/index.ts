export interface User {
  _id: string;
  name: string;
  email: string;
  phoneNo?: string;
  isEmailVerified?: boolean;
  isEmailOtpEnabled?: boolean;
  is2FAEnabled?: boolean;
  profileImage?: string;
  role: string;
  transactionStatus?: boolean;
  hasTransactionPin?: string;
  balance?: UserBalance;
  createdAt?: string | null;
  referralCode?: string;
  lastLogin?: string | null;
  permissions?: string[];
  cenexchange?: string[];
  type?: string | ("user" | "centralized" | "decentralized")[];
  default?: "centralized" | "decentralized" | "user";
  routerAddress: string;
  symbol: string;
  balance0: number;
  symbol1: string;
  balance1: number;
  gasBalance:number;
  pair:any;
  ips?: string;
}
export interface UserBalance {
  total: number;
  available: number;
  processing: number;
  locked?: number;
}
// src/types/index.ts
// export interface User {
//   _id: string; // Add this
//   id: string;
//   name: string;
//   email: string;
//   phone: string;
//   isVerified: boolean;
//   hasTransactionPin: string;
//   referralCode: string;
//   phoneNo: string;
//   isEmailVerified: boolean;
//   is2FAEnabled: boolean;
//   profileImage: string;
//   loggedIn: boolean;
//   role: string;
//   transactionStatus: boolean; // Add this
//   balance: {
//     total: number;
//     available: number;
//     processing: number;
//   };
//   createdAt: string;
//   lastLogin: string;
//   result: {
//     createdAt: string;
//     referralCode: string;
//     referredUsers: User[];
//   };

// }

// export type UserType = "centralized" | "decentralized" | "user" | null;

// export interface AuthState {
//   userType: UserType;
//   token: string | null;
//   loading: boolean;
//   error: string | null;
//   loggedIn: boolean;
//   role:string|null;
//   successMessage:String|null;

// }
export type UserType = ("centralized" | "decentralized" | "user")[];

export interface AuthState {
  user: User | null;
  userType: UserType | null;
  userTypes: any[];
  userAllTypes: any;
  token: string | null;
  loading: boolean;
  error: string | null | any;
  blockError: string | null | any;

  loggedIn: boolean;
  role: string | null;
  successMessage: string | null;
  isEmailOtpEnabled: boolean;
  is2FAEnabled: boolean;

  // ✅ Additional fields from merged state
  loginHistory: any[];
  subuser: any | null;
  viewingOwnProfile: boolean;
  view2FA: boolean;
  viewEmailVerification: boolean;

  // manage IPs state (from MANAGE IP endpoint)
  manageIPs?: any[];
  manageIPsLoading?: boolean;
  manageIPsError?: string | null | any;
}
export interface UserState {
  user: User | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  viewingOwnProfile: boolean;
  view2FA: boolean;
  viewEmailVerification: boolean;
  loginHistory: any[];
}

//
// ✅ Interfaces
export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
  is2FAEnabled: boolean;
  profileImage: string;
  role: string;
  createdAt: string;
  referralCode: string;
  lastLogin: string;
}

export interface ProfileResponse {
  success: boolean;
  result: UserProfile;
  message: string;
}

export interface PortfolioPayload {
  userId?: string;
  [key: string]: any;
}

export interface PortfolioData {
  [key: string]: any;
}

export interface CreateSubuserPayload {
  name: string;
  email: string;
  password: string;
}

export interface Subuser {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  createdAt: string;
  status: string;
}

export interface SubuserResponse {
  success: boolean;
  message: string;
  result?: Subuser;
}
// change password
export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  result?: any;
}

export interface ChangePasswordState {
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

//Logout
export interface LogoutResponse {
  success: boolean;
  message: string;
}

//Login
export interface loginPayload {
  email: string;
  password: string;
}
export interface CheckUserResponse {
  success?: boolean;
  loggedIn: boolean;
  user?: User;
  message?: string;
}
export interface getSubuserResponse {
  success: boolean;
  result?: {
    _id: string;
    name: string;
    email: string;
    profileImage: string;
    role: string;
    type: string;
    createdAt: string;
  };
  message?: string;
}

// Create subuser
export interface SubUserPayload {
  name: String;
  email: String;
  type: String;
  password: String;
}
// Create bot
export interface Bot {
  name: string;
  email: string;
}

export interface BotState {
  loading: boolean;
  bot: Bot | null;
  error: string | null;
}
export interface UpdateBotResponse {
  success: boolean;
  result?: {
    _id: string;
    strategy: string;
    exchange: string;
    pair: string;
    status: string;
    orderSizeMin: number;
    orderSizeMax: number;
    piecesMin: number;
    piecesMax: number;
    intervalMin: number;
    intervalMax: number;
    priceDiffThreshold: number;
    spreadPercent: number;
    cancelTime: number;
    createdAt: number;
    updatedAt: number;
  };
  msg?: string;
}

export type CreateBotPayload =
  | CommonBotPayload
  | StrategicBotPayload
  | AIBotPayload;

// Common Bot Payload
export interface CommonBotPayload {
  exchange: string;
  pair: string;
  strategy: string;
  priceDiffThreshold: string;
  orderSizeMin: string;
  orderSizeMax: string;
  piecesMin: string;
  piecesMax: string;
  intervalMin: string;
  intervalMax: string;
}

// Strategic Bot Payload
export interface StrategicBotPayload {
  exchange: string;
  pair: string;
  strategy: string;
  config: {
    orderType: "limit" | "market";
    targetPrice: string | number;
    moneyLimit: string | number;
    totalMinutes: string | number;
    amountMin: string | number;
    amountMax: string | number;
    rangeMin: string | number;
    rangeMax: string | number;
    volatilityRatio: string | number;
  };
}

// AI Bot Payload
export interface AIBotPayload {
  strategy: "ammMode";
  exchange: string;
  pair: string;
  config: {
    investFunds: string;
    investToken: string;
    intervalSec: string;
    minPrice: string;
    maxPrice: string;
    sheetNumber: string;
    launchMode: "Immediate" | "Scheduled";
    startAt?: string; // Optional, required when launchMode is "Scheduled"
    note: string;
  };
}
export interface UpdateStatusResponse {
  success: boolean;
  msg?: string;
}
export interface GetBotPayload {
  exchange: string;
  pair: string;
  strategy: string;
  orderSizeMin: string;
  orderSizeMax: string;
  piecesMin: string;
  piecesMax: string;
  intervalMin: string;
  intervalMax: string;
  priceDiffThreshold: string;
}
export interface GetBotResponse {
  success: boolean;
  // result:
  msg?: string;
}
export interface createExchangePayload {
  exchange: string;
  api: string;
  secret: string;
  firstcoin:string;
  secondcoin:string;
}
export interface updateExchangePayload {
  id: string;
  exchange: string;
  api: string;
  secret: string;
  firstcoin: string;
  secondcoin: string;
}
export interface deleteExchangePayload {
  id: string;
  twoFaOtp: string;
  emailOtp: string;
}
export interface createExchangeResponse {
  success: boolean;
  msg?: string;
}

// Create subuser
// export interface UpdateStatusPayload {
//  id: string;
//     status: string;
// }
export interface GetUser {
  _id: string;
  name: string;
  email: string;
  profileImage: string;
  role: "user" | "admin" | string;
  type: ("centralized" | "decentralized" | "user")[];
  default?: "centralized" | "decentralized" | "user";
}
export interface GetUserProfileResponse {
  success: boolean;
  result: {
    _id: string;
    name: string;
    email: string;
    profileImage: string;
    role: "user" | "admin" | string;
    type: ("centralized" | "decentralized" | "user")[];
    default?: "centralized" | "decentralized" | "user";
    isEmailOtpEnabled: boolean;
    is2FAEnabled: boolean;
  };
  message: string;
}
// status verifyotp
export interface ApiResponse {
  success: boolean;
  result: User;
  message: string;
}

export interface StatusUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  emailotp: string | null;
  otpExpiresAt: string | null;
  isEmailVerified: boolean;
  userBlocked: boolean;
  loginAttempts: number;
  is2FAEnabled: boolean;
  twoFASecret: string | null;
  profileImage: string;
  role: string;
  permissions: string[];
  referredBy: string | null;
  type: UserType[];
  user_id: string | null;
  default: DefaultType;
  isEmailOtpEnabled: boolean;
  otpEmail: number;
  otpEmailExpiresAt: string | null;
  allowedIPs: string[];
  pendingIpVerifications: string[];
  createdAt: string;
  updatedAt: string;
  referralCode: string;
  __v: number;
  lastLogin: string;
  lockedUntil: string | null;
}

// Type definitions for better type safety
type DefaultType = "centralized" | "decentralized";

export interface getExchangeListResponse {
  success: boolean;
  result?: {
    _id: string;
    user_id: string;
    exchange: string;
    api: string;
    secret: string;
    createdAt: string;
    updatedAt: string;
  };
  data?: Array<{
    _id: string;
    user_id?: string;
    exchange: string;
    pair: string | string[];
    status: string;
    api?: string;
    secret?: string;
    createdAt?: string;
    updatedAt?: string;
  }>;
  message?: string;
}
// sendTabOtp
export interface SendTabOtpResponse {
  success: boolean;
  message: string;
  result: SendTabOtp;
}
export interface GetOtpResponse {
  success: boolean;
  message: string;
  result: SendTabOtp;
}

export interface SendTabOtp {
  _id: string;
  name: string;
  email: string;
  password: string;
  emailotp: string | null;
  otpExpiresAt: string | null;
  isEmailVerified: boolean;
  userBlocked: boolean;
  loginAttempts: number;
  is2FAEnabled: boolean;
  twoFASecret: string | null;
  profileImage: string;
  role: string;
  permissions: string[];
  referredBy: string | null;
  type: string[];
  user_id: string | null;
  default: string;
  isEmailOtpEnabled: boolean;
  otpEmail: number | null;
  otpEmailExpiresAt: string | null;
  allowedIPs: string[];
  pendingIpVerifications: any[];
  createdAt: string;
  updatedAt: string;
  referralCode: string;
  __v: number;
  lastLogin: string;
  lockedUntil: string | null;
}
// send Enable Otp
export interface SendEnableOtpResponse {
  success: boolean;
  message: string;
  result: SendEnableOtpResult;
}

export interface SendEnableOtpResult {
  _id: string;
  name: string;
  email: string;
  password: string;
  emailotp: string | null;
  otpExpiresAt: string | null;
  isEmailVerified: boolean;
  userBlocked: boolean;
  loginAttempts: number;
  is2FAEnabled: boolean;
  twoFASecret: string | null;
  profileImage: string;
  role: string;
  permissions: string[];
  referredBy: string | null;
  type: string[];
  user_id: string | null;
  default: string;
  isEmailOtpEnabled: boolean;
  otpEmail: number | null;
  otpEmailExpiresAt: string | null;
  allowedIPs: string[];
  pendingIpVerifications: any[];
  createdAt: string;
  updatedAt: string;
  referralCode: string;
  __v: number;
  lastLogin: string;
  lockedUntil: string | null;
}
// disbale email otp
export interface DisableEmailOtpResponse {
  success: boolean;
  message: string;
  result: DisableEmailOtpResult;
}

export interface DisableEmailOtpResult {
  _id: string;
  name: string;
  email: string;
  password: string;
  emailotp: string | null;
  otpExpiresAt: string | null;
  isEmailVerified: boolean;
  userBlocked: boolean;
  loginAttempts: number;
  is2FAEnabled: boolean;
  twoFASecret: string | null;
  profileImage: string;
  role: string;
  permissions: string[];
  referredBy: string | null;
  type: string[];
  user_id: string | null;
  default: string;
  isEmailOtpEnabled: boolean;
  otpEmail: number | null;
  otpEmailExpiresAt: string | null;
  allowedIPs: string[];
  pendingIpVerifications: any[];
  createdAt: string;
  updatedAt: string;
  referralCode: string;
  __v: number;
  lastLogin: string;
  lockedUntil: string | null;
}

//

//AMM BOT

export interface CreateRobotResponse {
  success: boolean;
  message: string;
  error?: string;
}

// Create subuser
export interface CreateRobotPayload {
  category: string;
  name: string;
  description: string;
  type: string;
  parameters: {
    singleTradingVolumeMin: number;
    singleTradingVolumeMax: number;
    timeIntervalMin: number;
    timeIntervalMax: number;
    gasPrice: number;
    gasLimit: number;
    slippage: number;
    Consolidated_Balance: boolean;
  };
  status: boolean;
  // readStatus: boolean;
}

export interface GetRobotResponse {
  success: boolean;
  message: string;
  result:Bot;
  // error?: string;
}
// Robots config status (boolean switch)
export type RobotBooleanStatus = boolean;
export type BotStatus = "Running" | "Paused" | "Stopped";

export type BotCategory = "commonbot" | "strategybot" | "aibot";

export interface CommonBotConfig {
  priceDiffThreshold: number;
  orderSizeMin: number;
  orderSizeMax: number;
  piecesMin: number;
  piecesMax: number;
  intervalMin: number;
  intervalMax: number;
}

export interface Bot {
  _id: string;
  user_id: string;
  strategy: string;
  exchange: string;
  category: BotCategory;
  pair: string;
  status: BotStatus;
  spreadPercent?: number;
  cancelTime?: number;
  config: CommonBotConfig;
  createdAt: string;
  updatedAt: string;
  stopReason?: string;
  runtime?: number; // Added from UI runtime ticker
}
export interface GetRobotPayload {
  category: string;
  type: string;

  // error?: string;
}
export interface UpdateStatusResponse {
  success: boolean;
  message: string;
  result: {
    category: string;
    name: string;
    description: string;
    type: string;
    parameters: {
      singleTradingVolumeMin: number;
      singleTradingVolumeMax: number;
      timeIntervalMin: number;
      timeIntervalMax: number;
      gasPrice: number;
      gasLimit: number;
      slippage: number;
      Consolidated_Balance: boolean;
    };
  };
  // error?: string;
}
// export type BotStatus = "Running" | "Paused" | "Stopped";
export interface UpdateStatusPayload {
  id: string;
  status: BotStatus|any;
  // error?: string;
}
export interface RobotUpdateStatusPayload {
  id: string;
  status: boolean|any;
}

// Login History
// Add proper typing for loginHistory params
// export interface LoginHistoryParams {
//   page: number;
//   limit: number;
//   search?: string;
// }
// In your userSlice.ts or types file, update LoginHistoryParams:
export interface LoginHistoryFilters {
  email?: string;
  ip?: string;
  browser?: string;
  os?: string;
  createdAt?: string;
  reason?: string;
}

export interface LoginHistoryParams {
  page: number;
  limit: number;
  search: LoginHistoryFilters | string;
}

export interface MeasurementPayload {
  amount: number | number[];
  gasLimit: string;
  gasPrice: string;
  slippage: string;
  type: number;
  emailOtp: string;
}
export interface getRecordSwapPayload {
  page: number;
  limit: number;
  search?: string|any;
}

export interface priceResponse {
  success: boolean;
  result: number;
  message: string;
}
export interface changeWalletResponse {
  success: boolean;
  result: [
    {
      address: string;
      createdAt: string;
      updatedAt: string;
      primary: boolean;
      privateKey: string;
      // balance:number;
      _id: string;
    }
  ];
  message: string;
}
export interface WalletAddressResponse {
  success: boolean;
  result: string;
  message: string;
}
export interface BotRecordSwapPayload {
  page: number;
  limit: number;
  search?: string;
}
export interface BotRecordSwapResponse {
  success: boolean;
  result: string;
  message: string;
}
export interface getExchangeListPayload {
  page: number;
  limit: number;
  search?: string;
}