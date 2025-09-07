import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Account = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem("sb_user");
    if (!raw) {
      navigate("/signin");
    } else {
      setUser(JSON.parse(raw));
    }
  }, [navigate]);

  if (!user) return null;

  return (
    <div className="max-w-container mx-auto px-4 py-10">
      <h1 className="text-2xl font-titleFont font-bold mb-2">My Account</h1>
      <p className="text-base text-lightText mb-8">
        Welcome back, {user.name}. Manage your account and continue shopping.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 flex flex-col gap-6">
          <div className="w-full border p-6 bg-white">
            <h2 className="text-xl font-titleFont font-semibold mb-2 text-primeColor">
              Account Overview
            </h2>
            <p className="text-base text-lightText mb-4">
              Keep your details up to date and enjoy a seamless SwiftBasket
              experience.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop">
                <button className="bg-primeColor text-white hover:bg-black duration-300 px-6 h-10">
                  Continue Shopping
                </button>
              </Link>
              <Link to="/cart">
                <button className="bg-white border text-primeColor hover:bg-black hover:text-white duration-300 px-6 h-10">
                  View Cart
                </button>
              </Link>
            </div>
          </div>

          <div className="w-full border p-6 bg-white">
            <h2 className="text-lg font-titleFont font-semibold mb-4">
              Account Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-sm text-lightText">Full Name</span>
                <span className="text-base font-medium">{user.name}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-lightText">Email</span>
                <span className="text-base font-medium">{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="w-full border p-6 bg-white">
            <h2 className="text-lg font-titleFont font-semibold mb-3">
              Quick Links
            </h2>
            <ul className="flex flex-col gap-2 text-base">
              <Link to="/cart">
                <li className="text-lightText hover:text-black hover:underline decoration-[1px] underline-offset-2 cursor-pointer duration-300">
                  Cart & Checkout
                </li>
              </Link>
              <Link to="/paymentgateway">
                <li className="text-lightText hover:text-black hover:underline decoration-[1px] underline-offset-2 cursor-pointer duration-300">
                  Payment Options
                </li>
              </Link>
              <Link to="/shop">
                <li className="text-lightText hover:text-black hover:underline decoration-[1px] underline-offset-2 cursor-pointer duration-300">
                  Browse Products
                </li>
              </Link>
            </ul>
          </div>
          <div className="w-full border p-6 bg-white">
            <h2 className="text-lg font-titleFont font-semibold mb-2">
              Support
            </h2>
            <p className="text-sm text-lightText">
              Need help with orders or your account? Visit the Contact page and
              our team will assist you.
            </p>
            <Link to="/contact">
              <button className="mt-4 bg-white border text-primeColor hover:bg-black hover:text-white duration-300 px-6 h-10">
                Contact Us
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;
