import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getChatSocket } from "../services/realtime";
import { getAuthItem } from "../utils/authStorage";

export default function RealtimeBridge() {
  const location = useLocation();
  useEffect(() => {
    if (getAuthItem("token")) getChatSocket();
  }, [location.pathname]);
  return null;
}
