"use client";

import { Navbar, NavbarBrand, NavbarContent, NavbarItem, Link, Button } from "@heroui/react";
import { LuBus, LuTruck } from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import Image from "next/image";

export default function AppNavbar() {
  const { user, logout } = useAuth();

  return (
    <Navbar className="bg-red text-platinum h-[8vh] w-full p-2">
      <NavbarBrand>
        <Link href="/">
          <Image width={32} height={32} src="/logo-white.svg" alt="Logo" />
          
        </Link>
      </NavbarBrand>
      <NavbarContent className="hidden sm:flex gap-4" justify="center">
        <NavbarItem>
          <Link className="text-white" href="/">
            Home
          </Link>
        </NavbarItem>
        {user && (
          <NavbarItem>
            <Link className="text-white" href="/bookings">
              My Bookings
            </Link>
          </NavbarItem>
        )}
      </NavbarContent>
      <NavbarContent justify="end">
        {user ? (
          <>
            <NavbarItem>
              <p>Welcome, {user.name}</p>
            </NavbarItem>
            <NavbarItem>
              <Button className="text-white bg-red hover:bg-intense-red" variant="flat" onPress={logout}>
                Logout
              </Button>
            </NavbarItem>
          </>
        ) : (
          <>
            <NavbarItem className="hidden lg:flex">
              <Link href="/login" className="text-white">Login</Link>
            </NavbarItem>
            <NavbarItem>
              <Link href="/register" className="text-white">
                Sign Up
              </Link>
            </NavbarItem>
          </>
        )}
      </NavbarContent>
    </Navbar>
  );
}
