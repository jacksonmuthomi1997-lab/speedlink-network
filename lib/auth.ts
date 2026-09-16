export const DEMO_CUSTOMER = {
  email: "customer@speedlink.network",
  password: "speedlink",
  name: "Amina Otieno",
  accountNumber: "SL-20418",
  planId: "home-100",
  address: "Kayole Junction, Nairobi",
  phone: "0712345678",
};

export function authenticate(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  if (
    normalized === DEMO_CUSTOMER.email &&
    password === DEMO_CUSTOMER.password
  ) {
    return {
      email: DEMO_CUSTOMER.email,
      name: DEMO_CUSTOMER.name,
      accountNumber: DEMO_CUSTOMER.accountNumber,
      planId: DEMO_CUSTOMER.planId,
      address: DEMO_CUSTOMER.address,
    };
  }
  return null;
}
