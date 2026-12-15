import { useState, useEffect } from "react";
import FormErrors from "../../components/FormErrors";
import useApiFormErrors from "../../hooks/useApiFormErrors";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import InputField from "../../components/InputField";
import AuthLayout from "../../layouts/AuthLayout";
import OtpInput from "../../components/OtpInput";
import { authService } from "../../services/authService";
import { Toast } from "../../utils/toast";

export default function ResetPassword() {
  const formErrors = useApiFormErrors();
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!email) navigate("/forgot-password");
  }, [email, navigate]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    formErrors.reset();
    const otpCode = otp.join("");
    

    try {
      setIsLoading(true);
      const res = await authService.resetPassword({ email, otp: otpCode, newPassword });
      if (res.success) {
        Toast.success("Password reset successfully! You can now login.");
        navigate("/login");
      }
    } catch (error) {
      formErrors.showError(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle={`Enter the code sent to ${email}`}>
      <form noValidate onSubmit={handleResetPassword} className="flex flex-col items-center">
        <FormErrors errors={formErrors.errors} inlineFields={["newPassword"]} />
        <OtpInput length={6} otp={otp} setOtp={(value) => {
          formErrors.clear("otp");
          setOtp(value);
        }} />

        <InputField 
          label="New Password" 
          name="newPassword" 
          error={formErrors.forField("newPassword")}
          type="password" 
          value={newPassword} 
          onChange={(e) => {
            formErrors.clear("newPassword");
            setNewPassword(e.target.value);
          }}
          placeholder="Enter new password" 
        />
        
        <div className="w-full mt-4">
          <Button type="submit" variant="primary" isLoading={isLoading}>
            Update Password
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
