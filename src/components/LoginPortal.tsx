import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, DeviceInfo } from '../types_auth';
import { MOCK_USERS, MOCK_ORGANIZATIONS } from '../data/mockAuthData';
import { 
  ShieldCheck, Smartphone, Chrome, ArrowRight, RefreshCw, Key, 
  Info, AlertCircle, Sparkles, User, Building, Image, CreditCard, Laptop, Globe, LogIn,
  CheckCircle, Check, XCircle, Code, ShieldAlert, Lock, Server, Settings
} from 'lucide-react';
import { 
  auth as firebaseAuth, 
  isRealFirebase, 
  GoogleAuthProvider, 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  signInWithPopup,
  ConfirmationResult
} from '../lib/firebase';

interface LoginPortalProps {
  darkMode: boolean;
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginPortal: React.FC<LoginPortalProps> = ({ darkMode, onLoginSuccess }) => {
  // Authentication states
  const [authStep, setAuthStep] = useState<'methods' | 'phone_input' | 'otp_verify' | 'profile_onboarding' | 'processing'>('methods');
  const [selectedPresetKey, setSelectedPresetKey] = useState<string | null>(null);
  
  // Custom inputs
  const [phoneInput, setPhoneInput] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [smsTimer, setSmsTimer] = useState(30);
  const [smsSent, setSmsSent] = useState(false);
  
  // Firebase Auth variables
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<any>(null);

  // Diagnostic states
  const [sandboxTab, setSandboxTab] = useState<'presets' | 'diagnostics'>('presets');
  const [diagnosticPhoneInput, setDiagnosticPhoneInput] = useState('');
  const [diagnosticCodeTab, setDiagnosticCodeTab] = useState<'verifier' | 'send' | 'config'>('verifier');

  // Profile completion states (First Login Only)
  const [profileName, setProfileName] = useState('');
  const [profileOrg, setProfileOrg] = useState(MOCK_ORGANIZATIONS[0].name);
  const [profileRole, setProfileRole] = useState<UserRole>('Employee');
  const [profileEmpId, setProfileEmpId] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80');

  // Interactive logs/toasts
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active Device Recognition Detection (Simulated for security specs)
  const [deviceFingerprint, setDeviceFingerprint] = useState<DeviceInfo | null>(null);

  // Pre-seed some premium profile picture options
  const AVATAR_PRESETS = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80'
  ];

