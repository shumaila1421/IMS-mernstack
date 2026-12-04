// Poore project ke fixed strings ek hi jagah. Typo se bachne ke liye
// "admin" ya "Paid" seedha likhne ke bajaye yahan se import karo.

export const ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  STAFF: "staff",
};

// Users page ke dropdown ke liye
export const ROLE_LIST = [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF];

// Jo roles products, customers, invoices etc. ko manage kar sakte hain
export const MANAGER_ROLES = [ROLES.ADMIN, ROLES.MANAGER];

// Teeno roles
export const ALL_ROLES = [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF];

export const ROLE_BADGE_STYLES = {
  admin: "bg-purple-100 text-purple-700",
  manager: "bg-blue-100 text-blue-700",
  staff: "bg-gray-100 text-gray-700",
};

// Har list page par ek page mein kitni rows dikhani hain
export const PAGE_SIZE = 10;

// Is se kam ya barabar quantity "low stock" hai. Ye backend ke dashboard
// controller ki LOW_STOCK_LIMIT (5) se mel khana chahiye.
export const LOW_STOCK_LIMIT = 5;

export const INVOICE_STATUS = {
  PENDING: "Pending",
  PAID: "Paid",
  CANCELLED: "Cancelled",
};

export const INVOICE_STATUS_STYLES = {
  Paid: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
  Pending: "bg-yellow-100 text-yellow-700",
};
