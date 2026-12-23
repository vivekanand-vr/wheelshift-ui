/** Entry of the employee picker. Has no contact details, so any role may load it. */
export interface EmployeeLookup {
  id: number;
  name: string;
  position?: string;
  status: string;
  roles: string[];
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  joinDate: string;
  status: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}
