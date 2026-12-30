// Registration only. Parent portal sign-in always requires OTP.
export const registrationOtpEnabled = process.env.NEXT_PUBLIC_REGISTRATION_OTP === "true";
