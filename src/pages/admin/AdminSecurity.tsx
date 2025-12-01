import { TwoFactorManage } from "@/components/security/TwoFactorManage";

const AdminSecurity = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Sécurité</h1>
        <p className="text-muted-foreground">Gérez les paramètres de sécurité de votre compte administrateur</p>
      </div>

      <div className="max-w-3xl">
        <TwoFactorManage />
      </div>
    </div>
  );
};

export default AdminSecurity;
