import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ClientList } from "./ClientList";
import { ClientProfile } from "./ClientProfile";

export function ClientCenter() {
  return (
    <Routes>
      <Route index element={<ClientList />} />
      <Route path=":id/*" element={<ClientProfile />} />
      <Route path="*" element={<Navigate to="/clients" replace />} />
    </Routes>
  );
}
