// Who is signed in. Kept in the browser, so a push notification opens the app without signing in again.

const KEY = 'busify.session';

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && new Date(saved.expired_at) > new Date() ? saved : null;
  } catch {
    return null;
  }
}

let session = read();

export const isSignedIn = () => session !== null;
export const token = () => session?.id_token;
export const currentUser = () => session?.user;

/** Is the person signed in with one of these roles? An owner may do everything. */
export function hasRole(...roles) {
  const role = session?.user.role;
  return role === 'owner' || roles.includes(role);
}

/** Does the account belong to an employee? Only then "my attendance", "my leaves" and so on exist. */
export const isEmployee = () => Boolean(session?.user.employee_id);

/** Saves the answer of POST /v1/users/sign_in. */
export function startSession(signIn) {
  session = signIn;
  localStorage.setItem(KEY, JSON.stringify(signIn));
}

export function endSession() {
  session = null;
  localStorage.removeItem(KEY);
}
