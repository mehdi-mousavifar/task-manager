// example usage in a login form
import { useLoginMutation } from "@/store/apis/api";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/features/authSlice";

export function useDoLogin() {
  const [login] = useLoginMutation();
  const dispatch = useDispatch();

  return async (username: string, password: string) => {
    const res = await login({ username, password }).unwrap();
    dispatch(setCredentials({ access: res.access, refresh: res.refresh }));
  };
}
