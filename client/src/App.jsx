
import React, { Suspense, lazy, useState } from 'react';
import { Navigate, Route, Routes ,} from 'react-router-dom';

 const Navbar = lazy(() => import('./components/Navbar.jsx'));
  const ProtectedRoute = lazy(() => import('./components/ProtectedRoute.jsx'));
  const Auth = lazy(() => import('./pages/Auth.jsx'));
  const Home = lazy(() => import('./pages/Home.jsx'));
  const Test = lazy(() => import('./pages/Test.jsx'));
  const Result = lazy(() => import('./pages/Result.jsx'));
  const History = lazy(() => import('./pages/History.jsx'));
  const Admin = lazy(() => import('./pages/Admin.jsx'));

export default function App() {

 


  return (
    <>
    <Suspense fallback={<h1 className="text-2xl font-bold text-center text-gray-800">Loading...</h1>}>
    <div className="min-h-screen bg-gradient-to-b from-amber-100 to-amber-300">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8  backdrop-blur-xl">
        <Routes>
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/test" element={<Test />} />
            <Route path="/results/:id" element={<Result />} />
            <Route path="/history" element={<History />} />
          </Route>
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      </div>
      </Suspense>
    </>
  );
}
