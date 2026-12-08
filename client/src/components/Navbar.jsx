// import { NavLink, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext.jsx';

// const link = ({ isActive }) =>
//   `rounded-full px-4 py-1.5 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-ink/60 hover:text-ink'}`;

// export default function Navbar() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   if (!user) return null;

//   return (
//     <header className=" sticky top-0 z-30 border-b border-ink/5 bg-white/70 backdrop-blur-xl">
//       <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3">
//         <div className="mr-2 flex items-center gap-2">
//           <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-sm font-extrabold text-white shadow-lg shadow-accent/30">M</span>
//           <span className="text-lg font-extrabold tracking-tight">Mini Test</span>
//         </div>
//         <nav className="flex flex-1 gap-1">
//           <NavLink to="/" end className={link}>Test</NavLink>
//           <NavLink to="/history" className={link}>History</NavLink>
//           {user.role === 'admin' && <NavLink to="/admin" className={link}>Questions</NavLink>}
//         </nav>
//         <div className="flex items-center gap-3">
//           <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent-dark" title={user.name}>
//             {user.name.charAt(0).toUpperCase()}
//           </span>
//           <button className="text-sm font-semibold text-ink/60 hover:text-ink" onClick={() => { logout(); navigate('/login'); }}>
//             Log out
//           </button>
//         </div>
//       </div>
//     </header>
//   );
// }


import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const link = ({ isActive }) =>
  `flex-1 sm:flex-initial text-center rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition ${
    isActive
      ? 'bg-ink text-white shadow-sm'
      : 'text-ink/60 hover:text-ink hover:bg-ink/5 sm:hover:bg-transparent'
  }`;



 
export default function Navbar() {
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;


 const logoutHandler = () => {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-y-2.5 gap-x-3 px-4 py-2.5 sm:py-3">
        
{/* ------------------------------Brand Logo------------------------------ */}

        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-extrabold text-white shadow-lg shadow-accent/30">
            M
          </span>
          <span className="text-base sm:text-lg font-extrabold tracking-tight">
            Mini Test
          </span>
        </div>

{/*--------------------- Navigation Links (Bottom row on mobile, middle on desktop)--------------------------- */}

        <nav className="order-last flex w-full items-center gap-1 rounded-full bg-ink/5 p-1 sm:order-none sm:w-auto sm:flex-1 sm:bg-transparent sm:p-0 sm:ml-2">
          <NavLink to="/" end className={link}>
            Test
          </NavLink>
          <NavLink to="/history" className={link}>
            History
          </NavLink>
          {user.role === 'admin' && (
            <NavLink to="/admin" className={link}>
              Questions
            </NavLink>
          )}
        </nav>

{/*------------------------------ User Profile & Logout (Top-right on mobile, far-right on desktop)------------------------- */}

        <div className="flex items-center gap-2.5 sm:gap-3">

          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs sm:text-sm font-bold text-accent-dark"
            title={user.name}>
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </span>

{/*------------------------------ Logout Button------------------------------ */}

          <button type="button"
            className="cursor-pointer rounded-full px-2.5 py-1 text-xs sm:text-sm 
            font-semibold text-ink/60 transition hover:bg-ink/5 hover:text-ink"
            onClick={logoutHandler}>
            Log out
          </button>


        </div>

      </div>
    </header>
  );
}