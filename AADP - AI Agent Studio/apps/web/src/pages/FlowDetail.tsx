import React from "react";
import { useParams } from "react-router-dom";
import FlowDesigner from "./FlowDesigner.js";

// FlowDetail reuses the FlowDesigner component
// The slug param is used to pre-select the active flow tab
export default function FlowDetail() {
  return <FlowDesigner />;
}
