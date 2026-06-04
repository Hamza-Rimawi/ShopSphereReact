export type Customer = {
  customerID: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  username: string;
  balance: number;
  role: boolean;
  createdDate: string;
  isActive: boolean;
};
export type CustomerUpdate = {
  name: string;
  email: string;
  phone: string;
  address: string;
  username: string;
};
export type CustomerRegister = {
  name: string;
  email: string;
  phone: string;
  address: string;
  username: string;
  password: string;
};
export type ChangeUserPasswordData = {
  currentPassword: string;
  newPassword: string;
};
export type UserCotextType = {
  user: Customer | undefined;
  login: (customer: Customer) => void;
  logout: () => void;
  updateUser: (updatedData: CustomerUpdate) => void;
  updateUserBalance: (balance: number) => void;
};
export type GetallCustomerRequest = {
  pageNumber: number;
  rowsLength: number;
  searchTerm: string|null;
  searchColumn: string|null;
  sortBy: string;
  sortOrder: string;
};
