import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { token } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: token ? "/appointments" : "/login", replace: true });
  }, [token, navigate]);
  return <div className="min-h-screen bg-background" />;
}
