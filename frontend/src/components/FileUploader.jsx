import React from "react";
import { FiUpload } from "react-icons/fi";

const FileUploader = ({ onFileSelect }) => {
  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onFileSelect(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onFileSelect(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      style={{
        minHeight: "150px",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        marginTop: "20px",
        backgroundColor: "#fff",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
      }}
    >
      <p style={{ margin: 0, color: "#666" }}>
        Przeciągnij i upuść obrazek tutaj
      </p>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        style={{ display: "none" }}
        id="fileInput"
      />
      <label
        htmlFor="fileInput"
        style={{
          cursor: "pointer",
          color: "#8e31f3",
          textDecoration: "underline",
          fontWeight: 500,
        }}
      >
        Wybierz plik
      </label>
    </div>
  );
};

export default FileUploader;
