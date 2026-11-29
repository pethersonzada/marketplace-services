import Account from "@/components/login/Account";
import RealAccount from "@/components/login/RealAccount";
import { isDatabaseMode } from "@/lib/mode";
export const dynamic = "force-dynamic";
export default function Login() { return isDatabaseMode() ? <RealAccount /> : <Account />; }
