export function dashboardPath(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'company') return '/company/dashboard';
  if (role === 'client') return '/client/dashboard';
  return '/student/dashboard';
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('campusjobs_user') || 'null');
  } catch {
    return null;
  }
}
