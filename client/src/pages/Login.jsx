import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../assets/logof.png";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/ReactToastify.css";
import { loginRoute } from "./../utils/APIRoutes";
import axios from "axios";
import { useEncryption } from "../context/EncryptionContext";
import {
  AuthPage,
  AuthCard,
  AuthForm,
  AuthInput,
  AuthButton,
  AuthLink,
  Brand,
} from "../components/AuthLayout";

const toastOptions = {
  position: "bottom-right",
  autoClose: 5000,
  pauseOnHover: true,
  draggable: true,
  theme: "dark",
};

function Login() {
  const navigate = useNavigate();
  const { fetchAndDecryptPrivateKey, keys } = useEncryption();
  useEffect(() => {
    if (localStorage.getItem("chat-app-user")) navigate("/");
  }, [navigate]);
  const [values, setValues] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const [showKeyPrompt, setShowKeyPrompt] = useState(false);
  const [keyPassword, setKeyPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, password } = values;
    if (!username || !password) {
      toast.error("Username and password are required", toastOptions);
      return;
    }
    const { data } = await axios.post(loginRoute, { username, password });
    if (data.status === false) {
      toast.error(data.msg, toastOptions);
    } else {
      localStorage.setItem("chat-app-user", JSON.stringify(data.user));
      if (!keys && !localStorage.getItem("encryption-keys")) {
        setShowKeyPrompt(true);
      } else {
        navigate("/");
      }
    }
  };

  const handleKeyRecovery = async (e) => {
    e.preventDefault();
    if (!keyPassword) {
      toast.error("Password is required to decrypt keys", toastOptions);
      return;
    }
    try {
      await fetchAndDecryptPrivateKey(keyPassword);
      toast.success("Encryption keys restored", toastOptions);
      navigate("/");
    } catch (err) {
      console.error("Key recovery failed:", err);
      toast.error("Failed to decrypt keys. Check your password.", toastOptions);
    }
  };

  return (
    <>
      <AuthPage>
        <AuthCard>
          <Brand>
            <img src={Logo} alt="" />
            <h1>Talk-A-Tive</h1>
          </Brand>
          {showKeyPrompt ? (
            <AuthForm onSubmit={handleKeyRecovery}>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: "0 0 0.5rem" }}>
                Enter your password to restore encryption keys.
              </p>
              <AuthInput
                type="password"
                placeholder="Encryption password"
                name="keyPassword"
                value={keyPassword}
                onChange={(e) => setKeyPassword(e.target.value)}
              />
              <AuthButton type="submit">Restore keys</AuthButton>
            </AuthForm>
          ) : (
            <AuthForm onSubmit={handleSubmit}>
              <AuthInput
                type="text"
                placeholder="Username"
                name="username"
                onChange={handleChange}
              />
              <AuthInput
                type="password"
                placeholder="Password"
                name="password"
                onChange={handleChange}
              />
              <AuthButton type="submit">Log in</AuthButton>
            </AuthForm>
          )}
          <AuthLink>
            Don't have an account? <Link to="/register">Register</Link>
          </AuthLink>
        </AuthCard>
      </AuthPage>
      <ToastContainer />
    </>
  );
}

export default Login;