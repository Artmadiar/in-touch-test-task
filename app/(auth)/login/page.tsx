import { getSeedPassword, getSeedUsername } from "@/lib/seed-defaults";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const defaultUsername = getSeedUsername();
  const defaultPassword = getSeedPassword();

  return <LoginForm defaultUsername={defaultUsername} defaultPassword={defaultPassword} />;
}
