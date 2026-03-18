import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
 
const UnauthorizedScreen = () => {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(10);
 
  useEffect(() => {
    if (seconds > 0) {
      const timer = setTimeout(() => setSeconds((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      navigate("/", { replace: true });
    }
  }, [seconds, navigate]);
 
  return (
    <div className="flex justify-center items-center h-screen  font-sans">
      <div className="bg-white rounded-xl shadow-2xl p-10 text-center max-w-md w-11/12">
        <div className="text-7xl mb-4">🚫</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Access Denied</h1>
        <p className="text-gray-600 mb-1">
          You don’t have permission to access this resource.
        </p>
        <p className="text-sm text-gray-400 mb-6">
          Your account type doesn’t support this feature.
        </p>
 
        <div className="text-lg font-semibold text-indigo-500 mb-5">
          Redirecting to login in {seconds}s
        </div>
 
        <Button
          onClick={() => navigate("/", { replace: true })}
          className="w-full  bg-blue-600 text-white text-[16px]  hover:bg-blue-700  duration-200 font-semibold py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:-translate-y-1 hover:shadow-xl"
        >
          Return to Login Now
        </Button>
      </div>
    </div>
  );
};
 
export default UnauthorizedScreen;