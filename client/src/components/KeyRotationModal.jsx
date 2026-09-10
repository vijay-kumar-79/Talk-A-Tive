import { useState } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import { useEncryption } from "../hooks/useEncryption";

const toastOptions = {
  position: "bottom-right",
  autoClose: 4000,
  pauseOnHover: true,
  draggable: true,
  theme: "dark",
};

const KeyRotationModal = ({ onClose }) => {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { generateAndUploadKeys } = useEncryption();

  const handleRotate = async (e) => {
    e.preventDefault();
    if (!password) return;

    setIsLoading(true);
    try {
      await generateAndUploadKeys(password);
      toast.success("Encryption keys rotated successfully", toastOptions);
      onClose();
    } catch (error) {
      console.error("Key rotation failed:", error);
      toast.error(
        error.message || "Failed to rotate encryption keys",
        toastOptions
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalOverlay>
      <ModalContent>
        <h2>Rotate Encryption Keys</h2>
        <p className="description">
          This will generate new encryption keys. Your password is used to
          encrypt the new private key for secure storage.
        </p>
        <form onSubmit={handleRotate}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="actions">
            <button type="button" className="cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit" disabled={isLoading || !password}>
              {isLoading ? "Rotating..." : "Rotate Keys"}
            </button>
          </div>
        </form>
      </ModalContent>
    </ModalOverlay>
  );
};

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(11, 20, 26, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
`;

const ModalContent = styled.div`
  background-color: var(--bg-panel);
  border: 1px solid var(--divider);
  width: min(92vw, 420px);
  border-radius: 12px;
  padding: 1.75rem;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);

  h2 {
    color: var(--text);
    margin-bottom: 0.5rem;
    text-align: center;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .description {
    color: var(--text-secondary);
    font-size: 0.88rem;
    text-align: center;
    margin-bottom: 1.25rem;
    line-height: 1.4;
  }

  form {
    display: flex;
    flex-direction: column;
  }

  label {
    color: var(--text-secondary);
    font-size: 0.82rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 0.4rem;
  }

  input[type="password"] {
    width: 100%;
    padding: 0.8rem 1rem;
    border-radius: 8px;
    border: 1px solid var(--divider);
    background-color: var(--bg-elevated);
    color: var(--text);
    font-size: 0.95rem;

    &:focus {
      outline: none;
      border-color: var(--accent);
    }
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.25rem;
  }

  button {
    padding: 0.65rem 1.5rem;
    border-radius: 8px;
    border: none;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: background 0.15s ease;

    &.submit {
      background-color: var(--accent);
      color: #0b141a;

      &:hover:not(:disabled) {
        background-color: var(--accent-strong);
      }
      &:disabled {
        opacity: 0.6;
        cursor: default;
      }
    }

    &.cancel {
      background: none;
      color: var(--text-secondary);

      &:hover {
        color: var(--text);
      }
    }
  }
`;

export default KeyRotationModal;
