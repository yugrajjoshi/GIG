import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  UserCheck,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  User,
  Calendar,
} from "lucide-react";
import logo from "../../assets/logo.svg";
import {
  readSavedProfileByPhone,
  saveUserWithProfile,
  type StoredUser,
} from "../../lib/user";

type LoginRole = "customer" | "worker";
type AuthStep = "phone" | "otp" | "profile";

const TODAY_ISO = new Date().toISOString().split("T")[0];

export default function AuthPage() {
  const navigate = useNavigate();

  // Role selection popup state (shown before login)
  const [roleModalOpen, setRoleModalOpen] = useState(true);
  const [pendingRole, setPendingRole] = useState<LoginRole>("customer");
  const [selectedRole, setSelectedRole] = useState<LoginRole>("customer");

  // Step state: 'phone' -> 'otp' -> 'profile'
  const [step, setStep] = useState<AuthStep>("phone");
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [verifiedUser, setVerifiedUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [timer, setTimer] = useState(30);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const fullPhone = `${countryCode}${phoneNumber.trim()}`;

  const handleConfirmRole = (role: LoginRole = pendingRole) => {
    setSelectedRole(role);
    setRoleModalOpen(false);
    setErrorMessage("");
  };

  // Handle Step 1: Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage("");

    if (phoneNumber.trim().length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      await axios.post("http://localhost:5000/api/auth/send-otp", {
        phone: fullPhone,
      });
      setStep("otp");
      setTimer(30);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setErrorMessage(err.response.data.error);
      } else {
        setErrorMessage(
          "Failed to send OTP. Make sure the backend server is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (otp.trim().length !== 6) {
      setErrorMessage("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        "http://localhost:5000/api/auth/verify-otp",
        {
          phone: fullPhone,
          otp: otp.trim(),
          role: selectedRole,
        }
      );

      if (response.data.token) {
        const userPayload: StoredUser = response.data.user ?? {
          phone: fullPhone,
          role: selectedRole,
        };
        localStorage.setItem("authToken", response.data.token);
        saveUserWithProfile(userPayload);
        setVerifiedUser(userPayload);

        // Prefill if returning user previously saved name & dob for this phone
        const existingProfile = readSavedProfileByPhone(fullPhone);
        if (existingProfile?.name) setFullName(existingProfile.name);
        if (existingProfile?.dob) setDob(existingProfile.dob);

        setStep("profile");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setErrorMessage(err.response.data.error);
      } else {
        setErrorMessage(
          "Verification failed. Please check the OTP and try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 3: Save Profile Details (Name + DOB) and Redirect
  const handleCompleteProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!dob) {
      setErrorMessage("Please select your date of birth.");
      return;
    }

    if (dob > TODAY_ISO) {
      setErrorMessage("Date of birth cannot be in the future.");
      return;
    }

    const updatedUser: StoredUser = {
      ...(verifiedUser ?? { phone: fullPhone, role: selectedRole }),
      name: trimmedName,
      dob,
    };

    saveUserWithProfile(updatedUser);
    navigate(selectedRole === "worker" ? "/workerhome" : "/customerhome");
  };

  const headingText =
    step === "phone"
      ? `Sign In as ${selectedRole === "customer" ? "Customer" : "Worker"}`
      : step === "otp"
      ? "Enter Verification Code"
      : "Complete Your Profile";

  const subheadingText =
    step === "phone"
      ? "Enter your mobile number to get an OTP"
      : step === "otp"
      ? `We sent a 6-digit code to ${fullPhone}`
      : "Add your name and date of birth to personalize your account";

  return (
    <main className="relative flex w-full min-h-screen bg-gray-100 p-4">
      {/* Role Selection Popup Modal */}
      {roleModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#052A58]/40 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="role-select-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center">
              <img src={logo} className="w-20 h-20 mb-2 rounded-2xl" alt="logo" />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#07A182] text-xs font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Cooperative Gig Platform
              </span>
              <h2
                id="role-select-title"
                className="text-2xl font-bold text-[#052A58]"
              >
                Select how you want to sign in
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Choose whether you are booking local help or working with a
                cooperative guild.
              </p>
            </div>

            {/* Role Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Customer Option */}
              <button
                type="button"
                onClick={() => setPendingRole("customer")}
                className={`relative text-left p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between gap-3 ${
                  pendingRole === "customer"
                    ? "border-[#07A182] bg-emerald-50/40 shadow-md"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      pendingRole === "customer"
                        ? "bg-[#07A182] text-white"
                        : "bg-gray-100 text-[#052A58]"
                    }`}
                  >
                    <UserCheck className="w-5 h-5" />
                  </div>
                  {pendingRole === "customer" && (
                    <CheckCircle2 className="w-5 h-5 text-[#07A182]" />
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-gray-800 text-base">
                    Customer
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Book verified neighborhood pros for home repairs, cleaning,
                    and daily services.
                  </p>
                </div>

                <span className="text-[11px] font-semibold text-[#07A182]">
                  Fixed fair rates · Same-day help
                </span>
              </button>

              {/* Worker Option */}
              <button
                type="button"
                onClick={() => setPendingRole("worker")}
                className={`relative text-left p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between gap-3 ${
                  pendingRole === "worker"
                    ? "border-orange-400 bg-orange-50/40 shadow-md"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      pendingRole === "worker"
                        ? "bg-orange-400 text-white"
                        : "bg-gray-100 text-[#052A58]"
                    }`}
                  >
                    <Briefcase className="w-5 h-5" />
                  </div>
                  {pendingRole === "worker" && (
                    <CheckCircle2 className="w-5 h-5 text-orange-500" />
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-gray-800 text-base">Worker</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Accept gigs through your local co-op guild and keep 88%+ of
                    every booking.
                  </p>
                </div>

                <span className="text-[11px] font-semibold text-orange-500">
                  Worker-owned · Fair payouts
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleConfirmRole(pendingRole)}
              className="w-full py-3.5 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Continue as{" "}
                {pendingRole === "customer" ? "Customer" : "Worker"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Login & Onboarding Card */}
      <div className="flex bg-white justify-center items-center w-[90%] max-w-xl m-auto rounded-3xl shadow-2xl p-8">
        <div className="flex flex-col justify-between items-center w-full">
          {/* Selected Role Indicator Pill */}
          <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                selectedRole === "customer"
                  ? "bg-emerald-50 text-[#07A182]"
                  : "bg-orange-50 text-orange-600"
              }`}
            >
              {selectedRole === "customer" ? (
                <UserCheck className="w-3.5 h-3.5" />
              ) : (
                <Briefcase className="w-3.5 h-3.5" />
              )}
              {selectedRole === "customer"
                ? "Customer Account"
                : "Worker Account"}
            </span>

            {step !== "profile" && (
              <button
                type="button"
                onClick={() => {
                  setPendingRole(selectedRole);
                  setRoleModalOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-[#052A58] transition cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Switch role
              </button>
            )}
          </div>

          {/* Logo Section */}
          <div className="flex flex-col items-center mb-6">
            <img src={logo} className="w-24 h-24 mb-3" alt="logo" />
            <h1 className="text-2xl font-bold text-gray-800">{headingText}</h1>
            <p className="text-sm text-gray-500 mt-1 text-center">
              {subheadingText}
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="w-full bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-lg text-sm mb-4 text-center">
              {errorMessage}
            </div>
          )}

          {/* Step 1: Phone input */}
          {step === "phone" && (
            <form onSubmit={handleSendOtp} className="w-full flex flex-col gap-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-16 border border-gray-300 rounded-lg p-3 text-center font-medium focus:ring-2 focus:ring-orange-400 outline-none"
                  aria-label="Country Code"
                />
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="Enter 10-digit number"
                  value={phoneNumber}
                  onChange={(e) =>
                    setPhoneNumber(e.target.value.replace(/\D/g, ""))
                  }
                  className="flex-1 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-orange-400 outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-lg shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          )}

          {/* Step 2: OTP input */}
          {step === "otp" && (
            <form
              onSubmit={handleVerifyOtp}
              className="w-full flex flex-col gap-4"
            >
              <div>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="------"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-center tracking-widest text-3xl font-mono font-bold border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-orange-400 outline-none"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-lg shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <div className="flex justify-between items-center text-sm mt-2 px-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep("phone");
                    setOtp("");
                    setErrorMessage("");
                  }}
                  className="text-gray-500 hover:text-gray-800 underline cursor-pointer"
                >
                  Change number
                </button>
                {timer > 0 ? (
                  <span className="text-gray-400">Resend in {timer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    className="text-orange-500 font-medium hover:underline cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Step 3: Post-Login Profile Form (Name & DOB) */}
          {step === "profile" && (
            <form
              onSubmit={handleCompleteProfile}
              className="w-full flex flex-col gap-4"
            >
              <div>
                <label
                  htmlFor="profile-full-name"
                  className="block text-xs font-semibold text-gray-600 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="profile-full-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-3 focus:ring-2 focus:ring-orange-400 outline-none"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-dob"
                  className="block text-xs font-semibold text-gray-600 mb-1.5"
                >
                  Date of Birth
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="profile-dob"
                    type="date"
                    max={TODAY_ISO}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-3 focus:ring-2 focus:ring-orange-400 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-lg shadow-md transition flex items-center justify-center gap-2 mt-1 cursor-pointer"
              >
                <span>
                  Save & Open{" "}
                  {selectedRole === "customer"
                    ? "Customer Home"
                    : "Worker Home"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-8 text-center text-xs text-gray-400">
            By signing in, you agree to our Terms & Privacy Policy
          </div>
        </div>
      </div>
    </main>
  );
}
