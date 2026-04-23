// Mock Data Service for Banking System Demo
// This replaces the backend API with static data for a complete working demo

// Demo user data
const DEMO_USERS = [
  {
    id: 1,
    username: 'demo_user',
    email: 'demo@bankingsystem.com',
    password: 'demo123',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+1 234 567 8900',
    city: 'New York',
    country: 'USA',
    postalCode: '10001',
    address: '123 Banking Street, Financial District',
    aboutMe: 'Welcome to the Banking System Demo! This is a professional banking dashboard for managing accounts, transactions, and budgets.'
  }
];

// Demo bank accounts
let DEMO_ACCOUNTS = [
  {
    id: 1,
    userId: 1,
    username: 'demo_user',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    firstName: 'John',
    lastName: 'Doe',
    mobileNumber: '+1 234 567 8900',
    age: '35',
    gender: 'Male',
    panCardNumber: 'ABCDE1234F',
    address: '123 Banking Street',
    city: 'New York',
    country: 'USA',
    postalCode: '10001',
    balance: 125000.50,
    createdAt: '2024-01-15'
  },
  {
    id: 2,
    userId: 1,
    username: 'demo_user',
    accountNumber: '9876543210',
    bankAccount: 'SBI Bank',
    account: 'Current Account',
    firstName: 'John',
    lastName: 'Doe',
    mobileNumber: '+1 234 567 8900',
    age: '35',
    gender: 'Male',
    panCardNumber: 'ABCDE1234F',
    address: '123 Banking Street',
    city: 'New York',
    country: 'USA',
    postalCode: '10001',
    balance: 75500.00,
    createdAt: '2024-02-20'
  }
];

// Demo transaction history
let DEMO_TRANSACTIONS = [
  {
    _id: '1',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    amount: 50000,
    date: '2024-03-01',
    description: 'Salary Credit',
    category: 'Deposit',
    transactionType: 'Credit'
  },
  {
    _id: '2',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    amount: 5000,
    date: '2024-03-05',
    description: 'Grocery Shopping',
    category: 'Groceries',
    transactionType: 'Debit'
  },
  {
    _id: '3',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    amount: 15000,
    date: '2024-03-10',
    description: 'House Rent Payment',
    category: 'House Rent',
    transactionType: 'Debit'
  },
  {
    _id: '4',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    amount: 2500,
    date: '2024-03-12',
    description: 'Movie Night',
    category: 'Movie',
    transactionType: 'Debit'
  },
  {
    _id: '5',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    amount: 8000,
    date: '2024-03-15',
    description: 'Online Shopping',
    category: 'Shopping',
    transactionType: 'Debit'
  },
  {
    _id: '6',
    accountNumber: '1234567890',
    bankAccount: 'SBI Bank',
    account: 'Saving Account',
    amount: 25000,
    date: '2024-03-20',
    description: 'Freelance Payment',
    category: 'Deposit',
    transactionType: 'Credit'
  },
  {
    _id: '7',
    accountNumber: '9876543210',
    bankAccount: 'SBI Bank',
    account: 'Current Account',
    amount: 30000,
    date: '2024-03-02',
    description: 'Business Income',
    category: 'Deposit',
    transactionType: 'Credit'
  },
  {
    _id: '8',
    accountNumber: '9876543210',
    bankAccount: 'SBI Bank',
    account: 'Current Account',
    amount: 12000,
    date: '2024-03-08',
    description: 'Office Supplies',
    category: 'Shopping',
    transactionType: 'Debit'
  },
  {
    _id: '9',
    accountNumber: '9876543210',
    bankAccount: 'SBI Bank',
    account: 'Current Account',
    amount: 4500,
    date: '2024-03-14',
    description: 'Team Lunch',
    category: 'Groceries',
    transactionType: 'Debit'
  },
  {
    _id: '10',
    accountNumber: '9876543210',
    bankAccount: 'SBI Bank',
    account: 'Current Account',
    amount: 50000,
    date: '2024-03-25',
    description: 'Project Payment',
    category: 'Deposit',
    transactionType: 'Credit'
  }
];

