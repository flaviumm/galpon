import { logoutAction } from "@/app/login/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="btn-secondary hidden py-2.5 sm:inline-flex" type="submit">
        Salir
      </button>
    </form>
  );
}
