import { useMutation } from "@tanstack/react-query";
import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { authApi } from "../api/services";
import { setSession } from "../store/authSlice";
import { useAppDispatch } from "../store";

export function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phoneNumber: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: () => {
      const { firstName, lastName } = splitFullName(form.fullName);

      return authApi.register({
        firstName,
        lastName,
        email: form.email.trim(),
        password: form.password,
        phoneNumber: form.phoneNumber.trim(),
        // Kept to preserve current auth API contract without changing backend registration logic.
        address: "Address will be added later"
      });
    },
    onSuccess: (data) => {
      dispatch(setSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user
      }));
      toast.success("Account created");
      navigate("/");
    },
    onError: () => toast.error("Registration failed")
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    mutation.mutate();
  };

  return (
    <section className="auth-shell auth-shell-register">
      <div className="auth-register-layout">
        <div className="auth-register-copy">
          <span className="eyebrow">Private Client Access</span>
          <h1>Create Account</h1>
          <p className="auth-register-lead">
            Open your private fragrance account to save favorites, manage orders, and move through checkout in a polished premium flow.
          </p>
        </div>

        <form className="auth-card auth-register-card" onSubmit={handleSubmit} noValidate>
          <div className="auth-register-header">
            <span className="eyebrow">Register</span>
            <h2>Join the perfume house</h2>
          </div>

          <div className="auth-field-group">
            <label className="auth-label" htmlFor="register-full-name">Full Name</label>
            <input
              id="register-full-name"
              className={errors.fullName ? "auth-input has-error" : "auth-input"}
              placeholder="Your full name"
              value={form.fullName}
              onChange={(event) => updateField("fullName", event.target.value, setForm, setErrors)}
            />
            {errors.fullName && <p className="auth-error">{errors.fullName}</p>}
          </div>

          <div className="auth-field-group">
            <label className="auth-label" htmlFor="register-email">Email</label>
            <input
              id="register-email"
              className={errors.email ? "auth-input has-error" : "auth-input"}
              placeholder="name@example.com"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value, setForm, setErrors)}
            />
            {errors.email && <p className="auth-error">{errors.email}</p>}
          </div>

          <div className="auth-field-group">
            <label className="auth-label" htmlFor="register-phone">Phone Number</label>
            <input
              id="register-phone"
              className={errors.phoneNumber ? "auth-input has-error" : "auth-input"}
              placeholder="+1 555 000 0000"
              value={form.phoneNumber}
              onChange={(event) => updateField("phoneNumber", event.target.value, setForm, setErrors)}
            />
            {errors.phoneNumber && <p className="auth-error">{errors.phoneNumber}</p>}
          </div>

          <div className="auth-field-group">
            <label className="auth-label" htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              className={errors.password ? "auth-input has-error" : "auth-input"}
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value, setForm, setErrors)}
            />
            {errors.password && <p className="auth-error">{errors.password}</p>}
          </div>

          <div className="auth-field-group">
            <label className="auth-label" htmlFor="register-confirm-password">Confirm Password</label>
            <input
              id="register-confirm-password"
              type="password"
              className={errors.confirmPassword ? "auth-input has-error" : "auth-input"}
              placeholder="Repeat your password"
              value={form.confirmPassword}
              onChange={(event) => updateField("confirmPassword", event.target.value, setForm, setErrors)}
            />
            {errors.confirmPassword && <p className="auth-error">{errors.confirmPassword}</p>}
          </div>

          <button className="primary-button wide auth-submit-button" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Creating account..." : "Create Account"}
          </button>

          <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </section>
  );
}

function splitFullName(fullName: string) {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return { firstName: "", lastName: "" };
  }

  if (parts.length === 1) {
    return { firstName: parts[0], lastName: parts[0] };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" ")
  };
}

function validateForm(form: {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  confirmPassword: string;
}) {
  const nextErrors: Record<string, string> = {};
  const { firstName, lastName } = splitFullName(form.fullName);

  if (!form.fullName.trim() || !firstName || !lastName) {
    nextErrors.fullName = "Enter your first and last name.";
  }

  if (!form.email.trim()) {
    nextErrors.email = "Email is required.";
  } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    nextErrors.email = "Enter a valid email address.";
  }

  if (!form.phoneNumber.trim()) {
    nextErrors.phoneNumber = "Phone number is required.";
  }

  if (!form.password) {
    nextErrors.password = "Password is required.";
  } else if (form.password.length < 8) {
    nextErrors.password = "Password must be at least 8 characters.";
  }

  if (!form.confirmPassword) {
    nextErrors.confirmPassword = "Please confirm your password.";
  } else if (form.confirmPassword !== form.password) {
    nextErrors.confirmPassword = "Passwords do not match.";
  }

  return nextErrors;
}

function updateField(
  field: "fullName" | "email" | "password" | "phoneNumber" | "confirmPassword",
  value: string,
  setForm: Dispatch<SetStateAction<{
    fullName: string;
    email: string;
    password: string;
    phoneNumber: string;
    confirmPassword: string;
  }>>,
  setErrors: Dispatch<SetStateAction<Record<string, string>>>
) {
  setForm((current) => ({ ...current, [field]: value }));
  setErrors((current) => {
    if (!current[field]) {
      return current;
    }

    const nextErrors = { ...current };
    delete nextErrors[field];
    return nextErrors;
  });
}