// Helper function to simulate API delay
const simulateDelay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Generate JWT-like token for demo
const generateToken = (user) => {
  const payload = {
    username: user.username,
    email: user.email,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  // Simple base64 encoding for demo (not secure, just for demo purposes)
  return btoa(JSON.stringify({ header: { alg: 'HS256' }, payload }));
};

// Decode demo token
const decodeToken = (token) => {
  try {
    const decoded = JSON.parse(atob(token));
    return decoded.payload;
  } catch {
    return null;
  }
};

// Get current user from localStorage token
const getCurrentUser = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) return null;
  return DEMO_USERS.find(u => u.username === payload.username);
};

// Mock API Service
const MockDataService = {
  // Authentication
  login: async (data) => {
    await simulateDelay();
    const { email, password } = data;
    const user = DEMO_USERS.find(u => u.email === email && u.password === password);
    
    if (!user) {
      throw { response: { data: { message: 'Invalid email or password. Try: demo@bankingsystem.com / demo123' } } };
    }
    
    const token = generateToken(user);
    return { data: { token, user } };
  },

  // Registration
  register: async (data) => {
    await simulateDelay();
    const { email, username } = data;
    
    if (DEMO_USERS.find(u => u.email === email)) {
      throw { response: { data: { message: 'Email already registered' } } };
    }
    
    const newUser = {
      id: DEMO_USERS.length + 1,
      ...data,
      firstName: '',
      lastName: '',
      phone: '',
      city: '',
      country: '',
      postalCode: '',
      address: '',
      aboutMe: ''
    };
    
    DEMO_USERS.push(newUser);
    const token = generateToken(newUser);
    return { data: { token, user: newUser, message: 'Registration successful!' } };
  },

  // Profile Management
  profile: async (data) => {
    await simulateDelay();
    const user = getCurrentUser();
    if (!user) throw { response: { data: { message: 'User not found' } } };
    
    Object.assign(user, data);
    return { data: { message: 'Profile updated successfully!', user } };
  },

  getprofile: async (data) => {
    await simulateDelay();
    const user = DEMO_USERS.find(u => u.username === data.username);
    if (!user) throw { response: { data: { message: 'User not found' } } };
    return { data: user };
  },

  // Account Management
  createaccount: async (data) => {
    await simulateDelay();
    const user = getCurrentUser();
    if (!user) throw { response: { data: { message: 'Please login first' } } };
    
    const newAccount = {
      id: DEMO_ACCOUNTS.length + 1,
      userId: user.id,
      username: user.username,
      accountNumber: data.accountNumber || String(Math.floor(1000000000 + Math.random() * 9000000000)),
      bankAccount: data.bankAccount || 'SBI Bank',
      account: data.account || 'Saving Account',
      firstName: data.firstName,
      lastName: data.lastName,
      mobileNumber: data.mobileNumber,
      age: data.age,
      gender: data.gender,
      panCardNumber: data.panCardNumber,
      address: data.address,
      city: data.city,
      country: data.country,
      postalCode: data.postalCode,
      balance: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    DEMO_ACCOUNTS.push(newAccount);
    return { data: { message: 'Account created successfully!', account: newAccount } };
  },

  getaccount: async (data) => {
    await simulateDelay();
    const accounts = DEMO_ACCOUNTS.filter(a => a.username === data.username);
    return { data: accounts };
  },

  getaccountupdate: async (data) => {
    await simulateDelay();
    const account = DEMO_ACCOUNTS.find(a => a.accountNumber === data.accountNumber);
    if (!account) throw { response: { data: { message: 'Account not found' } } };
    
    Object.assign(account, data);
    return { data: { message: 'Account updated successfully!', account } };
  },

  // Deposit/Withdrawal
  getaccountNumber: async (data) => {
    await simulateDelay();
    const user = getCurrentUser();
    if (!user) throw { response: { data: { message: 'Please login first' } } };
    
    const account = DEMO_ACCOUNTS.find(
      a => a.username === user.username && 
           a.bankAccount === data.bankAccount && 
           a.account === data.selectedBankAccount
    );
    
    if (!account) {
      throw { response: { data: { message: 'Account not found for this user' } } };
    }
    
    return { 
      data: { 
        accountNumber: account.accountNumber, 
        bankAccount: account.bankAccount,
        amount: account.balance
      } 
    };
  },

  deposit: async (data) => {
    await simulateDelay();
    const account = DEMO_ACCOUNTS.find(a => a.accountNumber === data.accountNumber);
    if (!account) throw { response: { data: { message: 'Account not found' } } };
    
    const amount = parseFloat(data.amount);
    const isDeposit = data.category === 'Deposit';
    
    if (!isDeposit && account.balance < amount) {
      throw { response: { data: { message: 'Insufficient balance' } } };
    }
    
    // Update balance
    if (isDeposit) {
      account.balance += amount;
    } else {
      account.balance -= amount;
    }
    
    // Create transaction record
    const transaction = {
      _id: String(DEMO_TRANSACTIONS.length + 1),
      accountNumber: data.accountNumber,
      bankAccount: data.bankAccount,
      account: data.account,
      amount: amount,
      date: data.date,
      description: data.description,
      category: data.category,
      transactionType: isDeposit ? 'Credit' : 'Debit'
    };
    
    DEMO_TRANSACTIONS.push(transaction);
    return { data: { message: `${isDeposit ? 'Deposit' : 'Payment'} successful!`, transaction } };
  },

  // Transaction History
  getTransaction: async (data) => {
    await simulateDelay();
    const user = getCurrentUser();
    if (!user) throw { response: { data: { message: 'Please login first' } } };
    
    const account = DEMO_ACCOUNTS.find(
      a => a.username === user.username && 
           a.bankAccount === data.bankAccount && 
           a.account === data.selectedBankAccount
    );
    
    if (!account) {
      throw { response: { data: { message: 'Account not found' } } };
    }
    
    return { 
      data: { 
        accountNumber: account.accountNumber, 
        bankAccount: account.bankAccount,
        amount: account.balance
      } 
    };
  },

  getTransactionHistory: async (data) => {
    await simulateDelay();
    const user = getCurrentUser();
    if (!user) throw { response: { data: { message: 'Please login first' } } };
    
    const account = DEMO_ACCOUNTS.find(
      a => a.username === user.username && 
           a.bankAccount === data.bankAccount && 
           a.account === data.account
    );
    
    if (!account) {
      throw { response: { data: { message: 'Account not found' } } };
    }
    
    const transactions = DEMO_TRANSACTIONS.filter(
      t => t.accountNumber === account.accountNumber
    );
    
    return { data: transactions };
  },

  // Dashboard Stats
  getDashboardStats: async () => {
    await simulateDelay();
    const user = getCurrentUser();
    if (!user) throw { response: { data: { message: 'Please login first' } } };
    
    const userAccounts = DEMO_ACCOUNTS.filter(a => a.username === user.username);
    const totalBalance = userAccounts.reduce((sum, a) => sum + a.balance, 0);
    
    const userTransactions = DEMO_TRANSACTIONS.filter(
      t => userAccounts.some(a => a.accountNumber === t.accountNumber)
    );
    
    const totalDeposits = userTransactions
      .filter(t => t.transactionType === 'Credit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalWithdrawals = userTransactions
      .filter(t => t.transactionType === 'Debit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      data: {
        totalBalance,
        totalDeposits,
        totalWithdrawals,
        accountCount: userAccounts.length,
        transactionCount: userTransactions.length,
        recentTransactions: userTransactions.slice(-5).reverse()
      }
    };
  },

  // Get account details by account number
  getAccountDetails: async (accountNumber) => {
    await simulateDelay();
    const account = DEMO_ACCOUNTS.find(a => a.accountNumber === accountNumber);
    if (!account) throw { response: { data: { message: 'Account not found' } } };
    return { data: account };
  },

  // Delete account
  deleteAccount: async (accountNumber) => {
    await simulateDelay();
    const index = DEMO_ACCOUNTS.findIndex(a => a.accountNumber === accountNumber);
    if (index === -1) throw { response: { data: { message: 'Account not found' } } };
    
    // Remove associated transactions
    DEMO_TRANSACTIONS = DEMO_TRANSACTIONS.filter(t => t.accountNumber !== accountNumber);
    
    // Remove account
    DEMO_ACCOUNTS.splice(index, 1);
    return { data: { message: 'Account deleted successfully!' } };
  }
};

export default MockDataService;
