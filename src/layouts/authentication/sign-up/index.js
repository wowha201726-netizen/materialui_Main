// react-router-dom components
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

// @mui material components
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import { useState, useEffect } from "react";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";

// Authentication layout components
import CoverLayout from "layouts/authentication/components/CoverLayout";

// Images
import bgImage from "assets/images/bg-sign-up-cover.jpeg";

import { signUpUser } from "services";

function Cover() {
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);

  const [userNameError, setUserNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [isFormValid, setIsFormValid] = useState(false);

  // Live validation on change
  useEffect(() => {
    // Validate username
    if (username.trim().length === 0) {
      setUserNameError("Name is required");
    } else {
      setUserNameError("");
    }

    // Validate email
    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Invalid email address");
    } else {
      setEmailError("");
    }

    // Validate password
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
    } else {
      setPasswordError("");
    }

    // Check if whole form is valid
    setIsFormValid(
      username.trim().length > 0 && /\S+@\S+\.\S+/.test(email) && password.length >= 6 && agree
    );
  }, [username, email, password, agree]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let res = await signUpUser({
        name: username,
        email: email,
        password: password,
        phone: "",
        address: "",
        image: "",
      });

      if (res.status === 200) {
        let userInfo = {
          email: res.data.data.email,
          name: res.data.data.name,
          image: res.data.data.image,
          token: res.data.password,
        };
        localStorage.setItem("user", JSON.stringify(userInfo));
        toast.success("Account created successfully!");
      } else {
        const message = res.data.message || "Invalid credentials";
        if (message.toLowerCase().includes("password")) {
          setPasswordError(message);
        } else if (message.toLowerCase().includes("email")) {
          setEmailError(message);
        } else if (message.toLowerCase().includes("username")) {
          setUserNameError(message);
        } else {
          toast.error(message);
        }
      }
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <CoverLayout image={bgImage}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          coloredShadow="success"
          mx={2}
          mt={-3}
          p={3}
          mb={1}
          textAlign="center"
        >
          <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
            Join us today
          </MDTypography>
          <MDTypography display="block" variant="button" color="white" my={1}>
            Enter your email and password to register
          </MDTypography>
        </MDBox>

        <MDBox pt={4} pb={3} px={3}>
          <MDBox component="form" role="form" onSubmit={handleSignUp}>
            {/* Username */}
            <MDBox mb={2}>
              <MDInput
                type="text"
                label="Name"
                variant="standard"
                value={username}
                fullWidth
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                error={Boolean(userNameError)}
              />
              {userNameError && (
                <MDTypography variant="caption" color="error">
                  {userNameError}
                </MDTypography>
              )}
            </MDBox>

            {/* Email */}
            <MDBox mb={2}>
              <MDInput
                type="email"
                label="Email"
                variant="standard"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                disabled={loading}
                error={Boolean(emailError)}
              />
              {emailError && (
                <MDTypography variant="caption" color="error">
                  {emailError}
                </MDTypography>
              )}
            </MDBox>

            {/* Password */}
            <MDBox mb={2}>
              <MDInput
                type="password"
                label="Password"
                variant="standard"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                disabled={loading}
                error={Boolean(passwordError)}
              />
              {passwordError && (
                <MDTypography variant="caption" color="error">
                  {passwordError}
                </MDTypography>
              )}
            </MDBox>

            {/* Agreement */}
            <MDBox display="flex" alignItems="center" ml={-1}>
              <Checkbox
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                disabled={loading}
              />
              <MDTypography
                variant="button"
                fontWeight="regular"
                color="text"
                sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
              >
                &nbsp;&nbsp;I agree to the&nbsp;
              </MDTypography>
              <MDTypography
                component="a"
                href="#"
                variant="button"
                fontWeight="bold"
                color="info"
                textGradient
              >
                Terms and Conditions.
              </MDTypography>
            </MDBox>

            {/* Submit */}
            <MDBox mt={4} mb={1}>
              <MDButton
                variant="gradient"
                color="info"
                type="submit"
                fullWidth
                disabled={loading || !isFormValid}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {loading ? "Signing up..." : "Sign up"}
              </MDButton>
            </MDBox>

            {/* Link to sign-in */}
            <MDBox mt={3} mb={1} textAlign="center">
              <MDTypography variant="button" color="text">
                Already have an account?{" "}
                <MDTypography
                  component={Link}
                  to="/authentication/sign-in"
                  variant="button"
                  color="info"
                  fontWeight="medium"
                  textGradient
                >
                  Sign In
                </MDTypography>
              </MDTypography>
            </MDBox>
          </MDBox>
        </MDBox>
      </Card>
    </CoverLayout>
  );
}

export default Cover;
