import { useState } from "react";
import FormErrors from "../../components/FormErrors";
import useApiFormErrors from "../../hooks/useApiFormErrors";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import Button from "../../components/Button";
import InputField from "../../components/InputField";
import AuthLayout from "../../layouts/AuthLayout";
import { authService } from "../../services/authService";
import { userService } from "../../services/userService";
import { Toast } from "../../utils/toast";

import { setCredentials } from "../../store/slices/authSlice";

export default function Login() {
  const formErrors = useApiFormErrors();
  const [formData, setFormData] = useState({ identifier: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const navigateAfterLogin = () => {
    const from = location.state?.from;
    navigate(from?.pathname
      ? { pathname: from.pathname, search: from.search, hash: from.hash }
      : "/", { replace: true });
  };

  const handleChange = (e) => {
    formErrors.clear(e.target.name);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    formErrors.reset();

    try {
      setIsLoading(true);
      const res = await authService.login(formData);
      if (res.success) {
        dispatch(setCredentials({ 
          user: res.data.user, 
          token: res.data.token,
          refreshToken: res.data.refreshToken
        }));

        Toast.success("Login successful!");
        navigateAfterLogin();
      }
    } catch (error) {
      formErrors.showError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setIsLoading(true);
      const res = await authService.googleLogin(credentialResponse.credential);
      if (res.success) {
        dispatch(setCredentials({ 
          user: res.data.user, 
          token: res.data.token,
          refreshToken: res.data.refreshToken
        }));

        let profileReady = true;
        try {
          const profileRes = await userService.ensureProfile({
            email: res.data.user.email,
            fullName: res.data.user.fullName || res.data.user.username,
            avatarUrl: res.data.user.avatarUrl
          });
          profileReady = profileRes.success;
        } catch {
          profileReady = false;
        }

        if (profileReady) {
          Toast.success("Welcome back!");
        } else {
          Toast.error("Signed in, but your profile could not be initialized. It will be retried on your profile page.");
        }
        navigateAfterLogin();
      }
    } catch (error) {
      formErrors.showError(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back!" subtitle="Enter your details to access your account.">
      <form noValidate onSubmit={handleLogin}>
        <FormErrors errors={formErrors.errors} inlineFields={["identifier","password"]} />
        <InputField label="Email or Username" name="identifier" error={formErrors.forField("identifier")} value={formData.identifier} onChange={handleChange} placeholder="Enter your email or username" />
        <InputField label="Password" name="password" error={formErrors.forField("password")} type="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" />
        
        <div className="flex justify-end mt-1 mb-5">
          <Link to="/forgot-password" className="text-sm text-primary-600 font-semibold hover:underline">
            Forgot Password?
          </Link>
        </div>

        <div className="mt-6">
          <Button className="w-full" type="submit" variant="primary" isLoading={isLoading}>
            Sign In
          </Button>
        </div>
      </form>
      
      <div className="flex items-center my-6">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="px-3 text-gray-500 text-sm font-medium">Or continue with</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <div className="flex justify-center w-full">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => Toast.error("Google Authentication Failed")}
          theme="outline"
          size="large"
          text="continue_with"
          width="100%"
        />
      </div>
      <p className="text-center text-sm text-gray-600 mt-6">
        Don't have an account? <Link to="/register" className="text-primary-600 font-semibold hover:underline">Sign up</Link>
      </p>
    </AuthLayout>
  );
}
