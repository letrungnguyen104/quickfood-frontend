import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft, Home, LockKeyhole, SearchX, ShieldAlert } from "lucide-react";
import MainLayout from "../../layouts/MainLayout";
import Button from "../../components/Button";
import { logout } from "../../store/slices/authSlice";

const errorContent = {
  401: {
    code: "401",
    title: "We don't recognize you yet!",
    message: "Sign in so we know which table to save for you.",
    icon: LockKeyhole,
    action: "Sign in",
    actionPath: "/login",
  },
  403: {
    code: "403",
    title: "This area is for VIPs!",
    message: "Your account doesn't have access here. An apron alone won't get you into the kitchen!",
    icon: ShieldAlert,
    action: "Go home",
    actionPath: "/",
  },
  404: {
    code: "404",
    title: "Oops, this page wandered off!",
    message: "We looked all around the kitchen but couldn't find it. Check the URL or head back home.",
    icon: SearchX,
    action: "Go home",
    actionPath: "/",
  },
};

export default function ErrorPage({ status }) {
  const content = errorContent[status] ?? errorContent[404];
  const Icon = content.icon;
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSwitchAccount = () => {
    dispatch(logout());
    navigate("/login", { state: { from: location.state?.from }, replace: true });
  };

  const handlePrimaryAction = () => {
    navigate(content.actionPath, {
      state: status === 401 ? { from: location.state?.from } : undefined,
    });
  };

  return (
    <MainLayout>
      <section className="relative isolate flex min-h-[55vh] items-center justify-center overflow-hidden px-4 py-16 sm:px-6">
        <div className="pointer-events-none absolute -left-24 top-8 -z-10 h-64 w-64 rounded-full bg-primary-100 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 -z-10 h-72 w-72 rounded-full bg-orange-100 blur-3xl" />

        <div className="w-full max-w-xl rounded-3xl border border-orange-100 bg-white/90 p-8 text-center shadow-xl shadow-orange-100/50 backdrop-blur sm:p-12">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 ring-8 ring-primary-50/60">
            <Icon className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="mb-2 text-sm font-extrabold tracking-[0.3em] text-primary-600">
            {content.code}
          </p>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            {content.title}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-600 sm:text-base">
            {content.message}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button className="w-full sm:w-auto" onClick={handlePrimaryAction}>
              {status === 401 ? <LockKeyhole className="h-4 w-4" /> : <Home className="h-4 w-4" />}
              {content.action}
            </Button>
            {status === 403 ? (
              <Button variant="outline" onClick={handleSwitchAccount}>
                Switch account
              </Button>
            ) : (
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-4 w-4" />
                Go back
              </Button>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
