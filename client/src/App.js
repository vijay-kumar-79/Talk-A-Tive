import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from './pages/Register';
import Login from './pages/Login';
import Chat from './pages/Chat';
import SetAvatar from './pages/SetAvatar';
import { EncryptionProvider } from './context/EncryptionContext';

function App() {
  return (
    <BrowserRouter>
      <EncryptionProvider>
        <Routes>
          <Route path="/register" element={<Register/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/" element={<Chat/>} />
          <Route path="/setAvatar" element={<SetAvatar/>} />
        </Routes>
      </EncryptionProvider>
    </BrowserRouter>
  );
}

export default App;