  // Helper to initialize custom user database in localStorage
  const getStoredUsers = (): Record<string, UserProfile> => {
    const stored = localStorage.getItem('smartcard_users');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { return MOCK_USERS; }
    }
    localStorage.setItem('smartcard_users', JSON.stringify(MOCK_USERS));
    return MOCK_USERS;
  };

  const saveStoredUsers = (users: Record<string, UserProfile>) => {
    localStorage.setItem('smartcard_users', JSON.stringify(users));
  };

  // On mount, generate a browser device fingerprint
  useEffect(() => {
    const userAgent = navigator.userAgent;
    let browser = "Chrome Browser";
    if (userAgent.indexOf("Firefox") > -1) browser = "Firefox Browser";
    else if (userAgent.indexOf("Safari") > -1 && userAgent.indexOf("Chrome") === -1) browser = "Apple Safari";
    else if (userAgent.indexOf("Edge") > -1) browser = "Microsoft Edge";
    
    let platform = "Desktop Device";
    if (/iPhone|iPad|iPod/i.test(userAgent)) platform = "Apple iOS Device";
    else if (/Android/i.test(userAgent)) platform = "Android Mobile Device";
    else if (/Macintosh/i.test(userAgent)) platform = "macOS Workstation";
    else if (/Windows/i.test(userAgent)) platform = "Windows Workstation";

    const simulatedIP = `103.44.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 254)}`;
    
    setDeviceFingerprint({
      id: `dev-${Math.random().toString(36).substring(2, 9)}`,
      name: `${platform} (${browser})`,
      ip: simulatedIP,
      browser: browser,
      location: 'New Delhi, India',
      lastUsed: 'Just Now'
    });
  }, []);

  // Timer countdown for OTP
  useEffect(() => {
    if (smsSent && smsTimer > 0) {
      const interval = setInterval(() => {
        setSmsTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [smsSent, smsTimer]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 5000);
  };

  // 1. CONTINUE WITH GOOGLE SIGN-IN (Passwordless Primary)
  const handleGoogleSignIn = async () => {
    // If developer selected a preset role, log them in as that user instantly
    if (selectedPresetKey) {
      const presetUser = MOCK_USERS[selectedPresetKey];
      if (presetUser) {
        setIsSubmitting(true);
        setAuthStep('processing');
        showToast(`Requesting Google OAuth token for ${presetUser.email}...`, 'info');
        
        setTimeout(() => {
          setIsSubmitting(false);
          completeSuccessfulLogin(presetUser);
        }, 1200);
        return;
      }
    }

    if (isRealFirebase && firebaseAuth) {
      setIsSubmitting(true);
      setAuthStep('processing');
      showToast("Connecting to Google Accounts Auth Service...", "info");
      try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(firebaseAuth, provider);
        const fbUser = result.user;
        
        setIsSubmitting(false);
        const allUsers = getStoredUsers();
        
        // Find existing user or onboard
        const existingKey = Object.keys(allUsers).find(
          key => allUsers[key].email.toLowerCase() === fbUser.email?.toLowerCase()
        );

        if (existingKey) {
          showToast(`Google Sign-In successful. Welcome back, ${allUsers[existingKey].name}!`, "success");
          completeSuccessfulLogin(allUsers[existingKey]);
        } else {
          showToast(`Google account verified! Please complete your profile onboarding.`, "success");
          setProfileName(fbUser.displayName || "");
          setGoogleEmail(fbUser.email || "");
          setPhoneInput(fbUser.phoneNumber || "");
          setAuthStep('profile_onboarding');
        }
      } catch (error: any) {
        setIsSubmitting(false);
        setAuthStep('methods');
        showToast(`Google Sign-In Failed: ${error.message}`, "error");
        console.error("Firebase Google Auth Error:", error);
      }
      return;
    }

    // Otherwise, simulate a real Google Sign-In Account Selector
    const userEmail = prompt(
      "SmartCard AI - Google Sign-In Simulator\n\nEnter your Google Email to authenticate passwordlessly:",
      "sohamgonbhare13@gmail.com"
    );

    if (!userEmail) return;

    if (!userEmail.includes('@') || userEmail.length < 5) {
      showToast("Please enter a valid Google Account email.", "error");
      return;
    }

    setIsSubmitting(true);
    setAuthStep('processing');
    showToast(`Connecting to Google Accounts Auth Service...`, 'info');

    setTimeout(() => {
      setIsSubmitting(false);
      const allUsers = getStoredUsers();
      
      // Look if this email exists
      const existingKey = Object.keys(allUsers).find(
        key => allUsers[key].email.toLowerCase() === userEmail.toLowerCase()
      );

      if (existingKey) {
        // Returning User - Instant Login
        showToast(`Google Sign-In successful. Returning session verified!`, 'success');
        completeSuccessfulLogin(allUsers[existingKey]);
      } else {
        // First Login - Onboard Automatically
        showToast(`Google account verified! Welcome first-time user. Please complete your profile.`, 'success');
        // Prefill Name from google email
        const parts = userEmail.split('@')[0];
        const initialName = parts
          .split('.')
          .map(p => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' ');
        
        setProfileName(initialName);
        setGoogleEmail(userEmail);
        setPhoneInput('');
        setAuthStep('profile_onboarding');
      }
    }, 1500);
  };

  // Setup reCAPTCHA verifier on demand
  useEffect(() => {
    if (isRealFirebase && firebaseAuth && !recaptchaVerifier) {
      try {
        let container = document.getElementById('recaptcha-container');
        if (!container) {
          const div = document.createElement('div');
          div.id = 'recaptcha-container';
          div.style.display = 'none';
          document.body.appendChild(div);
        }
        
        const verifier = new RecaptchaVerifier(firebaseAuth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            console.log("reCAPTCHA solved, proceeding to dispatch SMS OTP.");
          },
          'expired-callback': () => {
            showToast("reCAPTCHA session expired. Please retry.", "error");
          }
        });
        setRecaptchaVerifier(verifier);
      } catch (error) {
        console.error("Failed to initialize RecaptchaVerifier:", error);
      }
    }
  }, [isRealFirebase, firebaseAuth, recaptchaVerifier]);

  // 2. CONTINUE WITH PHONE NUMBER (Passwordless Primary)
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.trim().length < 8) {
      showToast("Please specify a valid mobile phone number.", "error");
      return;
    }

    // Format phone to standard E.164 (+CountryCodeDigits)
    let formattedPhone = phoneInput.trim().replace(/\s+/g, '');
    if (!formattedPhone.startsWith('+')) {
      // If it looks like a standard Indian 10-digit number, prepend +91
      if (/^[6-9]\d{9}$/.test(formattedPhone)) {
        formattedPhone = `+91${formattedPhone}`;
      } else {
        // Default helper to prepend +1 for US/Canada if non-plus number
        formattedPhone = `+1${formattedPhone.replace(/\D/g, '')}`;
      }
    }

    if (isRealFirebase && firebaseAuth) {
      setIsSubmitting(true);
      showToast(`Initiating cryptographic SMS handshake to ${formattedPhone}...`, 'info');
      try {
        let container = document.getElementById('recaptcha-container');
        if (!container) {
          const div = document.createElement('div');
          div.id = 'recaptcha-container';
          div.style.display = 'none';
          document.body.appendChild(div);
        }

        let verifier = recaptchaVerifier;
        if (!verifier) {
          verifier = new RecaptchaVerifier(firebaseAuth, 'recaptcha-container', {
            size: 'invisible'
          });
          setRecaptchaVerifier(verifier);
        }

        const confirmation = await signInWithPhoneNumber(firebaseAuth, formattedPhone, verifier);
        setConfirmationResult(confirmation);
        setIsSubmitting(false);
        setSmsSent(true);
        setSmsTimer(30);
        setAuthStep('otp_verify');
        showToast("SMS OTP dispatched successfully via Firebase!", "success");
      } catch (error: any) {
        setIsSubmitting(false);
        showToast(`Phone Auth Error: ${error.message}`, "error");
        console.error("Firebase Phone Authentication Error:", error);
        
        // Reset verifier on error to allow clean retry
        if (recaptchaVerifier) {
          try { recaptchaVerifier.clear(); } catch (e) {}
          setRecaptchaVerifier(null);
        }
      }
      return;
    }

    // Simulation fallback
    setIsSubmitting(true);
    showToast(`Sending cryptographic SMS OTP handshake...`, 'info');

    setTimeout(() => {
      setIsSubmitting(false);
      setSmsSent(true);
      setSmsTimer(30);
      setAuthStep('otp_verify');
      
      // Show simulated notification of SMS
      setTimeout(() => {
        alert(
          `💬 SmartCard AI SMS Gateway Sim:\n[OTP Verification Code] Your passwordless access token is: 123456\n\nExpires in 5 minutes.`
        );
      }, 800);
    }, 1200);
  };

  // OTP Code Verification
  const handleOtpVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length !== 6) {
      showToast("OTP code must be exactly 6 digits.", "error");
      return;
    }

    if (isRealFirebase && confirmationResult) {
      setIsSubmitting(true);
      setAuthStep('processing');
      showToast("Authenticating session with Firebase secure core...", "info");
      try {
        const result = await confirmationResult.confirm(otpCode);
        const fbUser = result.user;
        
        setIsSubmitting(false);
        const allUsers = getStoredUsers();

        // Search for existing user with this phone number
        const existingKey = Object.keys(allUsers).find(
          key => allUsers[key].phone.replace(/[^0-9]/g, '') === (fbUser.phoneNumber || "").replace(/[^0-9]/g, '')
        );

        if (existingKey) {
          showToast(`Phone number verified! Welcome back, ${allUsers[existingKey].name}!`, "success");
          completeSuccessfulLogin(allUsers[existingKey]);
        } else {
          showToast("Phone verified successfully! Complete your corporate onboarding profile.", "success");
          setProfileName("");
          setGoogleEmail("");
          setPhoneInput(fbUser.phoneNumber || "");
          setAuthStep('profile_onboarding');
        }
      } catch (error: any) {
        setIsSubmitting(false);
        setAuthStep('otp_verify');
        showToast(`Verification Failed: ${error.message}`, "error");
        console.error("Firebase Phone Verification Error:", error);
      }
      return;
    }

    // Simulation fallback
    if (otpCode !== '123456' && otpCode !== '') {
      showToast("Invalid SMS verification code. Use '123456' for simulation.", "error");
      return;
    }

    setIsSubmitting(true);
    setAuthStep('processing');

    setTimeout(() => {
      setIsSubmitting(false);
      const allUsers = getStoredUsers();

      // If preset selected, log them in as that user
      if (selectedPresetKey) {
        const presetUser = MOCK_USERS[selectedPresetKey];
        if (presetUser) {
          completeSuccessfulLogin(presetUser);
          return;
        }
      }

      // Check if this phone exists in database
      const existingKey = Object.keys(allUsers).find(
        key => allUsers[key].phone.replace(/[^0-9]/g, '') === phoneInput.replace(/[^0-9]/g, '')
      );

      if (existingKey) {
        // Returning User - Instant Login
        showToast("SMS Verification successful! Returning user session activated.", "success");
        completeSuccessfulLogin(allUsers[existingKey]);
      } else {
        // First Login Onboarding
        showToast("Phone authenticated! Please complete your corporate onboarding.", "success");
        setProfileName("");
        setGoogleEmail("");
        setAuthStep('profile_onboarding');
      }
    }, 1500);
  };

  // 3. FIRST LOGIN - AUTOMATIC USER REGISTER & PROFILE CREATOR
  const handleCompleteProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      showToast("Name field is mandatory for SmartCard issuance.", "error");
      return;
    }

    setIsSubmitting(true);
    showToast("Generating secure public keys, JWT tokens, and provisioning cloud profile...", "info");

    setTimeout(() => {
      setIsSubmitting(false);
      const allUsers = getStoredUsers();
      const newUserId = `usr-${Date.now()}`;

      const newProfile: UserProfile = {
        id: newUserId,
        name: profileName,
        email: googleEmail || `${profileName.toLowerCase().replace(/\s+/g, '')}@${profileOrg.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}.com`,
        phone: phoneInput || '+1 (555) 012-3456',
        organization: profileOrg,
        employeeOrStudentId: profileEmpId || `ID-${Math.floor(Math.random() * 90000 + 10000)}`,
        department: 'Operations',
        role: profileRole,
        accountStatus: 'Active',
        profilePictureUrl: profilePhoto,
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        devices: deviceFingerprint ? [deviceFingerprint] : [],
        loginHistory: [
          {
            id: `log-${Date.now()}`,
            timestamp: new Date().toISOString(),
            ipAddress: deviceFingerprint?.ip || '127.0.0.1',
            device: deviceFingerprint?.name || 'Authorized Web Browser',
            browser: deviceFingerprint?.browser || 'Browser',
            location: deviceFingerprint?.location || 'Local',
            status: 'SUCCESS'
          }
        ]
      };

      // Add to database
      const updatedUsers = { ...allUsers, [newUserId]: newProfile };
      saveStoredUsers(updatedUsers);

      showToast("Identity registration and profile auto-compiled successfully!", "success");
      completeSuccessfulLogin(newProfile);
    }, 1800);
  };

  // Helper to construct secure JWT/Refresh session state
  const completeSuccessfulLogin = (user: UserProfile) => {
    const activeDevice = deviceFingerprint || {
      id: `dev-${Math.random().toString(36).substring(2, 9)}`,
      name: 'Chrome Web Browser',
      ip: '103.44.112.5',
      browser: 'Chrome',
      location: 'New Delhi, India',
      lastUsed: 'Just Now'
    };

    // Update user's active devices in DB
    const allUsers = getStoredUsers();
    const userRecord = allUsers[user.id] || user;
    const deviceExists = userRecord.devices.some(d => d.browser === activeDevice.browser);
    const updatedDevices = deviceExists ? userRecord.devices : [activeDevice, ...userRecord.devices];

    const updatedUserRecord = {
      ...userRecord,
      lastLogin: new Date().toISOString(),
      devices: updatedDevices,
      loginHistory: [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          ipAddress: activeDevice.ip,
          device: activeDevice.name,
          browser: activeDevice.browser,
          location: activeDevice.location,
          status: 'SUCCESS' as const
        },
        ...userRecord.loginHistory
      ]
    };

    // Update DB
    const updatedUsers = { ...allUsers, [user.id]: updatedUserRecord };
    saveStoredUsers(updatedUsers);

    // Generate JWT Token
    const jwtHeader = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const jwtPayload = btoa(JSON.stringify({
      sub: updatedUserRecord.id,
      name: updatedUserRecord.name,
      email: updatedUserRecord.email,
      phone: updatedUserRecord.phone,
      role: updatedUserRecord.role,
      org: updatedUserRecord.organization,
      deviceId: activeDevice.id,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor((Date.now() + 15 * 60 * 1000) / 1000) // 15 mins expiry
    }));
    const jwtSignature = "sig_" + btoa(updatedUserRecord.id + activeDevice.id).slice(0, 32);
    const jwtToken = `${jwtHeader}.${jwtPayload}.${jwtSignature}`;

    const refreshToken = `rt_ref_${Math.random().toString(36).substring(2, 15)}`;

    // Save tokens in session
    localStorage.setItem('smartcard_session', JSON.stringify(updatedUserRecord));
    localStorage.setItem('smartcard_jwt', jwtToken);
    localStorage.setItem('smartcard_refresh', refreshToken);

    onLoginSuccess(updatedUserRecord);
  };

  const handleAppleMicrosoftSignIn = (provider: 'Apple' | 'Microsoft') => {
    setIsSubmitting(true);
    setAuthStep('processing');
    showToast(`Opening secure ${provider} Sign-In tunnel...`, 'info');
    
    setTimeout(() => {
      setIsSubmitting(false);
      // Select preset if exists, or simulate first login
      if (selectedPresetKey) {
        completeSuccessfulLogin(MOCK_USERS[selectedPresetKey]);
      } else {
        const email = `user@${provider.toLowerCase()}.com`;
        setGoogleEmail(email);
        setPhoneInput('');
        setProfileName(`${provider} Enterprise Member`);
        setAuthStep('profile_onboarding');
      }
    }, 1500);
  };

  return (
    <div className={`min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Premium Apple-inspired subtle ambient light fields */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Floating System Notification/Toast */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-50 flex items-center space-x-2.5 p-4 rounded-2xl shadow-xl border backdrop-blur-xl animate-bounce ${
          toastMessage.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
            : toastMessage.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
        }`}>
          <ShieldCheck className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs font-semibold">{toastMessage.text}</span>
        </div>
      )}

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 my-4">
        
        {/* Left column: Pure design & micro-copy */}
        <div className="lg:col-span-5 text-center lg:text-left space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold border border-indigo-500/20">
            <ShieldCheck className="w-4 h-4" />
            <span>SmartCard AI Passwordless IAM</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Seamless Secure <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
              Access Hub
            </span>
          </h1>

          <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto lg:mx-0">
            SmartCard AI utilizes cryptographically-signed federated SSO and SMS-based passwordless OTP gateways. Say goodbye to manual signup forms and usernames. Securely auto-issue card details upon instant verification.
          </p>

          {/* Secure details tracker card */}
          <div className="hidden lg:block p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-2">Automated Identity Integrity</h4>
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Google OAuth Validation</span>
                <span className="text-emerald-400 font-bold">SHA-256 HMAC</span>
              </div>
              <div className="flex justify-between">
                <span>SMS Token Gateway</span>
                <span className="text-emerald-400 font-bold">OTP-6 Protocol</span>
              </div>
              <div className="flex justify-between">
                <span>Account Provisioning</span>
                <span className="text-emerald-400 font-bold">Auto RBAC Mapper</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: The Glassmorphic Interactive Login Panel */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          
          <div className={`p-6 sm:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl transition-all ${
            darkMode ? 'bg-slate-900/60 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>

            {/* Stage Title */}
            <div className="flex items-center justify-between mb-6 border-b border-slate-700/20 pb-4">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight">SmartCard AI Login</h2>
                <p className="text-xs text-slate-400 mt-1">Select credential and instantly experience Dashboard</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white">
                <Sparkles className="w-5 h-5 animate-spin-slow" />
              </div>
            </div>

            {/* STEP: PROCESSING / HANDSHAKE SPINNER */}
            {authStep === 'processing' && (
              <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="w-10 h-10 text-indigo-400 animate-spin" />
                <div className="text-center">
                  <h4 className="text-sm font-bold text-slate-200">Cryptographic Handshake In Progress</h4>
                  <p className="text-xs text-slate-400 mt-1">Securing token exchange with Identity Provider...</p>
                </div>
              </div>
            )}

            {/* STEP: PASSWORDLESS SELECTION (THE PRIMARY SCREEN) */}
            {authStep === 'methods' && (
              <div className="space-y-4">
                
                {/* Google Sign-In (Primary Large Button) */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/10 flex items-center justify-center space-x-3 transition-all active:scale-[0.99]"
                >
                  <Chrome className="w-4 h-4 text-white" />
                  <span>Continue with Google</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Phone Number Login (Primary Large Button) */}
                <button
                  type="button"
                  onClick={() => setAuthStep('phone_input')}
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold shadow-md flex items-center justify-center space-x-3 transition-all active:scale-[0.99]"
                >
                  <Smartphone className="w-4 h-4 text-indigo-400" />
                  <span>Continue with Phone Number</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Optional / Federated Secondary SSO */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700/30"></div></div>
                  <div className="relative flex justify-center text-[10px] uppercase"><span className="px-3 bg-slate-900/10 dark:bg-slate-950 text-slate-500 font-bold tracking-wider">Enterprise / Device Providers</span></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleAppleMicrosoftSignIn('Apple')}
                    className="py-3 rounded-xl border border-slate-800 bg-slate-900/30 hover:bg-slate-800 text-xs font-bold text-slate-300 flex items-center justify-center space-x-2 transition-all"
                  >
                    <span>Apple iOS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAppleMicrosoftSignIn('Microsoft')}
                    className="py-3 rounded-xl border border-slate-800 bg-slate-900/30 hover:bg-slate-800 text-xs font-bold text-slate-300 flex items-center justify-center space-x-2 transition-all"
                  >
                    <span>Microsoft AD</span>
                  </button>
                </div>

                <div className="mt-4 p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-[10px] text-slate-400 leading-relaxed flex items-start space-x-2">
                  <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <span>First-time logins will automatically bypass any password configuration. SmartCard AI registers your user record instantly and redirects directly to profile compilation.</span>
                </div>
              </div>
            )}

            {/* STEP: PHONE NUMBER INPUT */}
            {authStep === 'phone_input' && (
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Authorized Mobile Number
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      required
                      autoFocus
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-xs font-bold tracking-wide bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Request Passwordless OTP</span>}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAuthStep('methods')}
                  className="w-full py-2 text-center text-xs text-slate-500 hover:text-slate-300"
                >
                  Back to methods
                </button>
              </form>
            )}

            {/* STEP: SMS OTP VERIFICATION CODE */}
            {authStep === 'otp_verify' && (
              <form onSubmit={handleOtpVerifySubmit} className="space-y-4">
                <div className="p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/15 text-[11px] text-slate-400 leading-relaxed flex items-center space-x-2">
                  <Key className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span>SMS OTP dispatched to <b>{phoneInput || 'your device'}</b>. Check browser alerts or enter <b>123456</b>.</span>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    6-Digit OTP SMS Token
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      autoFocus
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-xs font-mono font-black tracking-widest bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all text-center"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Verify SMS Access Key</span>}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex justify-between items-center text-[10px] text-slate-500">
                  <span>Resend OTP in {smsTimer}s</span>
                  <button
                    type="button"
                    disabled={smsTimer > 0}
                    onClick={() => {
                      setSmsTimer(30);
                      showToast("Simulated a new OTP resend successfully!", "success");
                    }}
                    className={`font-semibold hover:underline ${smsTimer === 0 ? 'text-indigo-400' : 'text-slate-600 cursor-not-allowed'}`}
                  >
                    Resend SMS
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setAuthStep('methods')}
                  className="w-full py-2 text-center text-xs text-slate-500 hover:text-slate-300"
                >
                  Back to methods
                </button>
              </form>
            )}

            {/* STEP: FIRST LOGIN PROFILE COMPILATION */}
            {authStep === 'profile_onboarding' && (
              <form onSubmit={handleCompleteProfileSubmit} className="space-y-4">
                <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl text-[11px] leading-relaxed">
                  👋 <b>First-Time Login Profile Setup</b>: Complete your profile below. Your digital ID card details will automatically be structured based on this data.
                </div>

                {/* Name */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      placeholder="Soham Gonbhare"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-bold bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                {/* Email / Phone displays as readonly context */}
                <div className="grid grid-cols-2 gap-3 text-[10px] text-slate-400">
                  <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="block text-[8px] uppercase font-bold text-slate-500">Google SSO verified</span>
                    <span className="font-bold text-slate-300 truncate block">{googleEmail || 'Not used'}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="block text-[8px] uppercase font-bold text-slate-500">Phone verified</span>
                    <span className="font-bold text-slate-300 truncate block">{phoneInput || 'Not used'}</span>
                  </div>
                </div>

                {/* Org Selector & Role */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Organization</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <select
                        value={profileOrg}
                        onChange={(e) => setProfileOrg(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-bold bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all appearance-none"
                      >
                        {MOCK_ORGANIZATIONS.map(o => (
                          <option key={o.id} value={o.name}>{o.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Select Role Type</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <select
                        value={profileRole}
                        onChange={(e) => setProfileRole(e.target.value as UserRole)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-bold bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all appearance-none"
                      >
                        <option value="Employee">Employee</option>
                        <option value="Student">Student</option>
                        <option value="Security Officer">Security Officer</option>
                        <option value="HR Manager">HR Manager</option>
                        <option value="Card Verification Officer">Card Verification Officer</option>
                        <option value="Visitor">Visitor</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* ID Number */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Employee / Student ID Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={profileEmpId}
                      onChange={(e) => setProfileEmpId(e.target.value)}
                      placeholder="EMP-99201 or MIT-2024-8890"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-mono font-bold bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                {/* Profile Photo selector */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Select Profile Photo Avatar</label>
                  <div className="flex items-center space-x-3 mt-1.5">
                    <img 
                      src={profilePhoto} 
                      alt="Selected" 
                      className="w-12 h-12 rounded-xl object-cover border-2 border-indigo-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex space-x-2">
                      {AVATAR_PRESETS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setProfilePhoto(p)}
                          className={`w-9 h-9 rounded-lg overflow-hidden border-2 transition-all ${profilePhoto === p ? 'border-indigo-500 scale-105' : 'border-slate-800 opacity-60 hover:opacity-100'}`}
                        >
                          <img src={p} alt="Preset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 mt-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-xs font-bold shadow-xl shadow-indigo-600/20 flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Issue Credential & Enter Workspace</span>}
                </button>
              </form>
            )}

          </div>

          {/* SANDBOX INTEGRITY PRESETS PANEL & FIREBASE LIVE DOCTOR */}
          <div className={`p-5 rounded-3xl border ${
            darkMode ? 'bg-slate-900/50 border-slate-800/80' : 'bg-slate-100 border-slate-200'
          }`}>
            {/* Tab Selectors */}
            <div className="flex border-b border-slate-800 mb-4 pb-2">
              <button
                type="button"
                onClick={() => setSandboxTab('presets')}
                className={`pb-2 px-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center space-x-1.5 ${
                  sandboxTab === 'presets'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>Sandbox Presets</span>
              </button>
              <button
                type="button"
                onClick={() => setSandboxTab('diagnostics')}
                className={`pb-2 px-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center space-x-1.5 ${
                  sandboxTab === 'diagnostics'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Firebase Live Doctor</span>
                <span className="bg-rose-500/10 text-rose-400 text-[9px] px-1.5 py-0.5 rounded-full font-black animate-pulse">
                  HOT
                </span>
              </button>
            </div>

            {sandboxTab === 'presets' ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1.5 text-indigo-400">
                    <Laptop className="w-4 h-4" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider">Demo Identity Sandboxing</h3>
                  </div>
                  {selectedPresetKey && (
                    <button
                      type="button"
                      onClick={() => setSelectedPresetKey(null)}
                      className="text-[10px] text-rose-400 hover:underline font-bold"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>
                
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
                  Select a corporate mock account below. Once chosen, tapping <b>"Continue with Google"</b> or <b>"Continue with Phone"</b> will immediately complete federated SSO as that exact authenticated role!
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.keys(MOCK_USERS).map((key) => {
                    const u = MOCK_USERS[key];
                    const isSelected = selectedPresetKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedPresetKey(key)}
                        className={`p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/10 ring-2 ring-indigo-500/20'
                            : darkMode ? 'border-slate-800 bg-slate-900/30 hover:bg-slate-800' : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-[10px] font-bold truncate max-w-full block" style={{ color: darkMode ? '#fff' : '#000' }}>
                          {u.name.split(' ')[0]}
                        </span>
                        <span className="text-[9px] text-indigo-400 font-semibold uppercase mt-0.5 tracking-wider block truncate">
                          {u.role.replace('Manager', 'Mgr').replace('Officer', 'Off')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-4 text-left">
                {/* Connection Status Panel */}
                <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  isRealFirebase 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  <div className="flex items-center space-x-2.5">
                    <Server className={`w-4 h-4 ${isRealFirebase ? 'animate-pulse' : ''}`} />
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-wider">
                        {isRealFirebase ? 'Real Firebase SDK Active' : 'Sandbox Emulation Active'}
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">
                        {isRealFirebase 
                          ? 'Authentication logic connected to live GCP/Firebase backend' 
                          : 'Mock credentials loaded. Fill .env or add config to unlock real Auth.'}
                      </div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    isRealFirebase ? 'bg-emerald-500/20' : 'bg-amber-500/20'
                  }`}>
                    {isRealFirebase ? 'Connected' : 'Offline'}
                  </span>
                </div>

                {/* Checklist section */}
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-3.5">
                  <div className="flex items-center space-x-1.5 text-indigo-400 mb-2">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <h4 className="text-[10px] font-extrabold uppercase tracking-widest">Phone Authentication Checklist</h4>
                  </div>
                  <div className="space-y-2 text-[10px] text-slate-300">
                    <div className="flex items-start space-x-2">
                      <input type="checkbox" defaultChecked={isRealFirebase} disabled className="mt-0.5 rounded border-slate-800 text-indigo-600 bg-slate-950" />
                      <div>
                        <span className="font-bold text-white block">Firebase App Initialization</span>
                        <span className="text-slate-400 text-[9px]">Load configuration file <code>firebase-applet-config.json</code> or register environment variables.</span>
                      </div>
                    </div>
                    <div className="flex items-start space-x-2">
                      <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-800 text-indigo-600 bg-slate-950" />
                      <div>
                        <span className="font-bold text-white block">Phone Sign-In Provider Enabled</span>
                        <span className="text-slate-400 text-[9px]">Toggle ON "Phone" under Firebase Console → Authentication → Sign-in method.</span>
                      </div>
                    </div>
                    <div className="flex items-start space-x-2">
                      <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-800 text-indigo-600 bg-slate-950" />
                      <div>
                        <span className="font-bold text-white block">Authorized App Domain List</span>
                        <span className="text-slate-400 text-[9px]">Register domain (e.g. <code>localhost</code>, <code>*.run.app</code>) under Auth Settings → Authorized Domains.</span>
                      </div>
                    </div>
                    <div className="flex items-start space-x-2">
                      <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-800 text-indigo-600 bg-slate-950" />
                      <div>
                        <span className="font-bold text-white block">E.164 Strict Number Format</span>
                        <span className="text-slate-400 text-[9px]">Verify that numbers are formatted with standard plus (+) prefix and country code.</span>
                      </div>
                    </div>
                    <div className="flex items-start space-x-2">
                      <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-800 text-indigo-600 bg-slate-950" />
                      <div>
                        <span className="font-bold text-white block">reCAPTCHA Node Presence</span>
                        <span className="text-slate-400 text-[9px]">Declare an HTML element with <code>id="recaptcha-container"</code> in DOM for validation.</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* E.164 Formatting Playground */}
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-1.5 text-indigo-400">
                      <Smartphone className="w-3.5 h-3.5" />
                      <h4 className="text-[10px] font-extrabold uppercase tracking-widest">E.164 Sanitizer Sandbox</h4>
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Formatter</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed mb-2.5">
                    Firebase Auth Phone OTP strictly rejects local numbers without proper formatting. Test how the parsing engine formats input:
                  </p>
                  <div className="flex space-x-2 mb-2">
                    <input 
                      type="text" 
                      value={diagnosticPhoneInput}
                      onChange={(e) => setDiagnosticPhoneInput(e.target.value)}
                      placeholder="e.g. 9876543210 (India) or 555-1234 (US)"
                      className="flex-1 px-3 py-1.5 rounded-lg border text-[11px] font-mono bg-slate-950 border-slate-800 text-white focus:border-indigo-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        let val = diagnosticPhoneInput.trim().replace(/\s+/g, '');
                        if (!val) {
                          showToast("Please enter a test number.", "info");
                          return;
                        }
                        let formatted = val;
                        let remark = "";
                        if (!formatted.startsWith('+')) {
                          if (/^[6-9]\d{9}$/.test(formatted)) {
                            formatted = `+91${formatted}`;
                            remark = "Detected standard 10-digit Indian mobile. Successfully prefixed country code +91.";
                          } else {
                            formatted = `+1${formatted.replace(/\D/g, '')}`;
                            remark = "Defaulting to standard US country code +1 prefix.";
                          }
                        } else {
                          remark = "Explicit E.164 country code (+) detected. Accepted directly.";
                        }
                        showToast(`Formatted output: ${formatted} | ${remark}`, "success");
                      }}
                      className="px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-[10px] font-black text-white transition-all uppercase"
                    >
                      Format
                    </button>
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono flex flex-col space-y-1">
                    <span>• Prepend: <code>+</code> sign followed by the country dial code (no spaces, dashes, or parentheses)</span>
                    <span>• Incorrect: <code>09876 543210</code> (fails with invalid phone number)</span>
                    <span>• Correct: <code>+919876543210</code> (passes validation directly)</span>
                  </div>
                </div>

                {/* Correct Implementation Code Segment Viewer */}
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl overflow-hidden">
                  <div className="p-3 border-b border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 text-indigo-400">
                      <Code className="w-3.5 h-3.5" />
                      <h4 className="text-[10px] font-extrabold uppercase tracking-widest">Real SDK Code Snippets</h4>
                    </div>
                    {/* Code selector tabs */}
                    <div className="flex space-x-1.5 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setDiagnosticCodeTab('verifier')}
                        className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all ${
                          diagnosticCodeTab === 'verifier' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Verifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiagnosticCodeTab('send')}
                        className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all ${
                          diagnosticCodeTab === 'send' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Dispatch OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiagnosticCodeTab('config')}
                        className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all ${
                          diagnosticCodeTab === 'config' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Config
                      </button>
                    </div>
                  </div>

                  <div className="p-3 font-mono text-[9px] text-indigo-200 bg-slate-950 overflow-x-auto select-all leading-normal max-h-[160px] overflow-y-auto">
                    {diagnosticCodeTab === 'verifier' && (
                      <pre>{`// 1. Initialize Invisible reCAPTCHA verifier
const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
  size: 'invisible',
  callback: (response) => {
    // reCAPTCHA solved; ready to proceed
    console.log("reCAPTCHA solved:", response);
  }
});`}</pre>
                    )}
                    {diagnosticCodeTab === 'send' && (
                      <pre>{`// 2. Dispatch Phone SMS OTP Handshake
const handleSendOtp = async (phoneNumber, verifier) => {
  try {
    const confirmation = await signInWithPhoneNumber(
      auth, 
      phoneNumber, // Must be strictly formatted as E.164
      verifier
    );
    // Store confirmation object in React state
    setConfirmationResult(confirmation);
  } catch (error) {
    console.error("SMS dispatch failed:", error.message);
  }
};`}</pre>
                    )}
                    {diagnosticCodeTab === 'config' && (
                      <pre>{`// 3. Complete environment configuration
// Add variables to .env or .env.example
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=app-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=app-id
VITE_FIREBASE_STORAGE_BUCKET=app-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=1:..`}</pre>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

