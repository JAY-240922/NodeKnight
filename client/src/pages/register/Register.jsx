import React, { useState } from "react";
import RoleSelection from "./RoleSelection";
import RegisterForm from "./RegisterForm";
import "./Register.scss";

function Register() {
  const [selectedRole, setSelectedRole] = useState(null);

  const handleSelectRole = (role) => {
    setSelectedRole(role);
  };

  const handleBack = () => {
    setSelectedRole(null);
  };

  return (
    <div className="register">
      {selectedRole === null ? (
        <RoleSelection onSelectRole={handleSelectRole} />
      ) : (
        <RegisterForm role={selectedRole} onBack={handleBack} />
      )}
    </div>
  );
}

export default Register;
