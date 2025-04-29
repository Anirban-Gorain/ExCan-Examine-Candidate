import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../Redux/Slices/auth"; // adjust the path if needed

export function LoginForm() {
  const [passVisibility, setPassVisibility] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const toggleVisibility = () => setPassVisibility((prev) => !prev);

  const onSubmit = async (inputData) => {
    try {
      const response = await dispatch(loginUser(inputData)).unwrap();
      console.log("Login successful:", response);
      navigate("/"); // redirect after successful login
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  const { email: emailError, password: passwordError } = errors;

  const iconStyles = {
    cursor: "pointer",
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full">
      <div className="w-full mb-8">
        <div className="font-bold mb-3 text-sm">Email</div>
        <TextField
          {...register("email", {
            required: "Email field can not be empty",
            pattern: {
              value: /^\w+@[a-zA-Z_]+?\.[a-zA-Z]{2,3}$/,
              message: "Please enter a valid email address",
            },
          })}
          fullWidth
          id="email"
          label="Email"
          variant="outlined"
        />
        <div>
          <span className="text-red-700 font-bold text-xs">
            {emailError && emailError.message}
          </span>
        </div>
      </div>

      <div className="w-full mb-8">
        <div className="font-bold mb-3 text-sm">Password</div>
        <TextField
          {...register("password", {
            required: {
              value: true,
              message: "Password field can not be empty",
            },
            minLength: {
              value: 8,
              message: "Password length must be greater than 8",
            },
            maxLength: {
              value: 15,
              message: "Password length can be at max 15",
            },
            pattern: {
              value: /(?=.*[A-Z])(?=.*[a-z])(?=.*[\W_])/,
              message:
                "Password must contain uppercase, lowercase, special characters and numbers",
            },
          })}
          fullWidth
          type={passVisibility ? "text" : "password"}
          InputProps={{
            endAdornment: passVisibility ? (
              <VisibilityIcon sx={iconStyles} onClick={toggleVisibility} />
            ) : (
              <VisibilityOffIcon sx={iconStyles} onClick={toggleVisibility} />
            ),
          }}
          id="password"
          label="Password"
          variant="outlined"
        />
        <div>
          <span className="text-red-700 font-bold text-xs">
            {passwordError && passwordError.message}
          </span>
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-center mb-4 font-bold text-sm">
          {error.message || "Something went wrong"}
        </div>
      )}

      <div className="w-full mb-8">
        <Button
          type="submit"
          disabled={loading}
          sx={{
            width: "100%",
            backgroundColor: "#5bc136",
            color: "#ffff",
            borderColor: "#5bc136",
            paddingBottom: "10px",
            paddingTop: "10px",
            ":disabled": {
              backgroundColor: "#c7e4b4",
            },
          }}
        >
          {loading ? "Logging in..." : "Log in"}
        </Button>
      </div>

      <div className="w-full mb-8">
        <span className="text-center w-full block">
          Don't have an account?{" "}
          <Link to="/account/sign-up" className="underline text-blue-600">
            Sign-up
          </Link>
        </span>
      </div>
    </form>
  );
}
