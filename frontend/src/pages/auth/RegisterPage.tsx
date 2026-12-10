import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { UserRole } from '../../types';
import { 
  Recycle, User, Truck, Factory, Building2, 
  MapPin, ShieldCheck, CheckCircle2, ArrowRight, Lock, Phone, Mail, FileText 
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { login } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [role, setRole] = useState<'citizen' | 'collector' | 'recycler'>('citizen');
  const [loading, setLoading] = useState(false);

  // Common Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // OTP simulation
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('123456');
  const [otpVerified, setOtpVerified] = useState(false);

  // Citizen Specific
  const [addressLine, setAddressLine] = useState('Flat 402, Green Meadows Apt, Andheri West');
  const [ward, setWard] = useState('Ward-K/West');
  const [pincode, setPincode] = useState('400058');

  // Collector Specific
  const [aadhaarNumber, setAadhaarNumber] = useState('2345-6789-0123');
  const [drivingLicense, setDrivingLicense] = useState('MH-02-2021008899');
  const [vehicleType, setVehicleType] = useState('Three Wheeler (Tempo)');
  const [vehicleNumber, setVehicleNumber] = useState('MH-02-DW-4921');
  const [upiId, setUpiId] = useState('collector@okaxis');

  // Recycler Specific
  const [companyName, setCompanyName] = useState('GreenPolymers Pvt Ltd');
  const [gstin, setGstin] = useState('27AAACG0293N1Z8');
  const [factoryAddress, setFactoryAddress] = useState('Plot 44, MIDC Industrial Area, Turbhe, Navi Mumbai');
  const [licenseNo, setLicenseNo] = useState('IND-PCB-2026-9941');

  const handleSendOtp = async () => {
    if (!phone) {
      notify('error', 'Phone Required', 'Please enter your phone number to receive OTP');
      return;
    }
    try {
      await api.post('/auth/otp/send', { phone_or_email: phone, purpose: 'registration' });
      setOtpSent(true);
      notify('info', 'OTP Dispatched', 'Demo OTP is 123456');
    } catch {
      setOtpSent(true);
    }
  };

  const handleVerifyOtp = () => {
    if (otpCode === '123456' || otpCode.length === 6) {
      setOtpVerified(true);
      notify('success', 'Phone Verified', 'OTP confirmed successfully');
    } else {
      notify('error', 'Invalid OTP', 'Please enter 123456');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      notify('error', 'Password Mismatch', 'Passwords do not match');
      return;
    }
    setLoading(true);

    try {
      let endpoint = '/auth/register/citizen';
      let payload: any = {
        full_name: fullName,
        phone,
        email: email || undefined,
        password,
        address_line: addressLine,
        city: 'Mumbai',
        ward,
        pincode,
        latitude: 19.1197,
        longitude: 72.8468
      };

      if (role === 'collector') {
        endpoint = '/auth/register/collector';
        payload = {
          full_name: fullName,
          phone,
          email: email || undefined,
          password,
          aadhaar_number: aadhaarNumber,
          driving_license: drivingLicense,
          vehicle_type: vehicleType,
          vehicle_number: vehicleNumber,
          operating_ward: ward,
          operating_city: 'Mumbai',
          upi_id: upiId
        };
      } else if (role === 'recycler') {
        endpoint = '/auth/register/recycler';
        payload = {
          full_name: fullName,
          phone,
          email: email || 'enterprise@recycling.com',
          password,
          company_name: companyName,
          gstin,
          factory_address: factoryAddress,
          city: 'Mumbai',
          industrial_license_no: licenseNo
        };
      }

      const res = await api.post(endpoint, payload);
      login(res.data.access_token, res.data);
      notify('success', 'Registration Successful', `Welcome to EcoCycle, ${fullName}!`);
      
      if (role === 'citizen') navigate('/dashboard/citizen');
      else if (role === 'collector') navigate('/dashboard/collector');
      else if (role === 'recycler') navigate('/dashboard/recycler');

    } catch (err: any) {
      notify('error', 'Registration Failed', err.response?.data?.detail || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 via-emerald-50/20 to-slate-100">
      <div className="max-w-xl w-full space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <Recycle className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-xl text-slate-900">
              ECO<span className="text-emerald-600">CYCLE</span>
            </span>
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900">Create your account</h2>
          <p className="text-xs text-slate-500 mt-1">Join India's formal circular economy network</p>
        </div>

        {/* Role Type Selector */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-200/70 text-slate-700">
          <button
            type="button"
            onClick={() => setRole('citizen')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              role === 'citizen' ? 'bg-white text-emerald-800 shadow-md' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" /> Citizen / Society
          </button>
          <button
            type="button"
            onClick={() => setRole('collector')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              role === 'collector' ? 'bg-white text-amber-800 shadow-md' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" /> Collector (EcoCycle)
          </button>
          <button
            type="button"
            onClick={() => setRole('recycler')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              role === 'recycler' ? 'bg-white text-blue-800 shadow-md' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Factory className="w-4 h-4" /> Recycler Plant
          </button>
        </div>

        {/* Form Container */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-5">
          
          <form onSubmit={handleRegister} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. user@domain.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Phone & OTP Verification */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number (10 Digits)
              </label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
                {!otpVerified ? (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 shrink-0"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                ) : (
                  <span className="px-3 py-2.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1 border border-emerald-300">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                )}
              </div>
            </div>

            {/* OTP Input Box */}
            {otpSent && !otpVerified && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 animate-fadeIn">
                <div>
                  <span className="text-xs font-bold text-emerald-900 block">Enter 6-digit Demo OTP</span>
                  <span className="text-[11px] text-emerald-700">Code: 123456</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-24 px-2 py-1.5 text-center font-mono font-bold text-sm bg-white rounded-lg border border-emerald-300"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}

            {/* Passwords */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Role-Specific Fields */}
            {role === 'citizen' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-emerald-800 uppercase block">Pickup Location Details</span>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-semibold">Street Address / Apartment</label>
                  <input
                    type="text"
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Operating Ward</label>
                    <select
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 font-semibold"
                    >
                      <option value="Ward-K/West">Ward-K/West (Andheri)</option>
                      <option value="Ward-H/West">Ward-H/West (Bandra)</option>
                      <option value="Ward-G/North">Ward-G/North (Dharavi)</option>
                      <option value="Ward-F/South">Ward-F/South (Parel)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Pincode</label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {role === 'collector' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-amber-800 uppercase block">KYC & Vehicle Verification</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Aadhaar Card No.</label>
                    <input
                      type="text"
                      required
                      value={aadhaarNumber}
                      onChange={(e) => setAadhaarNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Driving License</label>
                    <input
                      type="text"
                      value={drivingLicense}
                      onChange={(e) => setDrivingLicense(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Vehicle Type</label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    >
                      <option value="Three Wheeler (Tempo)">Three Wheeler (Tempo)</option>
                      <option value="Mini Truck (Tata Ace)">Mini Truck (Tata Ace)</option>
                      <option value="Two Wheeler / Cart">Two Wheeler / Cart</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Vehicle Number</label>
                    <input
                      type="text"
                      required
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-semibold">UPI ID for Direct Payouts</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                  />
                </div>
              </div>
            )}

            {role === 'recycler' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-blue-800 uppercase block">Industrial Enterprise Details</span>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-semibold">Company Name</label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">GSTIN</label>
                    <input
                      type="text"
                      required
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Industrial License No</label>
                    <input
                      type="text"
                      required
                      value={licenseNo}
                      onChange={(e) => setLicenseNo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-semibold">Factory / Processing Plant Address</label>
                  <textarea
                    rows={2}
                    required
                    value={factoryAddress}
                    onChange={(e) => setFactoryAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Create Account & Enter Dashboard <ArrowRight className="w-4 h-4" /></>
              )}
            </button>

          </form>

        </div>

        <p className="text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-emerald-600 hover:underline">
            Sign In Here
          </Link>
        </p>

      </div>
    </div>
  );
};
