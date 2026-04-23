// Rootservice - Banking System API Service
// Using MockDataService for complete offline demo functionality

import MockDataService from "./MockDataService";

// Export all mock service methods
export default {
  register: MockDataService.register,
  login: MockDataService.login,
  profile: MockDataService.profile,
  getprofile: MockDataService.getprofile,
  createaccount: MockDataService.createaccount,
  getaccountupdate: MockDataService.getaccountupdate,
  getaccount: MockDataService.getaccount,
  getTransactionHistory: MockDataService.getTransactionHistory,
  getaccountNumber: MockDataService.getaccountNumber,
  deposit: MockDataService.deposit,
  getTransaction: MockDataService.getTransaction,
  getDashboardStats: MockDataService.getDashboardStats,
  getAccountDetails: MockDataService.getAccountDetails,
  deleteAccount: MockDataService.deleteAccount
};
