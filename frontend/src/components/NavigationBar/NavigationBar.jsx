import React, { useState, useEffect } from "react";
import { RxHamburgerMenu } from "react-icons/rx";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../../Redux/Slices/auth"; // import properly

const NavigationBar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user); // you used state.auth, so slice name must be auth

  const menuToggle = () => setIsMenuOpen((prev) => !prev);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      dispatch(getCurrentUser());
    }
  }, []);

  const getFirstLetter = (name) => {
    console.log(name);

    if (!name) return "";
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="bg-slate-200 w-full py-3 sm:flex px-5 sm:px-20 justify-between items-center relative">
      <div className="flex justify-between items-center">
        <div>
          <Link to="/">
            <img src="/logo.png" alt="ExCan" className="w-[135px]" />
          </Link>
        </div>

        <div>
          <RxHamburgerMenu
            onClick={menuToggle}
            className="sm:hidden text-2xl"
          />
        </div>
      </div>

      <div
        className={`${
          isMenuOpen ? "hidden" : "flex flex-col"
        } sm:flex-row mt-4 sm:mt-0 space-y-2 sm:space-y-0 sm:items-center sm:space-x-4 px-1 sm:px-0`}
      >
        <Link
          to="/interview/new"
          className="hover:text-mainGreen transition duration-[.2] font-bold"
        >
          Start
        </Link>

        {user && (
          <Link
            to="/dashboard"
            className="hover:text-mainGreen transition duration-[.2] font-bold"
          >
            Dashboard
          </Link>
        )}

        {user ? (
          <div className="w-10 h-10 rounded-full bg-mainGreen text-white flex items-center justify-center font-bold">
            {getFirstLetter(user?.userName)}
          </div>
        ) : (
          <Link
            to="/account/log-in"
            className="hover:text-mainGreen transition duration-[.2] font-bold"
          >
            Account
          </Link>
        )}
      </div>
    </div>
  );
};

export default NavigationBar;
